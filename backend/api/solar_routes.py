
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from agents.solar_agent import run_solar_analysis
from calculations.simulation_engine import simulate_solar_system


router = APIRouter(
    prefix="/api/solar",
    tags=["Solar System"]
)


# ==========================================
# SOLAR SIZING REQUEST
# ==========================================

class SolarSizingRequest(BaseModel):
    daily_energy_kwh: float = Field(gt=0, le=10000)
    peak_load_watts: float = Field(gt=0, le=1000000)


# ==========================================
# SOLAR SIMULATION REQUEST
# ==========================================

class SolarSimulationRequest(BaseModel):
    panel_capacity_watts: float = Field(gt=0, le=100000)
    sunlight_percent: float = Field(ge=0, le=100)
    load_watts: float = Field(ge=0, le=1000000)

    battery_capacity_kwh: float = Field(gt=0, le=10000)
    battery_soc_percent: float = Field(ge=0, le=100)

    simulation_minutes: int = Field(
        default=15,
        ge=1,
        le=1440
    )

    grid_available: bool = True


# ==========================================
# SOLAR HEALTH
# ==========================================

@router.get("/health")
async def solar_health():

    return {
        "agent": "Solar System Agent",
        "status": "healthy"
    }


# ==========================================
# SOLAR SIZING API
# ==========================================

@router.post("/analyze")
async def analyze_solar(request: SolarSizingRequest):

    try:

        load_analysis = {
            "summary": {
                "daily_energy_kwh": request.daily_energy_kwh,
                "estimated_peak_load_watts": request.peak_load_watts
            }
        }

        result = run_solar_analysis(load_analysis)

        return {
            "status": "success",
            "agent": "Solar Sizing Agent",
            "input": load_analysis["summary"],
            "recommendation": result
        }

    except ValueError as exc:

        raise HTTPException(
            status_code=422,
            detail=str(exc)
        ) from exc

    except Exception as exc:

        raise HTTPException(
            status_code=500,
            detail="Solar sizing calculation failed."
        ) from exc


# ==========================================
# SOLAR SIMULATION API
# ==========================================

@router.post("/simulate")
async def simulate_solar(request: SolarSimulationRequest):

    try:

        result = simulate_solar_system(
            panel_capacity_watts=request.panel_capacity_watts,
            sunlight_percent=request.sunlight_percent,
            load_watts=request.load_watts,
            battery_capacity_kwh=request.battery_capacity_kwh,
            battery_soc_percent=request.battery_soc_percent,
            simulation_minutes=request.simulation_minutes,
            grid_available=request.grid_available
        )

        return {
            "status": "success",
            "agent": "Solar Simulation Engine",
            "simulation": result
        }

    except ValueError as exc:

        raise HTTPException(
            status_code=422,
            detail=str(exc)
        ) from exc

    except Exception as exc:

        raise HTTPException(
            status_code=500,
            detail="Solar simulation failed."
        ) from exc
