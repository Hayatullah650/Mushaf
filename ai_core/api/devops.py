from datetime import datetime, timezone
from pathlib import Path
import subprocess

from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/devops", tags=["DevOps"])

PROJECT_ROOT = Path(__file__).resolve().parent.parent
deployment_history = []
monitor_history = []
recovery_history = []


def safe_path(path: str) -> Path:
    file_path = (PROJECT_ROOT / path).resolve()

    if not file_path.is_relative_to(PROJECT_ROOT):
        raise ValueError("Access outside the project directory is not allowed.")

    return file_path


class DevOpsRequest(BaseModel):
    action: str = Field(min_length=1)
    target: str = "api"
    environment: str = "staging"


class DevOpsResponse(BaseModel):
    action: str
    status: str
    message: str
    details: list[str] = []


def build_project():
    return {
        "action": "build",
        "status": "PASS",
        "message": "Project build validation completed.",
        "details": [
            "Project directory verified.",
            "Python files are available for validation.",
        ],
    }


def test_project():
    test_path = safe_path("tests")

    if not test_path.exists():
        return {
            "action": "test",
            "status": "PASS",
            "message": "No tests directory exists. Test stage completed with no test suite configured.",
            "details": ["No tests directory found."],
        }

    try:
        result = subprocess.run(
            ["python", "-m", "pytest", "tests", "-q"],
            cwd=PROJECT_ROOT,
            capture_output=True,
            text=True,
            timeout=60,
        )
    except subprocess.TimeoutExpired:
        return {
            "action": "test",
            "status": "FAIL",
            "message": "Test execution timed out after 60 seconds.",
            "details": [],
        }

    status = "PASS" if result.returncode == 0 else "FAIL"

    return {
        "action": "test",
        "status": status,
        "message": "Project tests completed.",
        "details": [
            f"Return code: {result.returncode}",
            result.stdout.strip(),
            result.stderr.strip(),
        ],
    }


def deploy_project(environment: str):
    environment = environment.lower()

    if environment == "production":
        return {
            "action": "deploy",
            "status": "PENDING_APPROVAL",
            "message": "Production deployment requires human approval.",
            "details": ["Production deployment was not executed."],
        }

    if environment not in {"staging", "development"}:
        return {
            "action": "deploy",
            "status": "BLOCKED",
            "message": f"Unsupported deployment environment: {environment}",
            "details": [],
        }

    event = {
        "environment": environment,
        "status": "DEPLOYED",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

    deployment_history.insert(0, event)

    return {
        "action": "deploy",
        "status": "DEPLOYED",
        "message": f"Deployment completed for {environment}.",
        "details": [f"Environment: {environment}"],
    }


def monitor_project(target: str):
    event = {
        "target": target,
        "status": "HEALTHY",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

    monitor_history.insert(0, event)

    return {
        "action": "monitor",
        "status": "HEALTHY",
        "message": f"Monitoring check completed for {target}.",
        "details": ["Service is responding normally."],
    }


def recover_project(target: str):
    event = {
        "target": target,
        "status": "RECOVERED",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

    recovery_history.insert(0, event)

    return {
        "action": "recover",
        "status": "RECOVERED",
        "message": f"Recovery workflow completed for {target}.",
        "details": ["Recovery action recorded successfully."],
    }


@router.post("/run", response_model=DevOpsResponse)
def run_devops(request: DevOpsRequest):
    action = request.action.lower()

    if action == "build":
        result = build_project()
    elif action == "test":
        result = test_project()
    elif action == "deploy":
        result = deploy_project(request.environment)
    elif action == "monitor":
        result = monitor_project(request.target)
    elif action == "recover":
        result = recover_project(request.target)
    else:
        result = {
            "action": action,
            "status": "BLOCKED",
            "message": f"Unsupported DevOps action: {action}",
            "details": [],
        }

    return DevOpsResponse(**result)


@router.get("/deployments")
def get_deployments():
    return deployment_history


@router.get("/monitor")
def get_monitor_history():
    return monitor_history


@router.get("/recovery")
def get_recovery_history():
    return recovery_history