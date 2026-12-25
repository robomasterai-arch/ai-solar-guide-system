
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from agents.orchestrator import orchestrator


router = APIRouter(
    prefix="/api/orchestrator",
    tags=["Multi-Agent System"]
)


class OrchestratorRequest(BaseModel):

    appliances: list[dict] = Field(min_length=1)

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


@router.get("/health")
async def orchestrator_health():

    return {
        "status": "healthy",
        "system": "Solar Multi-Agent System",
        "agents": 6
    }


@router.post("/analyze")
async def run_multi_agent_analysis(
    request: OrchestratorRequest
):

    try:

        result = orchestrator.run(
            appliances=request.appliances,
            backup_hours=request.backup_hours,
            sunlight_percent=request.sunlight_percent,
            battery_soc_percent=request.battery_soc_percent,
            grid_available=request.grid_available,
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
