
from calculations.simulation_engine import simulate_solar_system


def run_energy_flow_analysis(
    panel_capacity_watts: float,
    sunlight_percent: float,
    load_watts: float,
    battery_capacity_kwh: float,
    battery_soc_percent: float,
    simulation_minutes: int = 15,
    grid_available: bool = True,
) -> dict:

    result = simulate_solar_system(
        panel_capacity_watts=panel_capacity_watts,
        sunlight_percent=sunlight_percent,
        load_watts=load_watts,
        battery_capacity_kwh=battery_capacity_kwh,
        battery_soc_percent=battery_soc_percent,
        simulation_minutes=simulation_minutes,
        grid_available=grid_available,
    )

    return {
        "agent": "Energy Flow Agent",
        "status": "success",
        "energy_flow": result,
    }
