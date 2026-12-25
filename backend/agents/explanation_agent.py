
from google import genai
from config import settings
import json


def run_explanation_analysis(analysis_results: dict) -> dict:

    if not isinstance(analysis_results, dict):
        raise ValueError("Valid analysis results are required.")

    if not settings.GEMINI_API_KEY:
        return {
            "status": "unavailable",
            "agent": "Explanation Agent",
            "explanation": "Gemini API key is not configured."
        }

    # Convert analysis results into readable JSON
    analysis_json = json.dumps(
        analysis_results,
        indent=2,
        ensure_ascii=False,
        default=str
    )

    prompt = f"""
You are the Explanation Agent of Solar Guide AI.

Your job is to explain the supplied solar system calculations
accurately in simple English.

SOURCE DATA:
{analysis_json}

IMPORTANT RULES:

1. Use ONLY the supplied source data.
2. Never invent missing numbers or equipment specifications.
3. Never calculate a second battery recommendation.
4. Use battery_analysis as the authoritative battery recommendation.
5. Use solar_analysis for the solar panel recommendation.
6. Use inverter_analysis for the inverter recommendation.
7. Use energy_flow_analysis for the 15-minute energy flow snapshot.
8. Do not mix daily energy generation with instantaneous power.
9. Explain battery charging using the supplied battery charge power.
10. Report the supplied starting and ending battery SOC accurately.
11. If a value is missing, clearly say it was not provided.
12. Do not claim the simulation represents live hardware.
13. Clearly mention that all calculations are preliminary estimates.

REPORT FORMAT:

# Solar System Analysis

## 1. Home Electricity Consumption
Explain connected load, peak load, daily consumption and monthly consumption.

## 2. Solar Panel Recommendation
Explain required solar capacity, panel wattage, number of panels,
installed capacity and estimated daily generation.

## 3. Battery Recommendation
Use ONLY battery_analysis for the recommended battery capacity
and backup hours. Do not introduce alternative battery sizes.

## 4. Inverter Recommendation
Explain recommended inverter capacity using inverter_analysis.

## 5. Solar Energy Generation
Explain estimated daily solar generation and its assumptions
if provided.

## 6. Energy Supplied to Home
Use energy_flow_analysis to explain solar power supplied to the home.

## 7. Battery Charging or Discharging
Explain charging or discharging using the actual supplied values.
Include starting and ending SOC when available.

## 8. Grid Import and Export
Explain grid import and export using the actual supplied values.

## 9. Typical Day and Savings
Use typical_day_totals to explain how much of the daily energy comes from
solar. If savings is provided, explain it using the supplied values without
assuming a currency. If unserved_kwh is above zero, clearly say the system
cannot fully supply the home and suggest more backup hours or more panels.

## 10. Important Warnings
Mention preliminary estimates, equipment limitations,
and the need for qualified professional verification.

FORMATTING:
- Use clean Markdown headings.
- Use normal bold formatting.
- Do not output escaped Markdown characters such as \\# or \\*.
- Use clear bullet points.
- Avoid unnecessary repetition.
- Keep the explanation professional and easy to understand.

Return only the completed report.
"""

    try:
        client = genai.Client(
            api_key=settings.GEMINI_API_KEY
        )

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt,
        )

        explanation = response.text or ""

        return {
            "status": "success",
            "agent": "Explanation Agent",
            "explanation": explanation.strip()
        }

    except Exception as exc:
        print(
            f"Explanation Agent Error: {exc}",
            flush=True
        )

        return {
            "status": "unavailable",
            "agent": "Explanation Agent",
            "explanation": (
                "AI explanation is temporarily unavailable."
            )
        }
