
def run_inverter_analysis(
    peak_load_watts: float,
    safety_factor: float = 1.25,
) -> dict:

    if peak_load_watts <= 0:
        raise ValueError("Peak load must be greater than zero.")

    if safety_factor < 1:
        raise ValueError("Safety factor must be at least 1.")

    recommended_capacity_watts = (
        peak_load_watts * safety_factor
    )

    return {
        "peak_load_watts": round(peak_load_watts, 2),
        "safety_factor": safety_factor,
        "recommended_capacity_watts": round(
            recommended_capacity_watts, 2
        ),
        "recommended_capacity_kw": round(
            recommended_capacity_watts / 1000, 3
        ),
        "warning": (
            "Preliminary estimate only. Final inverter selection "
            "must consider motor starting surge, power factor, "
            "continuous rating and system voltage."
        )
    }
