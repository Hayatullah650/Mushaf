from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from api.engineering_agent import EngineeringManager


router = APIRouter(
    prefix="/engineering",
    tags=["Engineering"],
)

manager = EngineeringManager()


class DelegationRequest(BaseModel):
    task: str = Field(min_length=1)


class CompletionRequest(BaseModel):
    result: str = Field(min_length=1)


@router.get("")
def get_engineering():
    return manager.snapshot()


@router.get("/workers")
def get_engineering_workers():
    return manager.list_workers()


@router.get("/assignments")
def get_engineering_assignments():
    manager.snapshot()
    return manager.assignments


@router.post("/delegate")
def delegate_engineering_task(
    payload: DelegationRequest,
):
    return manager.delegate(payload.task)


@router.post("/workers/{worker_id}/complete")
def complete_engineering_task(
    worker_id: str,
    payload: CompletionRequest,
):
    worker = manager.complete(
        worker_id,
        payload.result,
    )

    if worker is None:
        raise HTTPException(
            status_code=404,
            detail="Engineering worker not found.",
        )

    return worker