from datetime import datetime, timezone
from pathlib import Path
import sqlite3

from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/observability", tags=["Observability"])

DB_PATH = Path(__file__).resolve().parent / "velora_observability.db"

EVENT_TYPES = {
    "mission",
    "plan",
    "worker",
    "tool",
    "result",
    "verification",
    "recovery",
    "approval",
    "final_result",
}

def get_connection():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection

def initialize_observability():
    connection = get_connection()
    connection.execute(
        """
        CREATE TABLE IF NOT EXISTS observability_events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            mission_id TEXT NOT NULL,
            event_type TEXT NOT NULL,
            component TEXT NOT NULL,
            worker TEXT,
            tool TEXT,
            status TEXT NOT NULL,
            latency_ms REAL NOT NULL DEFAULT 0,
            tokens INTEGER NOT NULL DEFAULT 0,
            cost REAL NOT NULL DEFAULT 0,
            retry_count INTEGER NOT NULL DEFAULT 0,
            error TEXT,
            approval TEXT,
            timestamp TEXT NOT NULL
        )
        """
    )
    connection.commit()
    connection.close()

initialize_observability()

class ObservabilityEvent(BaseModel):
    mission_id: str = Field(min_length=1)
    event_type: str = Field(min_length=1)
    component: str = Field(min_length=1)
    worker: str | None = None
    tool: str | None = None
    status: str = Field(min_length=1)
    latency_ms: float = Field(default=0, ge=0)
    tokens: int = Field(default=0, ge=0)
    cost: float = Field(default=0, ge=0)
    retry_count: int = Field(default=0, ge=0)
    error: str | None = None
    approval: str | None = None

@router.post("/event")
def record_event(event: ObservabilityEvent):
    if event.event_type not in EVENT_TYPES:
        return {
            "status": "ERROR",
            "message": f"Unsupported event type: {event.event_type}",
        }

    timestamp = datetime.now(timezone.utc).isoformat()

    connection = get_connection()
    cursor = connection.execute(
        """
        INSERT INTO observability_events
        (
            mission_id,
            event_type,
            component,
            worker,
            tool,
            status,
            latency_ms,
            tokens,
            cost,
            retry_count,
            error,
            approval,
            timestamp
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            event.mission_id,
            event.event_type,
            event.component,
            event.worker,
            event.tool,
            event.status,
            event.latency_ms,
            event.tokens,
            event.cost,
            event.retry_count,
            event.error,
            event.approval,
            timestamp,
        ),
    )
    connection.commit()
    event_id = cursor.lastrowid
    connection.close()

    return {
        "id": event_id,
        **event.model_dump(),
        "timestamp": timestamp,
        "status": "RECORDED",
    }

@router.get("/mission/{mission_id}")
def get_mission_trace(mission_id: str):
    connection = get_connection()

    rows = connection.execute(
        """
        SELECT
            id,
            mission_id,
            event_type,
            component,
            worker,
            tool,
            status,
            latency_ms,
            tokens,
            cost,
            retry_count,
            error,
            approval,
            timestamp
        FROM observability_events
        WHERE mission_id = ?
        ORDER BY id ASC
        """,
        (mission_id,),
    ).fetchall()

    connection.close()

    events = [dict(row) for row in rows]

    total_latency = sum(event["latency_ms"] for event in events)
    total_tokens = sum(event["tokens"] for event in events)
    total_cost = sum(event["cost"] for event in events)
    total_retries = sum(event["retry_count"] for event in events)
    errors = [
        event
        for event in events
        if event["status"].upper() == "FAILED" or event["error"]
    ]
    approvals = [
        event
        for event in events
        if event["event_type"] == "approval"
    ]

    return {
        "mission_id": mission_id,
        "events": events,
        "metrics": {
            "events": len(events),
            "latency_ms": round(total_latency, 2),
            "tokens": total_tokens,
            "cost": round(total_cost, 6),
            "retries": total_retries,
            "errors": len(errors),
            "approvals": len(approvals),
        },
        "status": "HEALTHY" if not errors else "DEGRADED",
    }

@router.get("/state")
def get_observability_state():
    connection = get_connection()

    summary = connection.execute(
        """
        SELECT
            COUNT(*) AS events,
            COUNT(DISTINCT mission_id) AS missions,
            COALESCE(SUM(latency_ms), 0) AS latency_ms,
            COALESCE(SUM(tokens), 0) AS tokens,
            COALESCE(SUM(cost), 0) AS cost,
            COALESCE(SUM(retry_count), 0) AS retries
        FROM observability_events
        """
    ).fetchone()

    errors = connection.execute(
        """
        SELECT COUNT(*) AS count
        FROM observability_events
        WHERE status = 'FAILED' OR error IS NOT NULL
        """
    ).fetchone()["count"]

    approvals = connection.execute(
        """
        SELECT COUNT(*) AS count
        FROM observability_events
        WHERE event_type = 'approval'
        """
    ).fetchone()["count"]

    connection.close()

    return {
        "status": "HEALTHY" if errors == 0 else "DEGRADED",
        "metrics": {
            "events": summary["events"],
            "missions": summary["missions"],
            "latency_ms": round(summary["latency_ms"], 2),
            "tokens": summary["tokens"],
            "cost": round(summary["cost"], 6),
            "retries": summary["retries"],
            "errors": errors,
            "approvals": approvals,
        },
        "tracked_events": list(EVENT_TYPES),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }