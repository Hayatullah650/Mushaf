from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from api.missions import MISSIONS

router = APIRouter(prefix="/projects", tags=["Projects"])

WORKSPACE = Path("workspace")


class FileUpdate(BaseModel):
    content: str = ""


def get_project_path(project_id: str) -> Path:
    if not any(
        mission.project_id == project_id
        for mission in MISSIONS.values()
    ):
        raise HTTPException(
            status_code=404,
            detail="Project not found.",
        )

    project_path = (WORKSPACE / project_id).resolve()
    workspace_path = WORKSPACE.resolve()

    if workspace_path not in project_path.parents:
        raise HTTPException(
            status_code=400,
            detail="Invalid project path.",
        )

    return project_path


def get_safe_file(
    project_path: Path,
    file_path: str,
) -> Path:
    target = (project_path / file_path).resolve()
    root = project_path.resolve()

    if root != target and root not in target.parents:
        raise HTTPException(
            status_code=400,
            detail="Invalid file path.",
        )

    return target


@router.get("/{project_id}")
def get_project(project_id: str):
    project_path = get_project_path(project_id)

    files = []

    if project_path.exists():
        files = sorted(
            str(path.relative_to(project_path))
            for path in project_path.rglob("*")
            if path.is_file()
        )

    return {
        "project_id": project_id,
        "name": project_id,
        "files": files,
    }


@router.get("/{project_id}/files")
def get_files(project_id: str):
    project_path = get_project_path(project_id)

    if not project_path.exists():
        return []

    return sorted(
        str(path.relative_to(project_path))
        for path in project_path.rglob("*")
        if path.is_file()
    )


@router.get("/{project_id}/files/{file_path:path}")
def read_project_file(
    project_id: str,
    file_path: str,
):
    project_path = get_project_path(project_id)
    target = get_safe_file(project_path, file_path)

    if not target.exists() or not target.is_file():
        raise HTTPException(
            status_code=404,
            detail="File not found.",
        )

    return {
        "path": file_path,
        "content": target.read_text(
            encoding="utf-8"
        ),
    }


@router.put("/{project_id}/files/{file_path:path}")
def update_project_file(
    project_id: str,
    file_path: str,
    payload: FileUpdate,
):
    project_path = get_project_path(project_id)
    target = get_safe_file(project_path, file_path)

    if not target.exists() or not target.is_file():
        raise HTTPException(
            status_code=404,
            detail="File not found.",
        )

    target.write_text(
        payload.content,
        encoding="utf-8",
    )

    return {
        "path": file_path,
        "status": "saved",
    }