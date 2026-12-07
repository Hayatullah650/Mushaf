from fastapi import APIRouter, HTTPException

from workforce.models import Worker


router = APIRouter(
    prefix="/workforce",
    tags=["Workforce"],
)


WORKERS: dict[str, Worker] = {
    "worker-research-001": Worker(
        worker_id="worker-research-001",
        name="Research Analyst",
        department="Research",
    ),
    "worker-product-001": Worker(
        worker_id="worker-product-001",
        name="Product Analyst",
        department="Product",
    ),
    "worker-engineering-001": Worker(
        worker_id="worker-engineering-001",
        name="Backend Engineer",
        department="Engineering",
    ),
    "worker-data-001": Worker(
        worker_id="worker-data-001",
        name="Data Analyst",
        department="Data & AI",
    ),
    "worker-quality-001": Worker(
        worker_id="worker-quality-001",
        name="QA Engineer",
        department="Quality",
    ),
    "worker-security-001": Worker(
        worker_id="worker-security-001",
        name="Security Analyst",
        department="Security",
    ),
    "worker-devops-001": Worker(
        worker_id="worker-devops-001",
        name="DevOps Engineer",
        department="DevOps",
    ),
    "worker-strategy-001": Worker(
        worker_id="worker-strategy-001",
        name="Strategy Analyst",
        department="Strategy",
    ),
    "worker-marketing-001": Worker(
        worker_id="worker-marketing-001",
        name="Marketing Specialist",
        department="Marketing",
    ),
    "worker-operations-001": Worker(
        worker_id="worker-operations-001",
        name="Operations Coordinator",
        department="Operations",
    ),
}


@router.get(
    "",
    response_model=list[Worker],
)
def get_workers():
    return list(WORKERS.values())


@router.get(
    "/{worker_id}",
    response_model=Worker,
)
def get_worker(worker_id: str):
    worker = WORKERS.get(worker_id)

    if worker is None:
        raise HTTPException(
            status_code=404,
            detail="Worker not found.",
        )

    return worker