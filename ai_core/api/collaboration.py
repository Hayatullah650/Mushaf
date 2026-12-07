from __future__ import annotations
from api.company_memory import remember_collaboration

import importlib
import json
import os
import re
import threading
import uuid
from copy import deepcopy
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, BackgroundTasks, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(
    prefix="/collaboration",
    tags=["Cross-Department Collaboration"],
)

DEPARTMENTS = [
    ("strategy", "Strategy"),
    ("research", "Research"),
    ("product", "Product"),
    ("engineering", "Engineering"),
    ("data-ai", "Data & AI"),
    ("quality", "Quality"),
    ("security", "Security"),
    ("devops", "DevOps"),
    ("marketing", "Marketing"),
    ("operations", "Operations"),
]

DEPARTMENT_WORK = {
    "strategy": "Define business direction, target customers, value proposition, risks, and success metrics.",
    "research": "Identify customer problems, market assumptions, competitors, opportunities, and evidence needed.",
    "product": "Define MVP requirements, features, user outcomes, priorities, and acceptance criteria.",
    "engineering": "Define architecture, components, APIs, data flow, implementation order, and technical risks.",
    "data-ai": "Define data requirements, useful AI capabilities, model inputs, outputs, metrics, and guardrails.",
    "quality": "Define test areas, validation checks, quality gates, failure cases, and release criteria.",
    "security": "Define security controls, permissions, data boundaries, secrets handling, and abuse cases.",
    "devops": "Define environments, build flow, deployment, monitoring, health checks, and rollback needs.",
    "marketing": "Define positioning, messaging, launch channels, acquisition work, and marketing metrics.",
    "operations": "Define workflows, ownership, support, recurring processes, and operational KPIs.",
}

DATA_DIR = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "data",
)

STATE_FILE = os.path.join(
    DATA_DIR,
    "collaborations.json",
)

LOCK = threading.Lock()


class CollaborationStart(BaseModel):
    goal: str = Field(min_length=3, max_length=1000)
    mission_id: str | None = None
    project_id: str | None = None


def now():
    return datetime.now(timezone.utc).isoformat()


def normalize_goal(goal: str):
    return " ".join(goal.lower().strip().split())


def load_state():
    os.makedirs(DATA_DIR, exist_ok=True)

    if not os.path.exists(STATE_FILE):
        return {}

    try:
        with open(STATE_FILE, "r", encoding="utf-8") as file:
            data = json.load(file)

        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


COLLABORATIONS = load_state()


def save_state():
    os.makedirs(DATA_DIR, exist_ok=True)

    temp_file = f"{STATE_FILE}.tmp"

    with open(
        temp_file,
        "w",
        encoding="utf-8",
    ) as file:
        json.dump(
            COLLABORATIONS,
            file,
            ensure_ascii=False,
            indent=2,
        )

    os.replace(
        temp_file,
        STATE_FILE,
    )


def update(run_id: str, **changes):
    with LOCK:
        state = COLLABORATIONS[run_id]
        state.update(changes)
        state["updated_at"] = now()
        save_state()


def timeline(run_id: str, event: str):
    with LOCK:
        state = COLLABORATIONS[run_id]

        state["timeline"].append(
            {
                "timestamp": now(),
                "event": event,
            }
        )

        state["updated_at"] = now()

        save_state()


def extract_json(text: str):
    text = text.strip()

    text = re.sub(
        r"^```json\s*",
        "",
        text,
        flags=re.IGNORECASE,
    )

    text = re.sub(
        r"^```\s*",
        "",
        text,
    )

    text = re.sub(
        r"\s*```$",
        "",
        text,
    )

    try:
        value = json.loads(text)

        if isinstance(value, dict):
            return value
    except Exception:
        pass

    match = re.search(
        r"\{.*\}",
        text,
        re.DOTALL,
    )

    if not match:
        return None

    try:
        value = json.loads(match.group(0))

        if isinstance(value, dict):
            return value
    except Exception:
        return None

    return None


def get_llm():
    try:
        module = importlib.import_module("api.models")
        return getattr(module, "llm", None)
    except Exception:
        return None


def fallback_output(
    department_id: str,
    state: dict[str, Any],
):
    name = dict(DEPARTMENTS)[department_id]

    previous = (
        state["results"][-1]["summary"]
        if state["results"]
        else "No previous handoff."
    )

    return {
        "summary": (
            f"{name} completed work for the goal: "
            f"{state['goal']}."
        ),
        "tasks": [
            f"Complete {name.lower()} work for the company goal",
            "Review the previous department handoff",
            "Prepare the next department handoff",
        ],
        "documents": [
            {
                "title": f"{name} Handoff",
                "content": (
                    f"Goal: {state['goal']}\n"
                    f"Previous handoff: {previous}\n"
                    f"Department responsibility: "
                    f"{DEPARTMENT_WORK[department_id]}"
                ),
            }
        ],
        "decisions": [
            {
                "decision": (
                    f"Pass the {name} output to the next department."
                ),
                "reason": (
                    "Mushaf uses shared state for cross-department execution."
                ),
            }
        ],
        "handoff": (
            f"{name} completed its work and passed the result forward."
        ),
    }


def run_llm(
    department_id: str,
    state: dict[str, Any],
):
    llm = get_llm()

    if llm is None:
        return fallback_output(
            department_id,
            state,
        )

    name = dict(DEPARTMENTS)[department_id]

    previous = (
        state["results"][-1]
        if state["results"]
        else None
    )

    prompt = f"""
You are the {name} department in Mushaf.

COMPANY GOAL:
{state["goal"]}

YOUR RESPONSIBILITY:
{DEPARTMENT_WORK[department_id]}

PREVIOUS DEPARTMENT HANDOFF:
{json.dumps(previous, ensure_ascii=False)}

SHARED PROJECT STATE:
{json.dumps(state["project_state"], ensure_ascii=False)}

Produce practical work that the next department can use.

Return ONLY JSON:

{{
  "summary": "short useful summary",
  "tasks": ["task 1", "task 2", "task 3"],
  "documents": [
    {{
      "title": "document title",
      "content": "useful document content"
    }}
  ],
  "decisions": [
    {{
      "decision": "decision",
      "reason": "reason"
    }}
  ],
  "handoff": "clear handoff for the next department"
}}
"""

    try:
        from langchain_core.messages import (
            HumanMessage,
            SystemMessage,
        )

        response = llm.invoke(
            [
                SystemMessage(
                    content=(
                        "You are a reliable Mushaf department worker. "
                        "Return valid JSON only."
                    )
                ),
                HumanMessage(
                    content=prompt
                ),
            ]
        )

        text = (
            getattr(response, "content", None)
            or getattr(response, "text", None)
            or str(response)
        )

        parsed = extract_json(text)

        if parsed:
            return {
                "summary": str(
                    parsed.get("summary", "")
                ).strip(),
                "tasks": parsed.get(
                    "tasks",
                    [],
                )[:4],
                "documents": parsed.get(
                    "documents",
                    [],
                )[:4],
                "decisions": parsed.get(
                    "decisions",
                    [],
                )[:4],
                "handoff": str(
                    parsed.get(
                        "handoff",
                        "",
                    )
                ).strip(),
            }
    except Exception:
        pass

    return fallback_output(
        department_id,
        state,
    )


def create_run(
    payload: CollaborationStart,
):
    goal = payload.goal.strip()
    normalized = normalize_goal(goal)

    with LOCK:
        for state in COLLABORATIONS.values():
            if (
                normalize_goal(state["goal"]) == normalized
                and state["status"]
                in {"queued", "running"}
            ):
                return deepcopy(state), False

        run_id = f"collab_{uuid.uuid4().hex[:12]}"

        tasks = []

        for index, (
            department_id,
            department_name,
        ) in enumerate(
            DEPARTMENTS,
            start=1,
        ):
            tasks.append(
                {
                    "task_id": (
                        f"ctask_{uuid.uuid4().hex[:10]}"
                    ),
                    "sequence": index,
                    "department_id": department_id,
                    "department": department_name,
                    "status": "pending",
                    "result_id": None,
                }
            )

        state = {
            "run_id": run_id,
            "status": "queued",
            "goal": goal,
            "goal_key": normalized,
            "mission_id": payload.mission_id,
            "project_id": payload.project_id,
            "current_department": None,
            "progress": 0,
            "completed_departments": [],
            "tasks": tasks,
            "results": [],
            "documents": [],
            "decisions": [],
            "builder_handoff": None,
            "project_state": {
                "goal": goal,
                "phase": "cross_department_collaboration",
                "current_owner": None,
                "next_department": "Strategy",
                "completed_work": [],
                "shared_context": {},
            },
            "timeline": [
                {
                    "timestamp": now(),
                    "event": "Collaboration created",
                }
            ],
            "created_at": now(),
            "updated_at": now(),
            "error": None,
        }

        COLLABORATIONS[run_id] = state
        save_state()

        return deepcopy(state), True


def run_pipeline(run_id: str):
    try:
        update(
            run_id,
            status="running",
        )

        timeline(
            run_id,
            "Cross-department collaboration started",
        )

        for index, (
            department_id,
            department_name,
        ) in enumerate(
            DEPARTMENTS,
        ):
            with LOCK:
                state = deepcopy(
                    COLLABORATIONS[run_id]
                )

            update(
                run_id,
                current_department=department_id,
            )

            with LOCK:
                state = COLLABORATIONS[run_id]

                state["tasks"][index]["status"] = "running"

                state["project_state"][
                    "current_owner"
                ] = department_name

                state["project_state"][
                    "next_department"
                ] = department_name

                state["updated_at"] = now()

                save_state()

            timeline(
                run_id,
                f"{department_name} started work",
            )

            output = run_llm(
                department_id,
                state,
            )

            result_id = (
                f"result_{uuid.uuid4().hex[:10]}"
            )

            result = {
                "result_id": result_id,
                "department_id": department_id,
                "department": department_name,
                "summary": output["summary"],
                "tasks": output.get(
                    "tasks",
                    [],
                ),
                "handoff": output.get(
                    "handoff",
                    "",
                ),
                "created_at": now(),
            }

            documents = []

            for document in output.get(
                "documents",
                [],
            ):
                if not isinstance(
                    document,
                    dict,
                ):
                    continue

                documents.append(
                    {
                        "document_id": (
                            f"doc_{uuid.uuid4().hex[:10]}"
                        ),
                        "department_id": department_id,
                        "department": department_name,
                        "title": str(
                            document.get(
                                "title",
                                f"{department_name} Handoff",
                            )
                        ),
                        "content": str(
                            document.get(
                                "content",
                                "",
                            )
                        ),
                        "created_at": now(),
                    }
                )

            decisions = []

            for decision in output.get(
                "decisions",
                [],
            ):
                if not isinstance(
                    decision,
                    dict,
                ):
                    continue

                decisions.append(
                    {
                        "decision_id": (
                            f"decision_{uuid.uuid4().hex[:10]}"
                        ),
                        "department_id": department_id,
                        "department": department_name,
                        "decision": str(
                            decision.get(
                                "decision",
                                "",
                            )
                        ),
                        "reason": str(
                            decision.get(
                                "reason",
                                "",
                            )
                        ),
                        "created_at": now(),
                    }
                )

            with LOCK:
                state = COLLABORATIONS[run_id]

                state["results"].append(
                    result
                )

                state["documents"].extend(
                    documents
                )

                state["decisions"].extend(
                    decisions
                )

                state["completed_departments"].append(
                    department_id
                )

                state["tasks"][index][
                    "status"
                ] = "completed"

                state["tasks"][index][
                    "result_id"
                ] = result_id

                state["project_state"][
                    "completed_work"
                ].append(
                    {
                        "department": department_name,
                        "summary": result["summary"],
                        "result_id": result_id,
                    }
                )

                state["project_state"][
                    "shared_context"
                ][department_id] = {
                    "summary": result["summary"],
                    "handoff": result["handoff"],
                }

                next_department = (
                    DEPARTMENTS[index + 1][1]
                    if index + 1 < len(DEPARTMENTS)
                    else None
                )

                state["project_state"][
                    "next_department"
                ] = next_department

                state["progress"] = round(
                    (
                        (index + 1)
                        / len(DEPARTMENTS)
                    )
                    * 100
                )

                state["updated_at"] = now()

                save_state()

            timeline(
                run_id,
                (
                    f"{department_name} completed. "
                    f"Next: {next_department or 'Mushaf final state'}"
                ),
            )

        with LOCK:
            state = COLLABORATIONS[run_id]

            state["status"] = "completed"
            state["current_department"] = None

            state["project_state"][
                "phase"
            ] = "cross_department_complete"

            state["project_state"][
                "current_owner"
            ] = None

            state["project_state"][
                "next_department"
            ] = None

            engineering = next(
                (
                    item
                    for item in state["results"]
                    if item["department_id"]
                    == "engineering"
                ),
                None,
            )

            product = next(
                (
                    item
                    for item in state["results"]
                    if item["department_id"]
                    == "product"
                ),
                None,
            )

            state["builder_handoff"] = {
                "status": "ready",
                "mission_id": state["mission_id"],
                "project_id": state["project_id"],
                "goal": state["goal"],
                "engineering_result": engineering,
                "product_result": product,
                "shared_project_state": deepcopy(
                    state["project_state"]
                ),
                "created_at": now(),
            }
            remember_collaboration(
    deepcopy(state)
)

            state["updated_at"] = now()

            save_state()

        timeline(
            run_id,
            "All 10 departments completed",
        )

        timeline(
            run_id,
            "Engineering handoff is ready for Software Builder",
        )

    except Exception as exc:
        update(
            run_id,
            status="failed",
            error=str(exc),
        )

        timeline(
            run_id,
            "Cross-department collaboration failed",
        )


@router.post("/start")
def start_collaboration(
    payload: CollaborationStart,
    background_tasks: BackgroundTasks,
):
    state, created = create_run(
        payload
    )

    if created:
        background_tasks.add_task(
            run_pipeline,
            state["run_id"],
        )

    return state


@router.get("")
def list_collaborations():
    with LOCK:
        values = list(
            COLLABORATIONS.values()
        )

        values.sort(
            key=lambda item: item["created_at"],
            reverse=True,
        )

        return deepcopy(values)


@router.get("/{run_id}")
def get_collaboration(
    run_id: str,
):
    with LOCK:
        state = COLLABORATIONS.get(
            run_id
        )

        if state is None:
            raise HTTPException(
                status_code=404,
                detail="Collaboration run not found",
            )

        return deepcopy(state)
