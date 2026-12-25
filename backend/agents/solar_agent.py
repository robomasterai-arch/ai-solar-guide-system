
from calculations.solar_sizing import calculate_solar_size


def run_solar_analysis(load_analysis: dict) -> dict:
    summary = load_analysis.get("summary", {})

    daily_energy = summary.get("daily_energy_kwh")
    peak_load = summary.get("estimated_peak_load_watts")

    if daily_energy is None or peak_load is None:
        raise ValueError("Valid load analysis results are required.")

    return calculate_solar_size(
        daily_energy_kwh=float(daily_energy),
        peak_load_watts=float(peak_load),
    )
