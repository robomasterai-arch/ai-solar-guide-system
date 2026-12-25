
import json
from pathlib import Path
from google import genai

from config import settings
from calculations.load_calculator import analyze_load


BASE_DIR = Path(__file__).resolve().parent.parent
CATALOG_PATH = BASE_DIR / "data" / "appliance_catalog.json"


def get_catalog():
    """Load appliance catalog from JSON file."""
    with CATALOG_PATH.open("r", encoding="utf-8-sig") as file:
        return json.load(file)


def run_load_analysis(appliances: list[dict]):
    """Run deterministic local load calculations."""
    return analyze_load(appliances)


def generate_ai_explanation(analysis: dict) -> str | None:
    """Generate an explanation using Gemini AI."""

    api_key = settings.GEMINI_API_KEY

    if not api_key:
        print("Gemini API Error: API key is not configured.", flush=True)
        return None

    try:
        client = genai.Client(api_key=api_key)

        prompt = f"""
You are the explanation assistant for Solar Guide AI.

Explain this electrical load analysis in simple English.

Instructions:
1. Explain connected load.
2. Explain estimated peak load.
3. Explain daily energy consumption.
4. Explain monthly energy consumption.
5. Explain important assumptions.
6. Do not change, recalculate, or invent any numbers.
7. Mention that this is a preliminary estimate,
   not a certified electrical design.

Analysis data:
{json.dumps(analysis, indent=2)}
"""

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        explanation = response.text

        if not explanation:
            print("Gemini API Error: Empty response received.", flush=True)
            return "Gemini returned an empty explanation."

        return explanation

    except Exception as error:
        print(
            f"Gemini API Error: {type(error).__name__}: {error}",
            flush=True
        )

        return (
            "AI explanation is temporarily unavailable. "
            "The numerical load calculations were completed by the "
            "local calculation engine."
        )


