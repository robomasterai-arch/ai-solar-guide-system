
from agents.load_agent import run_load_analysis
from agents.solar_agent import run_solar_analysis
from agents.battery_agent import run_battery_analysis
from agents.inverter_agent import run_inverter_analysis
from agents.energy_flow_agent import run_energy_flow_analysis
from agents.explanation_agent import run_explanation_analysis
from calculations.daily_simulation import simulate_day
from calculations.savings import calculate_savings


class SolarOrchestrator:

    def run(
        self,
        appliances: list[dict],
        backup_hours: float = 8,
        sunlight_percent: float = 100,
        battery_soc_percent: float = 50,
        grid_available: bool = True,
        peak_sun_hours: float = 5,
        electricity_rate: float | None = None,
        system_cost: float | None = None,
    ) -> dict:

        if not appliances:
            raise ValueError("At least one appliance is required.")

        if backup_hours <= 0:
            raise ValueError("Backup hours must be greater than zero.")

        if not 0 <= sunlight_percent <= 100:
            raise ValueError("Sunlight must be between 0 and 100.")

        if not 0 <= battery_soc_percent <= 100:
            raise ValueError("Battery SOC must be between 0 and 100.")

        # Agent 1: Load Analysis
        load_result = run_load_analysis(appliances)

        summary = load_result.get("summary", {})
        daily_energy = summary.get("daily_energy_kwh")
        peak_load = summary.get("estimated_peak_load_watts")

        if daily_energy is None or peak_load is None:
            raise ValueError("Required load information is missing.")

        # Agent 2: Solar Analysis
        solar_result = run_solar_analysis(
            load_result,
            peak_sun_hours=peak_sun_hours,
        )

        solar_details = solar_result.get("solar", {})
        panel_capacity_kw = solar_details.get("installed_capacity_kw")

        if panel_capacity_kw is None or panel_capacity_kw <= 0:
            raise ValueError("Invalid solar panel capacity.")

        # Agent 3: Battery Analysis
        battery_result = run_battery_analysis(
            daily_energy_kwh=float(daily_energy),
            backup_hours=backup_hours,
        )

        battery_capacity = battery_result.get(
            "recommended_battery_capacity_kwh"
        )

        if battery_capacity is None or battery_capacity <= 0:
            raise ValueError("Invalid battery capacity.")

        # Agent 4: Inverter Analysis
        inverter_result = run_inverter_analysis(
            peak_load_watts=float(peak_load)
        )

        # Agent 5: Energy Flow Analysis
        energy_flow_result = run_energy_flow_analysis(
            panel_capacity_watts=float(panel_capacity_kw) * 1000,
            sunlight_percent=sunlight_percent,
            load_watts=float(peak_load),
            battery_capacity_kwh=float(battery_capacity),
            battery_soc_percent=battery_soc_percent,
            simulation_minutes=15,
            grid_available=grid_available,
        )

        # Typical day, hour by hour
        daily_simulation = simulate_day(
            panel_capacity_watts=float(panel_capacity_kw) * 1000,
            daily_energy_kwh=float(daily_energy),
            battery_capacity_kwh=float(battery_capacity),
            peak_sun_hours=peak_sun_hours,
            grid_available=grid_available,
        )

        # Savings only make sense when solar replaces grid electricity
        savings = None
        if electricity_rate and grid_available:
            savings = calculate_savings(
                self_supplied_kwh_per_day=(
                    daily_simulation["totals"]["self_supplied_kwh"]
                ),
                electricity_rate=electricity_rate,
                system_cost=system_cost,
            )

        # Agent 6: Complete System Explanation
        # The battery and inverter agents are the single source for those
        # sizes, so drop the solar agent's own (different) estimates.
        solar_result = {
            key: value
            for key, value in solar_result.items()
            if key not in ("battery", "inverter")
        }

        explanation_result = run_explanation_analysis({
            "load_analysis": load_result,
            "solar_analysis": solar_result,
            "battery_analysis": battery_result,
            "inverter_analysis": inverter_result,
            "energy_flow_analysis": energy_flow_result,
            "typical_day_totals": daily_simulation["totals"],
            "savings": savings,
        })

        return {
            "status": "success",
            "orchestrator": "SolarOrchestrator",

            "agents": {
                "load_agent": "completed",
                "solar_agent": "completed",
                "battery_agent": "completed",
                "inverter_agent": "completed",
                "energy_flow_agent": "completed",
                "explanation_agent": explanation_result.get(
                    "status", "unavailable"
                ),
            },

            "load_analysis": load_result,
            "solar_analysis": solar_result,
            "battery_analysis": battery_result,
            "inverter_analysis": inverter_result,
            "energy_flow_analysis": energy_flow_result,
            "daily_simulation": daily_simulation,
            "savings": savings,
            "ai_explanation": explanation_result,
        }


orchestrator = SolarOrchestrator()
