from datetime import datetime, timezone
from pathlib import Path
import sqlite3

from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/evaluation", tags=["Evaluation"])

DB_PATH = Path(__file__).resolve().parent / "velora_evaluation.db"

METRICS = [
    "planning",
    "task_completion",
    "tool_selection",
    "research_quality",
    "retrieval",
    "verification",
    "recovery",
    "final_result",
    "cost",
    "latency",
]

def get_connection():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection

def initialize_evaluation():
    connection = get_connection()
    connection.execute(
        """
        CREATE TABLE IF NOT EXISTS evaluations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            mission_id TEXT NOT NULL,
            planning REAL NOT NULL,
            task_completion REAL NOT NULL,
            tool_selection REAL NOT NULL,
            research_quality REAL NOT NULL,
            retrieval REAL NOT NULL,
            verification REAL NOT NULL,
            recovery REAL NOT NULL,
            final_result REAL NOT NULL,
            cost REAL NOT NULL,
            latency REAL NOT NULL,
            overall_score REAL NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
        """
    )
    connection.commit()
    connection.close()

initialize_evaluation()

class EvaluationRequest(BaseModel):
    mission_id: str = Field(min_length=1)
    planning: float = Field(ge=0, le=100)
    task_completion: float = Field(ge=0, le=100)
    tool_selection: float = Field(ge=0, le=100)
    research_quality: float = Field(ge=0, le=100)
    retrieval: float = Field(ge=0, le=100)
    verification: float = Field(ge=0, le=100)
    recovery: float = Field(ge=0, le=100)
    final_result: float = Field(ge=0, le=100)
    cost: float = Field(ge=0, le=100)
    latency: float = Field(ge=0, le=100)

def calculate_score(request: EvaluationRequest):
    scores = [
        request.planning,
        request.task_completion,
        request.tool_selection,
        request.research_quality,
        request.retrieval,
        request.verification,
        request.recovery,
        request.final_result,
        request.cost,
        request.latency,
    ]
    return round(sum(scores) / len(scores), 2)

@router.post("/evaluate")
def evaluate_mission(request: EvaluationRequest):
    overall_score = calculate_score(request)
    status = "PASS" if overall_score >= 70 else "FAIL"
    created_at = datetime.now(timezone.utc).isoformat()

    connection = get_connection()
    cursor = connection.execute(
        """
        INSERT INTO evaluations (
            mission_id,
            planning,
            task_completion,
            tool_selection,
            research_quality,
            retrieval,
            verification,
            recovery,
            final_result,
            cost,
            latency,
            overall_score,
            status,
            created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            request.mission_id,
            request.planning,
            request.task_completion,
            request.tool_selection,
            request.research_quality,
            request.retrieval,
            request.verification,
            request.recovery,
            request.final_result,
            request.cost,
            request.latency,
            overall_score,
            status,
            created_at,
        ),
    )
    connection.commit()
    evaluation_id = cursor.lastrowid
    connection.close()

    return {
        "id": evaluation_id,
        "mission_id": request.mission_id,
        "scores": {
            "planning": request.planning,
            "task_completion": request.task_completion,
            "tool_selection": request.tool_selection,
            "research_quality": request.research_quality,
            "retrieval": request.retrieval,
            "verification": request.verification,
            "recovery": request.recovery,
            "final_result": request.final_result,
            "cost": request.cost,
            "latency": request.latency,
        },
        "overall_score": overall_score,
        "status": status,
        "created_at": created_at,
    }

@router.get("/mission/{mission_id}")
def get_mission_evaluation(mission_id: str):
    connection = get_connection()

    row = connection.execute(
        """
        SELECT *
        FROM evaluations
        WHERE mission_id = ?
        ORDER BY id DESC
        LIMIT 1
        """,
        (mission_id,),
    ).fetchone()

    connection.close()

    if row is None:
        return {
            "mission_id": mission_id,
            "status": "NOT_EVALUATED",
        }

    return {
        "mission_id": mission_id,
        "scores": {
            "planning": row["planning"],
            "task_completion": row["task_completion"],
            "tool_selection": row["tool_selection"],
            "research_quality": row["research_quality"],
            "retrieval": row["retrieval"],
            "verification": row["verification"],
            "recovery": row["recovery"],
            "final_result": row["final_result"],
            "cost": row["cost"],
            "latency": row["latency"],
        },
        "overall_score": row["overall_score"],
        "status": row["status"],
        "created_at": row["created_at"],
    }

@router.get("/state")
def get_evaluation_state():
    connection = get_connection()

    row = connection.execute(
        """
        SELECT
            COUNT(*) AS evaluations,
            COALESCE(AVG(overall_score), 0) AS average_score,
            COALESCE(SUM(CASE WHEN status = 'PASS' THEN 1 ELSE 0 END), 0) AS passed,
            COALESCE(SUM(CASE WHEN status = 'FAIL' THEN 1 ELSE 0 END), 0) AS failed
        FROM evaluations
        """
    ).fetchone()

    connection.close()

    return {
        "status": "ACTIVE",
        "metrics": {
            "evaluations": row["evaluations"],
            "average_score": round(row["average_score"], 2),
            "passed": row["passed"],
            "failed": row["failed"],
        },
        "tracked_metrics": METRICS,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }