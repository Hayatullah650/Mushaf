from typing import List, Literal

from pydantic import BaseModel, Field


StrategyWorkStatus = Literal[
    "planned",
    "active",
    "completed",
    "blocked",
    "failed",
]


class StrategyObjective(BaseModel):
    objective_id: str
    title: str = Field(min_length=1)
    description: str = Field(min_length=1)
    priority: int = Field(ge=1)


class StrategyPlan(BaseModel):
    plan_id: str
    title: str = Field(min_length=1)
    description: str = Field(min_length=1)
    priorities: List[str] = Field(min_length=1)


class StrategyTask(BaseModel):
    task_id: str
    title: str = Field(min_length=1)
    description: str = Field(min_length=1)
    priority: int = Field(ge=1)
    status: StrategyWorkStatus = "planned"
    result: str | None = None


class StrategyDecision(BaseModel):
    decision_id: str
    decision: str = Field(min_length=1)
    reason: str = Field(min_length=1)


class Strategy(BaseModel):
    strategy_id: str
    business_goal: str = Field(min_length=1)

    objectives: List[StrategyObjective] = Field(
        default_factory=list
    )

    plans: List[StrategyPlan] = Field(
        default_factory=list
    )

    tasks: List[StrategyTask] = Field(
        default_factory=list
    )

    decisions: List[StrategyDecision] = Field(
        default_factory=list
    )

    status: StrategyWorkStatus = "planned"

    results: List[str] = Field(
        default_factory=list
    )