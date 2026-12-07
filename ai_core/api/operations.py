from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(prefix="/operations", tags=["Operations"])

tasks = [
    {
        "id": "OPS-001",
        "title": "Validate engineering deployment",
        "description": "Verify the latest engineering deployment workflow.",
        "worker": "Engineering Agent",
        "department": "Engineering",
        "priority": "high",
        "status": "running",
        "progress": 68,
        "duration": "4m 12s",
        "updated": "Just now",
    },
    {
        "id": "OPS-002",
        "title": "Review marketing campaign",
        "description": "Review approved marketing campaign content.",
        "worker": "Marketing Agent",
        "department": "Marketing",
        "priority": "medium",
        "status": "queued",
        "progress": 0,
        "duration": "0m",
        "updated": "2m ago",
    },
    {
        "id": "OPS-003",
        "title": "Run quality verification",
        "description": "Verify completed Data & AI work.",
        "worker": "Quality Agent",
        "department": "Quality",
        "priority": "high",
        "status": "running",
        "progress": 84,
        "duration": "6m 31s",
        "updated": "1m ago",
    },
    {
        "id": "OPS-004",
        "title": "Security policy validation",
        "description": "Validate current security policy controls.",
        "worker": "Security Agent",
        "department": "Security",
        "priority": "critical",
        "status": "completed",
        "progress": 100,
        "duration": "3m 47s",
        "updated": "8m ago",
    },
]


class OperationRequest(BaseModel):
    action: str = Field(min_length=1)
    task_id: str = Field(min_length=1)


class OperationResponse(BaseModel):
    task: dict
    message: str


def get_task(task_id: str):
    return next((task for task in tasks if task["id"] == task_id), None)


@router.get("/state")
def get_operations_state():
    completed = [task for task in tasks if task["status"] == "completed"]
    running = [task for task in tasks if task["status"] == "running"]
    queued = [task for task in tasks if task["status"] == "queued"]
    failed = [task for task in tasks if task["status"] == "failed"]

    return {
        "metrics": {
            "total": len(tasks),
            "running": len(running),
            "queued": len(queued),
            "completed": len(completed),
            "failed": len(failed),
            "active": len(running) + len(queued),
        },
        "tasks": tasks,
        "completed": completed,
        "integrity": {
            "status": "HEALTHY",
            "message": "Execution state is synchronized with the Operations layer.",
        },
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.post("/execute", response_model=OperationResponse)
def execute_operation(request: OperationRequest):
    task = get_task(request.task_id)

    if task is None:
        raise HTTPException(status_code=404, detail="Task not found.")

    action = request.action.lower()

    if action == "start":
        if task["status"] == "completed":
            raise HTTPException(
                status_code=409,
                detail="Completed task cannot be started.",
            )

        task["status"] = "running"

        if task["progress"] == 0:
            task["progress"] = 10

        task["updated"] = "Just now"

        return OperationResponse(
            task=task,
            message="Task execution started.",
        )

    if action == "complete":
        task["status"] = "completed"
        task["progress"] = 100
        task["updated"] = "Just now"

        return OperationResponse(
            task=task,
            message="Task execution completed.",
        )

    if action == "fail":
        task["status"] = "failed"
        task["updated"] = "Just now"

        return OperationResponse(
            task=task,
            message="Task execution marked as failed.",
        )

    raise HTTPException(
        status_code=400,
        detail=f"Unsupported operation action: {action}",
    )


@router.get("/task/{task_id}")
def inspect_task(task_id: str):
    task = get_task(task_id)

    if task is None:
        raise HTTPException(status_code=404, detail="Task not found.")

    return {
        "task": task,
        "execution_integrity": {
            "status": "VERIFIED",
            "message": "Task state is valid and tracked by the Operations layer.",
        },
    }