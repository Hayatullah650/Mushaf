from typing import Literal

from pydantic import BaseModel, Field


ChangeAction = Literal["modify", "create", "delete"]
ExecutionStatus = Literal["passed", "failed", "skipped"]
StepStatus = Literal["completed", "passed", "failed", "skipped"]


class FileChange(BaseModel):
    action: ChangeAction
    file_path: str
    reason: str
    content: str = ""


class BuildRequest(BaseModel):
    request: str = Field(min_length=1)


class BuildPlan(BaseModel):
    changes: list[FileChange]
    summary: str


class BuildStep(BaseModel):
    stage: str
    status: StepStatus
    message: str


class BuildResult(BaseModel):
    request: str
    changes: list[FileChange]
    summary: str
    execution_status: ExecutionStatus
    execution_command: str = ""
    execution_output: str = ""
    attempts: int = 0
    verification: str
    steps: list[BuildStep] = Field(default_factory=list)