from fastapi import APIRouter, HTTPException

from department.registry import DEPARTMENTS
from department.models import Department


router = APIRouter(
    prefix="/departments",
    tags=["Departments"],
)


@router.get(
    "",
    response_model=list[Department],
)
def get_departments():
    return list(DEPARTMENTS.values())


@router.get(
    "/{department_name}",
    response_model=Department,
)
def get_department(
    department_name: str,
):
    department = DEPARTMENTS.get(
        department_name
    )

    if department is None:
        raise HTTPException(
            status_code=404,
            detail="Department not found.",
        )

    return department