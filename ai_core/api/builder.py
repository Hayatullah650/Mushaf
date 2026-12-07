from fastapi import APIRouter, HTTPException

from api.missions import MISSIONS
from builder.builder import SoftwareBuilder
from builder.models import BuildRequest, BuildResult


router = APIRouter(
    prefix="/projects",
    tags=["Software Builder"],
)

builder = SoftwareBuilder()


@router.post(
    "/{project_id}/build",
    response_model=BuildResult,
)
def build_project(
    project_id: str,
    payload: BuildRequest,
):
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

    try:
        return builder.build(
            project_id,
            payload.request,
        )
    except Exception as error:
        message = str(error)

        if (
            "RESOURCE_EXHAUSTED" in message
            or "quota" in message.lower()
            or "rate limit" in message.lower()
        ):
            raise HTTPException(
                status_code=429,
                detail=(
                    "Gemini API quota has been exceeded. "
                    "The build cannot continue until the API "
                    "quota window resets."
                ),
            )

        raise HTTPException(
            status_code=500,
            detail=f"Build failed: {message}",
        )