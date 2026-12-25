
import math


def calculate_solar_size(
    daily_energy_kwh: float,
    peak_load_watts: float,
    panel_wattage: float = 550,
    peak_sun_hours: float = 5,
    system_efficiency: float = 0.80,
    backup_hours: float = 4,
    battery_depth_of_discharge: float = 0.80,
    battery_efficiency: float = 0.90,
    inverter_safety_factor: float = 1.25,
) -> dict:

    if daily_energy_kwh <= 0:
        raise ValueError("Daily energy must be greater than zero.")

    if peak_load_watts <= 0:
        raise ValueError("Peak load must be greater than zero.")

    if panel_wattage <= 0 or peak_sun_hours <= 0:
        raise ValueError("Panel wattage and sun hours must be positive.")

    if not 0 < system_efficiency <= 1:
        raise ValueError("System efficiency must be between 0 and 1.")

    if backup_hours <= 0:
        raise ValueError("Backup hours must be greater than zero.")

    if not 0 < battery_depth_of_discharge <= 1:
        raise ValueError("Battery depth of discharge must be between 0 and 1.")

    if not 0 < battery_efficiency <= 1:
        raise ValueError("Battery efficiency must be between 0 and 1.")

    # Solar panel sizing
    required_solar_kw = (
        daily_energy_kwh / (peak_sun_hours * system_efficiency)
    )

    panel_count = math.ceil(
        required_solar_kw * 1000 / panel_wattage
    )

    actual_solar_capacity_kw = (
        panel_count * panel_wattage / 1000
    )

    estimated_daily_generation = (
        actual_solar_capacity_kw
        * peak_sun_hours
        * system_efficiency
    )

    # Battery sizing based on peak load and backup duration
    backup_energy_kwh = (
        peak_load_watts / 1000
    ) * backup_hours

    required_battery_kwh = (
        backup_energy_kwh
        / (battery_depth_of_discharge * battery_efficiency)
    )

    # Inverter sizing
    recommended_inverter_kw = (
        peak_load_watts * inverter_safety_factor / 1000
    )

    return {
        "solar": {
            "required_capacity_kw": round(required_solar_kw, 2),
            "panel_wattage": panel_wattage,
            "number_of_panels": panel_count,
            "installed_capacity_kw": round(actual_solar_capacity_kw, 2),
            "estimated_daily_generation_kwh": round(
                estimated_daily_generation, 2
            ),
        },
        "battery": {
            "backup_hours": backup_hours,
            "backup_energy_kwh": round(backup_energy_kwh, 2),
            "estimated_capacity_kwh": round(required_battery_kwh, 2),
        },
        "inverter": {
            "recommended_capacity_kw": round(
                recommended_inverter_kw, 2
            )
        },
        "assumptions": {
            "peak_sun_hours": peak_sun_hours,
            "system_efficiency": system_efficiency,
            "battery_depth_of_discharge": battery_depth_of_discharge,
            "battery_efficiency": battery_efficiency,
            "inverter_safety_factor": inverter_safety_factor,
        },
        "warning": (
            "Preliminary estimate only. Final equipment selection "
            "requires site assessment and qualified electrical design."
        ),
    }
