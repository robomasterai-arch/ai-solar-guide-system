def calculate_savings(
    self_supplied_kwh_per_day: float,
    electricity_rate: float,
    system_cost: float | None = None,
) -> dict:
    """Estimate bill savings from grid energy replaced by solar."""

    if electricity_rate <= 0:
        raise ValueError("Electricity rate must be greater than zero.")

    daily = self_supplied_kwh_per_day * electricity_rate
    yearly = daily * 365

    payback_years = None
    if system_cost and yearly > 0:
        payback_years = round(system_cost / yearly, 1)

    return {
        "electricity_rate": electricity_rate,
        "monthly_savings": round(daily * 30),
        "yearly_savings": round(yearly),
        "system_cost": system_cost,
        "payback_years": payback_years,
        "note": (
            "Assumes clear days all year and a constant electricity rate. "
            "Income from exported energy, maintenance, battery replacement "
            "and panel ageing are not included."
        ),
    }
