from datetime import datetime, timezone
from enum import Enum
import time

from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/reliability", tags=["Reliability"])

class FailureType(str, Enum):
    tool_failure = "tool_failure"
    worker_failure = "worker_failure"
    invalid_output = "invalid_output"
    timeout = "timeout"
    bad_plan = "bad_plan"
    partial_completion = "partial_completion"
    stuck_workflow = "stuck_workflow"

class ReliabilityRequest(BaseModel):
    task: str = Field(min_length=1)
    failure_type: FailureType
    error: str = Field(min_length=1)
    retry_count: int = Field(default=0, ge=0, le=3)

class ReliabilityResponse(BaseModel):
    task: str
    failure_type: str
    diagnosis: str
    action: str
    retry_count: int
    verification: str
    status: str
    timestamp: str

def diagnose(failure_type: FailureType, error: str):
    diagnoses = {
        FailureType.tool_failure: "The required tool failed during execution.",
        FailureType.worker_failure: "The assigned worker failed during execution.",
        FailureType.invalid_output: "The worker produced output that did not satisfy the expected result.",
        FailureType.timeout: "The operation exceeded its allowed execution time.",
        FailureType.bad_plan: "The current execution plan cannot complete the requested task.",
        FailureType.partial_completion: "The workflow completed only part of the requested work.",
        FailureType.stuck_workflow: "The workflow stopped making progress.",
    }
    return f"{diagnoses[failure_type]} Error: {error}"

def recover(failure_type: FailureType, retry_count: int):
    if retry_count < 2:
        return "RETRY"

    if failure_type in {
        FailureType.bad_plan,
        FailureType.partial_completion,
        FailureType.stuck_workflow,
    }:
        return "REPLAN"

    return "REPLAN"

def verify(action: str, failure_type: FailureType):
    if action == "RETRY":
        return "Verification required after retry."

    if action == "REPLAN":
        return "New plan must be verified before execution."

    return "Verification required."

@router.post("/recover", response_model=ReliabilityResponse)
def recover_workflow(request: ReliabilityRequest):
    diagnosis = diagnose(request.failure_type, request.error)
    action = recover(request.failure_type, request.retry_count)
    verification = verify(action, request.failure_type)

    if action == "RETRY":
        time.sleep(0.1)
        status = "RECOVERED"
    else:
        status = "REPLAN_REQUIRED"

    return ReliabilityResponse(
        task=request.task,
        failure_type=request.failure_type.value,
        diagnosis=diagnosis,
        action=action,
        retry_count=request.retry_count + 1,
        verification=verification,
        status=status,
        timestamp=datetime.now(timezone.utc).isoformat(),
    )

@router.get("/state")
def get_reliability_state():
    return {
        "workflow": [
            "execute",
            "failure",
            "diagnose",
            "retry",
            "replan",
            "verify",
        ],
        "failure_types": [failure.value for failure in FailureType],
        "status": "ACTIVE",
    }