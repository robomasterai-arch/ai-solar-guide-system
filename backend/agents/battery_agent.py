
def run_battery_analysis(
    daily_energy_kwh: float,
    backup_hours: float = 8,
    depth_of_discharge: float = 0.80,
    inverter_efficiency: float = 0.90,
) -> dict:
    """
    Calculate preliminary battery capacity.

    All energy values are in kWh.
    """

    if daily_energy_kwh <= 0:
        raise ValueError("Daily energy must be greater than zero.")

    if backup_hours <= 0:
        raise ValueError("Backup hours must be greater than zero.")

    if not 0 < depth_of_discharge <= 1:
        raise ValueError("Depth of discharge must be between 0 and 1.")

    if not 0 < inverter_efficiency <= 1:
        raise ValueError("Inverter efficiency must be between 0 and 1.")

    # Average load in kW
    average_load_kw = daily_energy_kwh / 24

    # Energy required during backup
    backup_energy_kwh = average_load_kw * backup_hours

    # Required nominal battery capacity
    battery_capacity_kwh = (
        backup_energy_kwh
        / (depth_of_discharge * inverter_efficiency)
    )

    return {
        "daily_energy_kwh": round(daily_energy_kwh, 3),
        "backup_hours": backup_hours,
        "backup_energy_kwh": round(backup_energy_kwh, 3),
        "depth_of_discharge": depth_of_discharge,
        "inverter_efficiency": inverter_efficiency,
        "recommended_battery_capacity_kwh": round(
            battery_capacity_kwh, 2
        ),
        "warning": (
            "Preliminary estimate only. Battery selection "
            "must consider battery chemistry, voltage, "
            "temperature and manufacturer specifications."
        )
    }
