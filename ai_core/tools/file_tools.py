from pathlib import Path

WORKSPACE = Path("workspace")


def get_project_path(project: str) -> Path:
    return WORKSPACE / project


def write_file(project: str, file_path: str, content: str) -> str:
    target = get_project_path(project) / file_path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding="utf-8")
    return f"Created {target}"


def read_file(project: str, file_path: str) -> str:
    target = get_project_path(project) / file_path

    if not target.exists():
        return f"File not found: {file_path}"

    return target.read_text(encoding="utf-8")


def list_files(project: str) -> list[str]:
    project_path = get_project_path(project)

    if not project_path.exists():
        return []

    return sorted(
        str(path.relative_to(project_path))
        for path in project_path.rglob("*")
        if path.is_file()
    )