from typing import List, Literal

from pydantic import BaseModel, Field


DepartmentName = Literal[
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


class Department(BaseModel):
    name: DepartmentName

    responsibilities: List[str] = Field(
        min_length=1
    )

    worker_ids: List[str] = Field(
        default_factory=list
    )

    tools: List[str] = Field(
        default_factory=list
    )