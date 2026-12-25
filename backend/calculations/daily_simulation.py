import math

from calculations.simulation_engine import simulate_solar_system

SUNRISE_HOUR = 6
SUNSET_HOUR = 18


def _sunlight_profile(peak_sun_hours: float) -> list[float]:
    """Sunlight percent for each hour of a clear day, 6:00 to 18:00.

    The hourly values add up to the given peak sun hours.
    """
    day_length = SUNSET_HOUR - SUNRISE_HOUR

    curve = [
        math.sin(math.pi * (hour + 0.5 - SUNRISE_HOUR) / day_length)
        if SUNRISE_HOUR <= hour < SUNSET_HOUR
        else 0.0
        for hour in range(24)
    ]

    scale = peak_sun_hours / sum(curve)

    return [min(100.0, value * scale * 100) for value in curve]


def simulate_day(
    panel_capacity_watts: float,
    daily_energy_kwh: float,
    battery_capacity_kwh: float,
    peak_sun_hours: float = 5,
    grid_available: bool = True,
) -> dict:
    """Simulate a typical day hour by hour, at the average home load."""

    load_watts = daily_energy_kwh * 1000 / 24
    sunlight = _sunlight_profile(peak_sun_hours)

    soc = 50.0
    hours = []

    # Run several identical days and keep the last one, so the result does
    # not depend on the assumed starting battery level.
    for _ in range(5):
        hours = []

        for hour in range(24):
            step = simulate_solar_system(
                panel_capacity_watts=panel_capacity_watts,
                sunlight_percent=sunlight[hour],
                load_watts=load_watts,
                battery_capacity_kwh=battery_capacity_kwh,
                battery_soc_percent=soc,
                simulation_minutes=60,
                grid_available=grid_available,
            )
            soc = step["battery"]["current_soc_percent"]

            hours.append({
                "hour": hour,
                "solar_watts": step["solar"]["generation_watts"],
                "load_watts": step["load"]["demand_watts"],
                "grid_import_watts": step["load"]["grid_import_watts"],
                "grid_export_watts": step["solar"]["grid_export_watts"],
                "curtailed_watts": step["solar"]["curtailed_watts"],
                "unserved_watts": step["load"]["unserved_watts"],
                "battery_soc_percent": soc,
            })

    def total(field: str) -> float:
        return round(sum(item[field] for item in hours) / 1000, 2)

    grid_import = total("grid_import_watts")
    unserved = total("unserved_watts")

    self_supplied = max(0.0, daily_energy_kwh - grid_import - unserved)

    return {
        "hours": hours,
        "totals": {
            "solar_kwh": total("solar_watts"),
            "load_kwh": round(daily_energy_kwh, 2),
            "self_supplied_kwh": round(self_supplied, 2),
            "grid_import_kwh": grid_import,
            "grid_export_kwh": total("grid_export_watts"),
            "curtailed_kwh": total("curtailed_watts"),
            "unserved_kwh": unserved,
            "solar_share_percent": round(
                self_supplied / daily_energy_kwh * 100, 1
            ),
        },
        "assumptions": [
            "Clear day with sunlight from 6:00 to 18:00.",
            "Home load is spread evenly over 24 hours.",
            "Battery may discharge fully; real batteries need a reserve.",
        ],
    }
