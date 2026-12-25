from fastapi.testclient import TestClient

from config import settings
from main import app

client = TestClient(app)
URL = "/api/orchestrator/analyze"
AC = {"name": "AC", "watts": 1500, "quantity": 2, "hours_per_day": 5}


def test_full_analysis(monkeypatch):
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "")
    data = client.post(URL, json={"appliances": [AC]}).json()

    assert data["load_analysis"]["summary"]["daily_energy_kwh"] == 15
    assert data["solar_analysis"]["solar"]["number_of_panels"] == 7
    assert data["battery_analysis"]["recommended_battery_capacity_kwh"] == 6.94
    assert data["inverter_analysis"]["recommended_capacity_kw"] == 3.75


def test_only_one_battery_recommendation(monkeypatch):
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "")
    data = client.post(URL, json={"appliances": [AC]}).json()

    assert "battery" not in data["solar_analysis"]
    assert "inverter" not in data["solar_analysis"]


def test_incomplete_appliance_is_rejected():
    response = client.post(URL, json={"appliances": [{"name": "Fan"}]})
    assert response.status_code == 422


def test_simulation_balances_power():
    simulation = client.post("/api/solar/simulate", json={
        "panel_capacity_watts": 3850,
        "sunlight_percent": 100,
        "load_watts": 1000,
        "battery_capacity_kwh": 6.94,
        "battery_soc_percent": 50,
    }).json()["simulation"]
    solar = simulation["solar"]

    used = (
        solar["solar_to_load_watts"]
        + solar["battery_charge_watts"]
        + solar["grid_export_watts"]
        + solar["curtailed_watts"]
    )
    assert abs(used - solar["generation_watts"]) < 0.1


def analyze(monkeypatch, **options):
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "")
    response = client.post(URL, json={"appliances": [AC], **options})
    assert response.status_code == 200
    return response.json()


def test_daily_simulation_adds_up(monkeypatch):
    totals = analyze(monkeypatch)["daily_simulation"]["totals"]

    # 3.85 kW x 5 sun hours x 0.8 efficiency
    assert abs(totals["solar_kwh"] - 15.4) < 0.05
    assert abs(
        totals["self_supplied_kwh"] + totals["grid_import_kwh"] - 15
    ) < 0.05
    assert totals["unserved_kwh"] == 0


def test_without_grid_nothing_is_imported(monkeypatch):
    data = analyze(monkeypatch, grid_available=False, electricity_rate=50)

    assert data["daily_simulation"]["totals"]["grid_import_kwh"] == 0
    assert data["daily_simulation"]["totals"]["unserved_kwh"] > 0
    assert data["savings"] is None


def test_savings(monkeypatch):
    data = analyze(monkeypatch, electricity_rate=50, system_cost=1_000_000)
    supplied = data["daily_simulation"]["totals"]["self_supplied_kwh"]

    assert data["savings"]["monthly_savings"] == round(supplied * 30 * 50)
    assert data["savings"]["payback_years"] == round(
        1_000_000 / (supplied * 50 * 365), 1
    )


def mock_gemini(monkeypatch, text):
    from types import SimpleNamespace

    from api import assistant_routes

    models = SimpleNamespace(
        generate_content=lambda **_: SimpleNamespace(text=text)
    )
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "test")
    monkeypatch.setattr(
        assistant_routes.genai,
        "Client",
        lambda **_: SimpleNamespace(models=models),
    )


def test_extract_appliances(monkeypatch):
    fan = {"name": "Fan", "watts": 75, "quantity": 4, "hours_per_day": 10}
    url = "/api/assistant/extract-appliances"

    import json
    mock_gemini(monkeypatch, json.dumps([fan]))
    assert client.post(url, json={"text": "4 pankhe"}).json() == {
        "appliances": [fan]
    }

    mock_gemini(monkeypatch, json.dumps([{**fan, "hours_per_day": 40}]))
    assert client.post(url, json={"text": "4 pankhe"}).status_code == 502
