from datetime import datetime, timezone

from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/permissions", tags=["Permissions"])

policies = {
    "Engineering Agent": {
        "role": "engineer",
        "department": "Engineering",
        "tools": {
            "read_file": ["read"],
            "write_file": ["write"],
            "execute_python": ["execute"],
            "run_tests": ["test"],
            "verify_python": ["verify"],
        },
    },
    "Data Agent": {
        "role": "data_analyst",
        "department": "Data & AI",
        "tools": {
            "inspect_dataset": ["read"],
            "validate_dataset": ["validate"],
            "run_python": ["execute"],
            "write_report": ["write"],
        },
    },
    "Quality Agent": {
        "role": "quality_engineer",
        "department": "Quality",
        "tools": {
            "read_file": ["read"],
            "verify_python": ["verify"],
            "run_tests": ["test"],
            "execute_python": ["execute"],
        },
    },
    "Security Agent": {
        "role": "security_engineer",
        "department": "Security",
        "tools": {
            "security_check": ["check"],
            "audit_events": ["read"],
        },
    },
    "DevOps Agent": {
        "role": "devops_engineer",
        "department": "DevOps",
        "tools": {
            "build": ["build"],
            "test": ["test"],
            "deploy": ["deploy"],
            "monitor": ["monitor"],
            "recover": ["recover"],
        },
    },
    "Marketing Agent": {
        "role": "marketing_manager",
        "department": "Marketing",
        "tools": {
            "research": ["research"],
            "campaign": ["create"],
            "content": ["create"],
            "review": ["review"],
        },
    },
}

class PermissionRequest(BaseModel):
    user: str = Field(min_length=1)
    role: str = Field(min_length=1)
    department: str = Field(min_length=1)
    worker: str = Field(min_length=1)
    tool: str = Field(min_length=1)
    action: str = Field(min_length=1)

class PermissionResponse(BaseModel):
    user: str
    role: str
    department: str
    worker: str
    tool: str
    action: str
    permission: str
    reason: str
    timestamp: str

@router.post("/check", response_model=PermissionResponse)
def check_permission(request: PermissionRequest):
    worker_policy = policies.get(request.worker)

    if worker_policy is None:
        return PermissionResponse(
            user=request.user,
            role=request.role,
            department=request.department,
            worker=request.worker,
            tool=request.tool,
            action=request.action,
            permission="DENY",
            reason="Worker is not registered in the permission policy.",
            timestamp=datetime.now(timezone.utc).isoformat(),
        )

    if request.role != worker_policy["role"]:
        return PermissionResponse(
            user=request.user,
            role=request.role,
            department=request.department,
            worker=request.worker,
            tool=request.tool,
            action=request.action,
            permission="DENY",
            reason="User role does not match the worker role.",
            timestamp=datetime.now(timezone.utc).isoformat(),
        )

    if request.department != worker_policy["department"]:
        return PermissionResponse(
            user=request.user,
            role=request.role,
            department=request.department,
            worker=request.worker,
            tool=request.tool,
            action=request.action,
            permission="DENY",
            reason="Worker does not belong to the requested department.",
            timestamp=datetime.now(timezone.utc).isoformat(),
        )

    allowed_actions = worker_policy["tools"].get(request.tool)

    if allowed_actions is None:
        return PermissionResponse(
            user=request.user,
            role=request.role,
            department=request.department,
            worker=request.worker,
            tool=request.tool,
            action=request.action,
            permission="DENY",
            reason="Worker does not have permission to use this tool.",
            timestamp=datetime.now(timezone.utc).isoformat(),
        )

    if request.action not in allowed_actions:
        return PermissionResponse(
            user=request.user,
            role=request.role,
            department=request.department,
            worker=request.worker,
            tool=request.tool,
            action=request.action,
            permission="DENY",
            reason="Worker does not have permission for this action.",
            timestamp=datetime.now(timezone.utc).isoformat(),
        )

    return PermissionResponse(
        user=request.user,
        role=request.role,
        department=request.department,
        worker=request.worker,
        tool=request.tool,
        action=request.action,
        permission="ALLOW",
        reason="Permission granted by the company access policy.",
        timestamp=datetime.now(timezone.utc).isoformat(),
    )

@router.get("/policies")
def get_permission_policies():
    return {
        "policies": policies,
        "status": "ACTIVE",
    }