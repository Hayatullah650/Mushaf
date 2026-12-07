import json
from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(prefix="/approvals", tags=["Approvals"])

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DATA_DIR.mkdir(exist_ok=True)

APPROVALS_FILE = DATA_DIR / "approvals.json"

PERMISSIONS = {
    "read": {
        "level": 1,
        "requires_approval": False,
    },
    "write": {
        "level": 2,
        "requires_approval": False,
    },
    "execute": {
        "level": 3,
        "requires_approval": False,
    },
    "admin": {
        "level": 4,
        "requires_approval": True,
    },
}

PROTECTED_ACTIONS = {
    "deploy production",
    "production deployment",
    "delete",
    "financial",
    "payment",
    "security policy",
    "access policy",
    "change permissions",
    "change security",
    "rotate secrets",
    "external communication",
}

DEFAULT_DATA = {
    "requests": [],
    "activity": [],
}


class ApprovalRequest(BaseModel):
    action: str = Field(min_length=1)
    description: str = Field(min_length=1)
    worker: str = Field(min_length=1)
    department: str = Field(min_length=1)
    permission: str = Field(default="write")
    risk: str = Field(default="low")
    project_id: str | None = None


class ApprovalDecision(BaseModel):
    approval_id: str = Field(min_length=1)
    decision: str = Field(min_length=1)


def now():
    return datetime.now(timezone.utc).isoformat()


def load_data():
    if not APPROVALS_FILE.exists():
        save_data(DEFAULT_DATA)
        return DEFAULT_DATA.copy()

    try:
        with APPROVALS_FILE.open("r", encoding="utf-8") as file:
            data = json.load(file)

        if "requests" not in data:
            data["requests"] = []

        if "activity" not in data:
            data["activity"] = []

        return data
    except (json.JSONDecodeError, OSError):
        return DEFAULT_DATA.copy()


def save_data(data):
    with APPROVALS_FILE.open("w", encoding="utf-8") as file:
        json.dump(data, file, indent=2)


def add_activity(data, event_type, title, message, worker, department):
    data["activity"].insert(
        0,
        {
            "id": len(data["activity"]) + 1,
            "type": event_type,
            "title": title,
            "message": message,
            "worker": worker,
            "department": department,
            "time": "just now",
            "timestamp": now(),
        },
    )

    data["activity"] = data["activity"][:50]


def calculate_risk(request):
    text = f"{request.action} {request.description}".lower()

    if any(term in text for term in [
        "production",
        "delete",
        "financial",
        "payment",
        "security",
        "secret",
        "external communication",
    ]):
        return "critical"

    if any(term in text for term in [
        "deploy",
        "access",
        "permission",
        "policy",
        "database",
        "data",
        "restart",
    ]):
        return "high"

    return request.risk.lower()


def requires_human_approval(permission, risk, action):
    permission_data = PERMISSIONS.get(permission)

    if permission_data is None:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown permission: {permission}",
        )

    if permission_data["requires_approval"]:
        return True

    if risk in {"high", "critical"}:
        return True

    action_text = action.lower()

    return any(term in action_text for term in PROTECTED_ACTIONS)


def execute_action(item):
    item["status"] = "executed"
    item["executed_at"] = now()

    return {
        "status": "EXECUTED",
        "message": f"Action executed: {item['action']}",
        "approval": item,
    }


@router.get("/state")
def get_approval_state():
    data = load_data()

    requests = data["requests"]

    pending = [
        item for item in requests
        if item["status"] == "pending"
    ]

    return {
        "metrics": {
            "pending": len(pending),
            "high_risk": sum(
                item["risk"] in {"high", "critical"}
                for item in pending
            ),
            "approved": sum(
                item["status"] == "approved"
                for item in requests
            ),
            "rejected": sum(
                item["status"] == "rejected"
                for item in requests
            ),
            "executed": sum(
                item["status"] == "executed"
                for item in requests
            ),
        },
        "requests": pending,
        "activity": data["activity"][:10],
        "permissions": PERMISSIONS,
        "system": {
            "status": "HEALTHY",
            "message": "Human approval controls are active.",
        },
        "timestamp": now(),
    }


@router.post("/request")
def create_approval_request(request: ApprovalRequest):
    data = load_data()

    permission = request.permission.lower()

    if permission not in PERMISSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown permission: {permission}",
        )

    risk = calculate_risk(request)
    approval_required = requires_human_approval(
        permission,
        risk,
        request.action,
    )

    if not approval_required:
        item = {
            "id": f"EXEC-{len(data['requests']) + 1:03d}",
            "action": request.action,
            "description": request.description,
            "worker": request.worker,
            "department": request.department,
            "permission": permission,
            "risk": risk,
            "status": "executed",
            "approval_required": False,
            "project_id": request.project_id,
            "created_at": now(),
            "executed_at": now(),
        }

        data["requests"].insert(0, item)

        add_activity(
            data,
            "success",
            "Low-risk action executed",
            request.action,
            request.worker,
            request.department,
        )

        save_data(data)

        return {
            "status": "EXECUTED",
            "risk": risk,
            "approval_required": False,
            "message": "Action executed automatically.",
            "approval": item,
        }

    approval_id = f"APR-{len(data['requests']) + 1:03d}"

    item = {
        "id": approval_id,
        "action": request.action,
        "description": request.description,
        "worker": request.worker,
        "department": request.department,
        "permission": permission,
        "risk": risk,
        "status": "pending",
        "approval_required": True,
        "project_id": request.project_id,
        "created_at": now(),
    }

    data["requests"].insert(0, item)

    add_activity(
        data,
        "approval",
        "Approval requested",
        request.action,
        request.worker,
        request.department,
    )

    save_data(data)

    return {
        "status": "PENDING_APPROVAL",
        "risk": risk,
        "approval_required": True,
        "message": "Human approval is required before execution.",
        "approval": item,
    }


@router.get("/{approval_id}")
def inspect_approval(approval_id: str):
    data = load_data()

    item = next(
        (
            request for request in data["requests"]
            if request["id"] == approval_id
        ),
        None,
    )

    if item is None:
        raise HTTPException(
            status_code=404,
            detail=f"Approval not found: {approval_id}",
        )

    return {
        "approval": item,
        "risk_check": {
            "risk": item["risk"],
            "permission": item["permission"],
            "requires_human": item["approval_required"],
        },
    }


@router.post("/decision")
def decide_approval(request: ApprovalDecision):
    data = load_data()

    item = next(
        (
            approval for approval in data["requests"]
            if approval["id"] == request.approval_id
        ),
        None,
    )

    if item is None:
        raise HTTPException(
            status_code=404,
            detail=f"Approval not found: {request.approval_id}",
        )

    if item["status"] != "pending":
        raise HTTPException(
            status_code=400,
            detail="This approval has already been decided.",
        )

    decision = request.decision.lower()

    if decision == "approve":
        item["status"] = "approved"
        item["approved_at"] = now()

        add_activity(
            data,
            "success",
            "Human approval granted",
            f"{item['action']} approved. Execution is now unlocked.",
            item["worker"],
            item["department"],
        )

        save_data(data)

        return {
            "status": "APPROVED",
            "decision": "APPROVED",
            "message": "Human approval granted. Action is ready for execution.",
            "approval": item,
        }

    if decision == "reject":
        item["status"] = "rejected"
        item["rejected_at"] = now()

        add_activity(
            data,
            "warning",
            "Human approval rejected",
            f"{item['action']} was rejected and stopped.",
            item["worker"],
            item["department"],
        )

        save_data(data)

        return {
            "status": "STOPPED",
            "decision": "REJECTED",
            "message": "Human approval rejected. Action stopped.",
            "approval": item,
        }

    raise HTTPException(
        status_code=400,
        detail="Decision must be approve or reject.",
    )


@router.post("/{approval_id}/execute")
def execute_approval(approval_id: str):
    data = load_data()

    item = next(
        (
            approval for approval in data["requests"]
            if approval["id"] == approval_id
        ),
        None,
    )

    if item is None:
        raise HTTPException(
            status_code=404,
            detail=f"Approval not found: {approval_id}",
        )

    if item["status"] != "approved":
        raise HTTPException(
            status_code=403,
            detail="Action cannot execute until a human approves it.",
        )

    result = execute_action(item)

    add_activity(
        data,
        "success",
        "Approved action executed",
        item["action"],
        item["worker"],
        item["department"],
    )

    save_data(data)

    return result