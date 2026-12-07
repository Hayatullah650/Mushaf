from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from api.department_runtime import DEPARTMENTS, MANAGERS


router = APIRouter(
    prefix="/department-runtime",
    tags=["Department Runtime"],
)


class DepartmentTask(BaseModel):
    task: str = Field(min_length=1)


@router.get("")
def get_departments():
    return [
        {
            "department_id": department_id,
            "department": config["name"],
            "description": config["description"],
        }
        for department_id, config in DEPARTMENTS.items()
    ]


@router.get("/{department_id}")
def get_department(department_id: str):
    manager = MANAGERS.get(department_id)

    if manager is None:
        raise HTTPException(
            status_code=404,
            detail="Department not found.",
        )

    return manager.snapshot()


@router.post("/{department_id}/delegate")
def delegate_department_task(
    department_id: str,
    payload: DepartmentTask,
):
    manager = MANAGERS.get(department_id)

    if manager is None:
        raise HTTPException(
            status_code=404,
            detail="Department not found.",
        )

    return manager.delegate(payload.task)


@router.get("/{department_id}/assignments")
def get_department_assignments(department_id: str):
    manager = MANAGERS.get(department_id)

    if manager is None:
        raise HTTPException(
            status_code=404,
            detail="Department not found.",
        )

    manager.snapshot()

    return manager.assignments