
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from agents.orchestrator import orchestrator
from api.load_routes import ApplianceInput


router = APIRouter(
    prefix="/api/orchestrator",
    tags=["Multi-Agent System"]
)


class OrchestratorRequest(BaseModel):

    appliances: list[ApplianceInput] = Field(min_length=1, max_length=100)

    backup_hours: float = Field(
        default=8,
        gt=0,
        le=48
    )

    sunlight_percent: float = Field(
        default=100,
        ge=0,
        le=100
    )

    battery_soc_percent: float = Field(
        default=50,
        ge=0,
        le=100
    )

    grid_available: bool = True

    # Up to 7.5, the most a 6:00-18:00 day can give in the simulation
    peak_sun_hours: float = Field(default=5, ge=1, le=7.5)

    electricity_rate: float | None = Field(default=None, gt=0)
    system_cost: float | None = Field(default=None, gt=0)


@router.get("/health")
async def orchestrator_health():

    return {
        "status": "healthy",
        "system": "Solar Multi-Agent System",
        "agents": 6
    }


@router.post("/analyze")
def run_multi_agent_analysis(
    request: OrchestratorRequest
):

    try:

        result = orchestrator.run(
            appliances=[
                item.model_dump(exclude_none=True)
                for item in request.appliances
            ],
            backup_hours=request.backup_hours,
            sunlight_percent=request.sunlight_percent,
            battery_soc_percent=request.battery_soc_percent,
            grid_available=request.grid_available,
            peak_sun_hours=request.peak_sun_hours,
            electricity_rate=request.electricity_rate,
            system_cost=request.system_cost,
        )

        return result

    except ValueError as exc:

        raise HTTPException(
            status_code=422,
            detail=str(exc)
        ) from exc

    except Exception as exc:

        print(
            f"Orchestrator Error: {exc}",
            flush=True
        )

        raise HTTPException(
            status_code=500,
            detail="Multi-agent analysis failed."
        ) from exc
