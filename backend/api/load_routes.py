from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from agents.load_agent import (
    get_catalog,
    run_load_analysis,
    generate_ai_explanation
)

router = APIRouter(prefix="/api/load", tags=["Load Analysis"])


class ApplianceInput(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    watts: float = Field(gt=0, le=100000)
    quantity: int = Field(ge=1, le=1000)
    hours_per_day: float = Field(ge=0, le=24)
    simultaneous_quantity: int | None = Field(default=None, ge=1, le=1000)


class LoadAnalysisRequest(BaseModel):
    appliances: list[ApplianceInput] = Field(min_length=1, max_length=100)
    include_ai_explanation: bool = True


@router.get("/health")
async def load_health():
    return {
        "agent": "Load Analysis Agent",
        "status": "healthy"
    }


@router.get("/catalog")
async def appliance_catalog():
    try:
        return {"appliances": get_catalog()}
    except Exception as exc:
        raise HTTPException(status_code=500, detail="Could not load appliance catalog.") from exc


@router.post("/analyze")
def analyze(request: LoadAnalysisRequest):
    try:
        items = []

        for appliance in request.appliances:
            item = appliance.model_dump()
            if item["simultaneous_quantity"] is None:
                item["simultaneous_quantity"] = item["quantity"]
            items.append(item)

        result = run_load_analysis(items)

        explanation = None
        if request.include_ai_explanation:
            explanation = generate_ai_explanation(result)

        return {
            "status": "success",
            "agent": "Load Analysis Agent",
            "analysis": result,
            "ai_explanation": explanation
        }

    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
