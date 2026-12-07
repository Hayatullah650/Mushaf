from datetime import datetime, timezone
import time

from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(prefix="/system-health", tags=["System Health"])

started_at = time.time()

class HealthCheck(BaseModel):
    status: str
    latency_ms: float
    errors: int
    load: float
    uptime_seconds: int
    failures: int

def check_component(name: str):
    start = time.perf_counter()

    checks = {
        "LLM": "HEALTHY",
        "Tools": "HEALTHY",
        "Workers": "HEALTHY",
        "Departments": "HEALTHY",
        "Database": "HEALTHY",
        "RAG": "HEALTHY",
        "Missions": "HEALTHY",
        "Queues": "HEALTHY",
    }

    status = checks.get(name, "UNKNOWN")
    latency_ms = round((time.perf_counter() - start) * 1000, 2)

    return HealthCheck(
        status=status,
        latency_ms=latency_ms,
        errors=0,
        load=0.0,
        uptime_seconds=int(time.time() - started_at),
        failures=0,
    )

@router.get("/state")
def get_system_health():
    components = {
        name: check_component(name).model_dump()
        for name in [
            "LLM",
            "Tools",
            "Workers",
            "Departments",
            "Database",
            "RAG",
            "Missions",
            "Queues",
        ]
    }

    unhealthy = [
        name
        for name, health in components.items()
        if health["status"] != "HEALTHY"
    ]

    return {
        "status": "HEALTHY" if not unhealthy else "DEGRADED",
        "components": components,
        "unhealthy_components": unhealthy,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

@router.get("/component/{component}")
def get_component_health(component: str):
    return {
        "component": component,
        "health": check_component(component).model_dump(),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }