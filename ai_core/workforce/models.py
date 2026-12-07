from typing import List, Literal, Optional

from pydantic import BaseModel, Field


WorkerStatus = Literal[
    "idle",
    "working",
    "completed",
    "blocked",
    "failed",
]


Department = Literal[
    "Strategy",
    "Research",
    "Product",
    "Engineering",
    "Data & AI",
    "Quality",
    "Security",
    "DevOps",
    "Marketing",
    "Operations",
]


class WorkerResult(BaseModel):
    task_id: str
    task_title: str
    status: str
    result: str = Field(min_length=1)


class Worker(BaseModel):
    worker_id: str
    name: str = Field(min_length=1)
    department: Department

    current_task: Optional[str] = None

    status: WorkerStatus = "idle"

    progress: int = Field(
        default=0,
        ge=0,
        le=100,
    )

    activity: List[str] = Field(
        default_factory=list
    )

    results: List[WorkerResult] = Field(
        default_factory=list
    )