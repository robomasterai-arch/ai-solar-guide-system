
from agents.load_agent import run_load_analysis
from agents.solar_agent import run_solar_analysis
from agents.battery_agent import run_battery_analysis
from agents.inverter_agent import run_inverter_analysis
from agents.energy_flow_agent import run_energy_flow_analysis
from agents.explanation_agent import run_explanation_analysis


class SolarOrchestrator:

    def run(
        self,
        appliances: list[dict],
        backup_hours: float = 8,
        sunlight_percent: float = 100,
        battery_soc_percent: float = 50,
        grid_available: bool = True,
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
        solar_result = run_solar_analysis(load_result)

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

        # Agent 6: Complete System Explanation
        explanation_result = run_explanation_analysis({
            "load_analysis": load_result,
            "solar_analysis": solar_result,
            "battery_analysis": battery_result,
            "inverter_analysis": inverter_result,
            "energy_flow_analysis": energy_flow_result,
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
            "ai_explanation": explanation_result,
        }


orchestrator = SolarOrchestrator()
