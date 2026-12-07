from fastapi import APIRouter, HTTPException

from api.missions import MISSIONS
from runtime import runtime_manager


router = APIRouter(
    prefix="/projects",
    tags=["Application Runtime"],
)


def verify_project(project_id):
    mission = next(
        (
            mission
            for mission in MISSIONS.values()
            if mission.project_id == project_id
        ),
        None,
    )

    if mission is None:
        raise HTTPException(
            status_code=404,
            detail="Project not found.",
        )


@router.post("/{project_id}/start")
def start_application(project_id: str):
    verify_project(project_id)

    try:
        return runtime_manager.start(project_id)
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )


@router.post("/{project_id}/stop")
def stop_application(project_id: str):
    verify_project(project_id)

    try:
        return runtime_manager.stop(project_id)
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )


@router.post("/{project_id}/restart")
def restart_application(project_id: str):
    verify_project(project_id)

    try:
        return runtime_manager.restart(project_id)
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )


@router.get("/{project_id}/runtime")
def application_status(project_id: str):
    verify_project(project_id)

    try:
        return runtime_manager.status(project_id)
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error),
        )