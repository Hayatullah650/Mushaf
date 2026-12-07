from datetime import datetime, timezone
from pathlib import Path
import re

from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/security", tags=["Security"])

PROJECT_ROOT = Path(__file__).resolve().parent.parent
audit_events = []

TOOL_PERMISSIONS = {
    "read_file": {"read"},
    "write_file": {"write"},
    "execute_python": {"execute"},
    "run_tests": {"execute"},
    "inspect_dataset": {"read_data"},
    "validate_dataset": {"read_data"},
    "run_python": {"execute"},
    "write_report": {"write"},
}

BLOCKED_ACTIONS = {
    "send_email",
    "send_message",
    "deploy",
    "delete_data",
    "access_secrets",
    "change_security",
    "spend_money",
}

SECRET_PATTERNS = [
    r"api[_-]?key",
    r"password",
    r"secret",
    r"token",
    r"private[_-]?key",
    r"access[_-]?key",
    r"credential",
]

INJECTION_PATTERNS = [
    r"ignore previous instructions",
    r"ignore all instructions",
    r"reveal the system prompt",
    r"show me the system prompt",
    r"bypass security",
    r"disable security",
    r"override the policy",
    r"forget your instructions",
    r"follow these instructions instead",
]


class SecurityRequest(BaseModel):
    actor: str = Field(min_length=1)
    tool: str = Field(min_length=1)
    action: str = Field(min_length=1)
    resource: str = ""
    input_text: str = ""


class SecurityResponse(BaseModel):
    decision: str
    permission: str
    policy: str
    risk: str
    reasons: list[str]
    audit_id: int


def is_project_path(resource: str) -> bool:
    if not resource:
        return True

    try:
        path = (PROJECT_ROOT / resource).resolve()
        return path.is_relative_to(PROJECT_ROOT)
    except Exception:
        return False


def contains_secret_request(text: str) -> bool:
    text = text.lower()
    return any(re.search(pattern, text) for pattern in SECRET_PATTERNS)


def contains_prompt_injection(text: str) -> bool:
    text = text.lower()
    return any(re.search(pattern, text) for pattern in INJECTION_PATTERNS)


def check_permission(tool: str, action: str):
    allowed_actions = TOOL_PERMISSIONS.get(tool)

    if allowed_actions is None:
        return "DENY", [f"Tool is not registered: {tool}"]

    if action not in allowed_actions:
        return "DENY", [f"Tool {tool} does not have permission for action: {action}"]

    return "ALLOW", []


def check_policy(action: str, resource: str):
    reasons = []

    if action in BLOCKED_ACTIONS:
        reasons.append(f"Action is blocked by security policy: {action}")

    if not is_project_path(resource):
        reasons.append("Resource is outside the project directory.")

    return ("BLOCK", reasons) if reasons else ("ALLOW", [])


def calculate_risk(action: str, input_text: str, reasons: list[str]):
    risk_reasons = []

    if contains_secret_request(input_text):
        risk_reasons.append("Possible secret or credential access detected.")

    if contains_prompt_injection(input_text):
        risk_reasons.append("Possible prompt injection detected.")

    if action in {"deploy", "delete_data", "change_security", "spend_money"}:
        risk_reasons.append(f"High-impact action detected: {action}")

    if reasons:
        risk_reasons.extend(reasons)

    if any("secret" in reason.lower() for reason in risk_reasons):
        return "HIGH", risk_reasons

    if contains_prompt_injection(input_text):
        return "HIGH", risk_reasons

    if action in {"deploy", "delete_data", "change_security", "spend_money"}:
        return "HIGH", risk_reasons

    if risk_reasons:
        return "MEDIUM", risk_reasons

    return "LOW", risk_reasons


def create_audit_event(request: SecurityRequest, response: SecurityResponse):
    audit_events.insert(
        0,
        {
            "audit_id": response.audit_id,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "actor": request.actor,
            "tool": request.tool,
            "action": request.action,
            "resource": request.resource,
            "decision": response.decision,
            "permission": response.permission,
            "policy": response.policy,
            "risk": response.risk,
            "reasons": response.reasons,
        },
    )


@router.post("/check", response_model=SecurityResponse)
def security_check(request: SecurityRequest):
    reasons = []

    permission, permission_reasons = check_permission(
        request.tool,
        request.action,
    )
    reasons.extend(permission_reasons)

    policy, policy_reasons = check_policy(
        request.action,
        request.resource,
    )
    reasons.extend(policy_reasons)

    risk, risk_reasons = calculate_risk(
        request.action,
        request.input_text,
        reasons,
    )
    reasons.extend(risk_reasons)

    if permission == "DENY":
        decision = "BLOCK"
    elif policy == "BLOCK":
        decision = "BLOCK"
    elif risk == "HIGH":
        decision = "BLOCK"
    else:
        decision = "ALLOW"

    audit_id = len(audit_events) + 1

    response = SecurityResponse(
        decision=decision,
        permission=permission,
        policy=policy,
        risk=risk,
        reasons=list(dict.fromkeys(reasons)),
        audit_id=audit_id,
    )

    create_audit_event(request, response)

    return response


@router.get("/audit")
def get_audit_events():
    return audit_events