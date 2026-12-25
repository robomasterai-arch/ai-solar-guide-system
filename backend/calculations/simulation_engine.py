
def simulate_solar_system(
    panel_capacity_watts: float,
    sunlight_percent: float,
    load_watts: float,
    battery_capacity_kwh: float,
    battery_soc_percent: float,
    simulation_minutes: int = 15,
    performance_ratio: float = 0.80,
    battery_charge_efficiency: float = 0.90,
    battery_discharge_efficiency: float = 0.90,
    max_battery_power_watts: float | None = None,
    grid_available: bool = True,
) -> dict:

    # A typical battery can charge or discharge at half its capacity per hour.
    if max_battery_power_watts is None:
        max_battery_power_watts = max(500, battery_capacity_kwh * 500)

    values = [
        panel_capacity_watts,
        sunlight_percent,
        load_watts,
        battery_capacity_kwh,
        battery_soc_percent,
        simulation_minutes,
        performance_ratio,
        battery_charge_efficiency,
        battery_discharge_efficiency,
        max_battery_power_watts,
    ]

    if any(value < 0 for value in values):
        raise ValueError("Simulation values cannot be negative.")

    if panel_capacity_watts <= 0 or battery_capacity_kwh <= 0:
        raise ValueError("Panel and battery capacity must be positive.")

    if not 0 <= sunlight_percent <= 100:
        raise ValueError("Sunlight must be between 0 and 100 percent.")

    if not 0 <= battery_soc_percent <= 100:
        raise ValueError("Battery SOC must be between 0 and 100 percent.")

    if simulation_minutes <= 0:
        raise ValueError("Simulation duration must be positive.")

    if not 0 < performance_ratio <= 1:
        raise ValueError("Performance ratio must be between 0 and 1.")

    if not 0 < battery_charge_efficiency <= 1:
        raise ValueError("Invalid battery charge efficiency.")

    if not 0 < battery_discharge_efficiency <= 1:
        raise ValueError("Invalid battery discharge efficiency.")

    if max_battery_power_watts <= 0:
        raise ValueError("Maximum battery power must be positive.")

    duration_hours = simulation_minutes / 60

    # Solar generation
    solar_generation = (
        panel_capacity_watts
        * sunlight_percent / 100
        * performance_ratio
    )

    # Solar directly supplies the home
    solar_to_load = min(solar_generation, load_watts)

    remaining_load = load_watts - solar_to_load
    solar_surplus = solar_generation - solar_to_load

    current_battery_energy = (
        battery_capacity_kwh * battery_soc_percent / 100
    )

    # Battery charging
    battery_charge_power = 0.0
    battery_discharge_power = 0.0
    grid_import = 0.0
    grid_export = 0.0
    unserved_load = 0.0
    curtailed_solar = 0.0

    if solar_surplus > 0:

        available_battery_space = (
            battery_capacity_kwh - current_battery_energy
        )

        max_charge_power_by_space = (
            available_battery_space * 1000
            / (duration_hours * battery_charge_efficiency)
        )

        battery_charge_power = min(
            solar_surplus,
            max_battery_power_watts,
            max_charge_power_by_space,
        )

        remaining_surplus = solar_surplus - battery_charge_power

        if grid_available:
            grid_export = remaining_surplus
        else:
            curtailed_solar = remaining_surplus

    # Battery discharging
    elif remaining_load > 0:

        available_battery_power = (
            current_battery_energy * 1000
            * battery_discharge_efficiency
            / duration_hours
        )

        battery_discharge_power = min(
            remaining_load,
            max_battery_power_watts,
            available_battery_power,
        )

        remaining_load -= battery_discharge_power

        if grid_available:
            grid_import = remaining_load
        else:
            unserved_load = remaining_load

    # Updated battery energy
    energy_added = (
        battery_charge_power
        * duration_hours
        * battery_charge_efficiency / 1000
    )

    energy_used = (
        battery_discharge_power
        * duration_hours
        / battery_discharge_efficiency / 1000
    )

    new_battery_energy = (
        current_battery_energy + energy_added - energy_used
    )

    new_battery_energy = max(
        0,
        min(battery_capacity_kwh, new_battery_energy)
    )

    new_battery_soc = (
        new_battery_energy / battery_capacity_kwh * 100
    )

    if battery_charge_power > 0:
        status = "battery_charging"
    elif battery_discharge_power > 0:
        status = "battery_discharging"
    elif grid_import > 0:
        status = "grid_import"
    else:
        status = "solar_only"

    return {
        "status": status,
        "solar": {
            "generation_watts": round(solar_generation, 2),
            "solar_to_load_watts": round(solar_to_load, 2),
            "battery_charge_watts": round(battery_charge_power, 2),
            "grid_export_watts": round(grid_export, 2),
            "curtailed_watts": round(curtailed_solar, 2),
        },
        "load": {
            "demand_watts": round(load_watts, 2),
            "battery_to_load_watts": round(battery_discharge_power, 2),
            "grid_import_watts": round(grid_import, 2),
            "unserved_watts": round(unserved_load, 2),
        },
        "battery": {
            "capacity_kwh": round(battery_capacity_kwh, 3),
            "previous_soc_percent": round(battery_soc_percent, 2),
            "current_soc_percent": round(new_battery_soc, 2),
            "energy_kwh": round(new_battery_energy, 3),
        },
        "simulation_minutes": simulation_minutes,
        "grid_available": grid_available,
        "note": "Educational simulation estimate, not a live hardware measurement.",
    }
