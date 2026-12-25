from typing import Any


def analyze_load(appliances: list[dict[str, Any]]) -> dict[str, Any]:
    if not appliances:
        raise ValueError("Add at least one appliance.")

    results = []
    total_connected_watts = 0.0
    total_daily_kwh = 0.0
    estimated_peak_watts = 0.0

    for item in appliances:
        name = str(item["name"]).strip()
        watts = float(item["watts"])
        quantity = int(item["quantity"])
        hours = float(item["hours_per_day"])
        simultaneous_quantity = int(
            item.get("simultaneous_quantity", quantity)
        )

        if not name:
            raise ValueError("Appliance name cannot be empty.")
        if watts <= 0:
            raise ValueError(f"{name}: watts must be greater than zero.")
        if quantity < 1:
            raise ValueError(f"{name}: quantity must be at least 1.")
        if not 0 <= hours <= 24:
            raise ValueError(f"{name}: hours must be between 0 and 24.")
        if not 1 <= simultaneous_quantity <= quantity:
            raise ValueError(
                f"{name}: simultaneous quantity must be between 1 and total quantity."
            )

        connected_watts = watts * quantity
        daily_kwh = connected_watts * hours / 1000
        peak_watts = watts * simultaneous_quantity

        total_connected_watts += connected_watts
        total_daily_kwh += daily_kwh
        estimated_peak_watts += peak_watts

        results.append({
            "name": name,
            "watts_each": round(watts, 2),
            "quantity": quantity,
            "hours_per_day": round(hours, 2),
            "simultaneous_quantity": simultaneous_quantity,
            "connected_watts": round(connected_watts, 2),
            "estimated_peak_watts": round(peak_watts, 2),
            "daily_kwh": round(daily_kwh, 3),
            "monthly_kwh": round(daily_kwh * 30, 3)
        })

    return {
        "appliances": results,
        "summary": {
            "total_appliances": len(results),
            "total_units": sum(x["quantity"] for x in results),
            "connected_load_watts": round(total_connected_watts, 2),
            "connected_load_kw": round(total_connected_watts / 1000, 3),
            "estimated_peak_load_watts": round(estimated_peak_watts, 2),
            "estimated_peak_load_kw": round(estimated_peak_watts / 1000, 3),
            "daily_energy_kwh": round(total_daily_kwh, 3),
            "monthly_energy_kwh": round(total_daily_kwh * 30, 3)
        },
        "assumptions": [
            "Daily energy uses rated watts multiplied by quantity and daily usage hours.",
            "Monthly energy assumes 30 days.",
            "Estimated peak assumes all entered simultaneous quantities operate together.",
            "Actual appliance consumption may differ from rated power, especially for inverter appliances and refrigerators.",
            "This is a preliminary load estimate, not a final electrical design."
        ]
    }
