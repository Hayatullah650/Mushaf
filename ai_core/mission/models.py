from datetime import datetime
from typing import List, Literal, Optional
from pydantic import BaseModel, Field

MissionStatus = Literal["created", "planned", "running", "completed", "partial", "failed"]
TaskStatus = Literal["created", "running", "completed", "failed", "blocked"]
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

class MissionTask(BaseModel):
    task_id: str
    title: str = Field(min_length=1)
    description: str = Field(min_length=1)
    department: Optional[DepartmentName] = None
    status: TaskStatus = "created"
    result: Optional[str] = None
    attempts: int = 0

class MissionTimelineEvent(BaseModel):
    event: str = Field(min_length=1)
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class Mission(BaseModel):
    mission_id: str
    project_id: str
    goal: str = Field(min_length=1)
    objective: str = Field(min_length=1)
    priority: str = "High"
    deadline: Optional[str] = None
    status: MissionStatus = "created"
    tasks: List[MissionTask] = Field(default_factory=list)
    progress: int = Field(default=0, ge=0, le=100)
    workers: List[str] = Field(default_factory=list)
    results: List[str] = Field(default_factory=list)
    timeline: List[MissionTimelineEvent] = Field(default_factory=list)