from department.registry import DEPARTMENTS
from workforce.models import Worker
from api.workforce import WORKERS


DEPARTMENT_KEYWORDS = {
    "Research": [
        "research",
        "competitor",
        "market",
        "investigate",
        "research information",
        "analyze information",
    ],
    "Product": [
        "product",
        "feature",
        "requirements",
        "user experience",
        "customer",
    ],
    "Engineering": [
        "build",
        "develop",
        "code",
        "backend",
        "frontend",
        "api",
        "implement",
        "software",
    ],
    "Data & AI": [
        "data",
        "dataset",
        "model",
        "ai",
        "analytics",
    ],
    "Quality": [
        "test",
        "quality",
        "qa",
        "verify",
        "validation",
    ],
    "Security": [
        "security",
        "secure",
        "vulnerability",
        "risk",
    ],
    "DevOps": [
        "deploy",
        "deployment",
        "infrastructure",
        "server",
        "devops",
        "monitor",
    ],
    "Strategy": [
        "strategy",
        "business plan",
        "roadmap",
        "business direction",
    ],
    "Marketing": [
        "marketing",
        "campaign",
        "content",
        "promotion",
    ],
    "Operations": [
        "operations",
        "process",
        "workflow",
        "coordinate",
        "coordination",
    ],
}


def select_department(
    task_title: str,
    task_description: str,
) -> str:

    text = (
        f"{task_title} {task_description}"
    ).lower()

    for department, keywords in (
        DEPARTMENT_KEYWORDS.items()
    ):
        if any(
            keyword in text
            for keyword in keywords
        ):
            if department in DEPARTMENTS:
                return department

    return "Operations"


def assign_worker(
    task_title: str,
    task_description: str,
) -> Worker:

    department_name = select_department(
        task_title,
        task_description,
    )

    department = DEPARTMENTS.get(
        department_name
    )

    if department is None:
        raise RuntimeError(
            f"Department not found: "
            f"{department_name}"
        )

    for worker_id in department.worker_ids:

        worker = WORKERS.get(worker_id)

        if worker is not None:
            return worker

    raise RuntimeError(
        f"No worker available for department: "
        f"{department_name}"
    )