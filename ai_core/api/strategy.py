
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from strategy.engine import StrategyEngine
from strategy.models import Strategy


router = APIRouter(
    prefix="/strategy",
    tags=["Strategy"],
)

strategy_engine = StrategyEngine()

CURRENT_STRATEGY: Strategy | None = None


class CreateStrategyRequest(BaseModel):
    business_goal: str = Field(min_length=1)


@router.post(
    "",
    response_model=Strategy,
)
def create_strategy(
    request: CreateStrategyRequest,
):
    global CURRENT_STRATEGY

    CURRENT_STRATEGY = strategy_engine.create_strategy(
        request.business_goal
    )

    return CURRENT_STRATEGY


@router.get(
    "",
    response_model=Strategy,
)
def get_strategy():
    if CURRENT_STRATEGY is None:
        raise HTTPException(
            status_code=404,
            detail="No strategy has been created yet.",
        )

    return CURRENT_STRATEGY
