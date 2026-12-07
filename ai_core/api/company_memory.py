from __future__ import annotations

import json
import os
import re
import sqlite3
import threading
import uuid
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(
    prefix="/company-memory",
    tags=["Company Memory"],
)

BASE_DIR = os.path.dirname(
    os.path.dirname(os.path.abspath(__file__))
)

DATA_DIR = os.path.join(
    BASE_DIR,
    "data",
)

DB_PATH = os.path.join(
    DATA_DIR,
    "company_memory.db",
)

LOCK = threading.Lock()

CATEGORIES = {
    "project",
    "decision",
    "research",
    "document",
    "customer",
    "technical",
    "execution",
}


def now():
    return datetime.now(timezone.utc).isoformat()


def get_connection():
    os.makedirs(DATA_DIR, exist_ok=True)

    connection = sqlite3.connect(
        DB_PATH,
        check_same_thread=False,
    )

    connection.row_factory = sqlite3.Row

    return connection


def init_db():
    with get_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS memories (
                memory_id TEXT PRIMARY KEY,
                category TEXT NOT NULL,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                source_type TEXT,
                source_id TEXT,
                tags TEXT NOT NULL DEFAULT '[]',
                metadata TEXT NOT NULL DEFAULT '{}',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                UNIQUE(category, source_type, source_id, title)
            )
            """
        )

        connection.execute(
            """
            CREATE INDEX IF NOT EXISTS idx_memories_category
            ON memories(category)
            """
        )

        connection.commit()


init_db()


class MemoryCreate(BaseModel):
    category: str
    title: str = Field(min_length=1, max_length=500)
    content: str = Field(min_length=1)
    source_type: str | None = None
    source_id: str | None = None
    tags: list[str] = []
    metadata: dict[str, Any] = {}


class MissionMemory(BaseModel):
    mission_id: str
    goal: str
    objective: str | None = None
    status: str | None = None
    progress: int | float | None = None
    tasks: list[Any] = []
    results: list[Any] = []
    timeline: list[Any] = []
    project_id: str | None = None


def validate_category(category: str):
    category = category.strip().lower()

    if category not in CATEGORIES:
        raise ValueError(
            f"Unsupported memory category: {category}"
        )

    return category


def save_memory(payload: MemoryCreate):
    category = validate_category(
        payload.category
    )

    created_at = now()
    updated_at = created_at

    memory_id = (
        f"memory_{uuid.uuid4().hex[:12]}"
    )

    with LOCK:
        with get_connection() as connection:
            existing = connection.execute(
                """
                SELECT memory_id
                FROM memories
                WHERE category = ?
                AND source_type IS ?
                AND source_id IS ?
                AND title = ?
                """,
                (
                    category,
                    payload.source_type,
                    payload.source_id,
                    payload.title.strip(),
                ),
            ).fetchone()

            if existing:
                memory_id = existing["memory_id"]

                connection.execute(
                    """
                    UPDATE memories
                    SET
                        content = ?,
                        tags = ?,
                        metadata = ?,
                        updated_at = ?
                    WHERE memory_id = ?
                    """,
                    (
                        payload.content.strip(),
                        json.dumps(
                            payload.tags,
                            ensure_ascii=False,
                        ),
                        json.dumps(
                            payload.metadata,
                            ensure_ascii=False,
                        ),
                        updated_at,
                        memory_id,
                    ),
                )
            else:
                connection.execute(
                    """
                    INSERT INTO memories (
                        memory_id,
                        category,
                        title,
                        content,
                        source_type,
                        source_id,
                        tags,
                        metadata,
                        created_at,
                        updated_at
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        memory_id,
                        category,
                        payload.title.strip(),
                        payload.content.strip(),
                        payload.source_type,
                        payload.source_id,
                        json.dumps(
                            payload.tags,
                            ensure_ascii=False,
                        ),
                        json.dumps(
                            payload.metadata,
                            ensure_ascii=False,
                        ),
                        created_at,
                        updated_at,
                    ),
                )

            connection.commit()

            row = connection.execute(
                """
                SELECT *
                FROM memories
                WHERE memory_id = ?
                """,
                (memory_id,),
            ).fetchone()

    return serialize_row(row)


def serialize_row(row):
    if not row:
        return None

    return {
        "memory_id": row["memory_id"],
        "category": row["category"],
        "title": row["title"],
        "content": row["content"],
        "source_type": row["source_type"],
        "source_id": row["source_id"],
        "tags": json.loads(row["tags"] or "[]"),
        "metadata": json.loads(
            row["metadata"] or "{}"
        ),
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


def search_memories(
    query: str,
    category: str | None = None,
    limit: int = 10,
):
    words = [
        word
        for word in re.findall(
            r"[a-zA-Z0-9_-]+",
            query.lower(),
        )
        if len(word) > 1
    ]

    if not words:
        return []

    params = []
    clauses = []

    for word in words:
        clauses.append(
            """
            (
                LOWER(title) LIKE ?
                OR LOWER(content) LIKE ?
                OR LOWER(tags) LIKE ?
            )
            """
        )

        token = f"%{word}%"

        params.extend(
            [
                token,
                token,
                token,
            ]
        )

    sql = """
        SELECT *
        FROM memories
        WHERE
    """

    sql += " AND ".join(clauses)

    if category:
        category = validate_category(
            category
        )

        sql += """
            AND category = ?
        """

        params.append(category)

    sql += """
        ORDER BY updated_at DESC
        LIMIT ?
    """

    params.append(
        max(
            1,
            min(limit, 50),
        )
    )

    with get_connection() as connection:
        rows = connection.execute(
            sql,
            params,
        ).fetchall()

    return [
        serialize_row(row)
        for row in rows
    ]


def remember(
    category: str,
    title: str,
    content: str,
    source_type: str | None = None,
    source_id: str | None = None,
    tags: list[str] | None = None,
    metadata: dict[str, Any] | None = None,
):
    return save_memory(
        MemoryCreate(
            category=category,
            title=title,
            content=content,
            source_type=source_type,
            source_id=source_id,
            tags=tags or [],
            metadata=metadata or {},
        )
    )


def remember_collaboration(
    run: dict[str, Any],
):
    run_id = run.get(
        "run_id",
        f"run_{uuid.uuid4().hex[:8]}",
    )

    project_id = run.get(
        "project_id"
    )

    remember(
        category="project",
        title=run.get(
            "goal",
            "Mushaf Project",
        ),
        content=json.dumps(
            {
                "goal": run.get("goal"),
                "mission_id": run.get(
                    "mission_id"
                ),
                "project_id": project_id,
                "project_state": run.get(
                    "project_state",
                    {},
                ),
            },
            ensure_ascii=False,
            indent=2,
        ),
        source_type="collaboration",
        source_id=run_id,
        tags=["mushaf", "project"],
    )

    for result in run.get(
        "results",
        [],
    ):
        department = result.get(
            "department",
            "Department",
        )

        remember(
            category="execution",
            title=f"{department} execution",
            content=json.dumps(
                result,
                ensure_ascii=False,
                indent=2,
            ),
            source_type="collaboration",
            source_id=result.get(
                "result_id",
                run_id,
            ),
            tags=[
                "mushaf",
                "department",
                department.lower(),
            ],
            metadata={
                "run_id": run_id,
                "project_id": project_id,
                "department_id": result.get(
                    "department_id"
                ),
            },
        )

    for document in run.get(
        "documents",
        [],
    ):
        remember(
            category="document",
            title=document.get(
                "title",
                "Mushaf Document",
            ),
            content=document.get(
                "content",
                "",
            ),
            source_type="collaboration",
            source_id=document.get(
                "document_id",
                run_id,
            ),
            tags=[
                "mushaf",
                "document",
            ],
            metadata={
                "run_id": run_id,
                "project_id": project_id,
                "department": document.get(
                    "department"
                ),
            },
        )

    for decision in run.get(
        "decisions",
        [],
    ):
        remember(
            category="decision",
            title=f"{decision.get('department', 'Mushaf')} decision",
            content=json.dumps(
                {
                    "decision": decision.get(
                        "decision"
                    ),
                    "reason": decision.get(
                        "reason"
                    ),
                },
                ensure_ascii=False,
                indent=2,
            ),
            source_type="collaboration",
            source_id=decision.get(
                "decision_id",
                run_id,
            ),
            tags=[
                "mushaf",
                "decision",
            ],
            metadata={
                "run_id": run_id,
                "project_id": project_id,
                "department": decision.get(
                    "department"
                ),
            },
        )

    remember(
        category="execution",
        title="Cross-department collaboration",
        content=json.dumps(
            {
                "run_id": run_id,
                "goal": run.get("goal"),
                "status": run.get(
                    "status"
                ),
                "progress": run.get(
                    "progress"
                ),
                "completed_departments": run.get(
                    "completed_departments",
                    [],
                ),
                "timeline": run.get(
                    "timeline",
                    [],
                ),
                "builder_handoff": run.get(
                    "builder_handoff"
                ),
            },
            ensure_ascii=False,
            indent=2,
        ),
        source_type="collaboration",
        source_id=run_id,
        tags=[
            "mushaf",
            "execution",
            "collaboration",
        ],
    )


@router.get("/stats")
def memory_stats():
    with get_connection() as connection:
        total = connection.execute(
            """
            SELECT COUNT(*) AS count
            FROM memories
            """
        ).fetchone()["count"]

        rows = connection.execute(
            """
            SELECT category, COUNT(*) AS count
            FROM memories
            GROUP BY category
            """
        ).fetchall()

    counts = {
        category: 0
        for category in sorted(
            CATEGORIES
        )
    }

    for row in rows:
        counts[row["category"]] = row["count"]

    return {
        "total": total,
        "categories": counts,
    }


@router.get("")
def list_memory(
    category: str | None = None,
    limit: int = 50,
):
    if category:
        category = validate_category(
            category
        )

    with get_connection() as connection:
        if category:
            rows = connection.execute(
                """
                SELECT *
                FROM memories
                WHERE category = ?
                ORDER BY updated_at DESC
                LIMIT ?
                """,
                (
                    category,
                    max(
                        1,
                        min(limit, 100),
                    ),
                ),
            ).fetchall()
        else:
            rows = connection.execute(
                """
                SELECT *
                FROM memories
                ORDER BY updated_at DESC
                LIMIT ?
                """,
                (
                    max(
                        1,
                        min(limit, 100),
                    ),
                ),
            ).fetchall()

    return [
        serialize_row(row)
        for row in rows
    ]


@router.get("/search")
def search_memory(
    q: str,
    category: str | None = None,
    limit: int = 10,
):
    return {
        "query": q,
        "results": search_memories(
            query=q,
            category=category,
            limit=limit,
        ),
    }


@router.post("")
def create_memory(
    payload: MemoryCreate,
):
    return save_memory(
        payload
    )


@router.post("/sync/collaboration")
def sync_collaboration(
    run: dict[str, Any],
):
    remember_collaboration(run)

    return {
        "status": "synced",
        "run_id": run.get(
            "run_id"
        ),
    }


@router.post("/sync/mission")
def sync_mission(
    mission: MissionMemory,
):
    content = json.dumps(
        {
            "mission_id": mission.mission_id,
            "goal": mission.goal,
            "objective": mission.objective,
            "status": mission.status,
            "progress": mission.progress,
            "project_id": mission.project_id,
            "tasks": mission.tasks,
            "results": mission.results,
            "timeline": mission.timeline,
        },
        ensure_ascii=False,
        indent=2,
    )

    memory = remember(
        category="execution",
        title=mission.goal,
        content=content,
        source_type="mission",
        source_id=mission.mission_id,
        tags=[
            "mushaf",
            "mission",
            "execution",
        ],
        metadata={
            "project_id": mission.project_id,
            "status": mission.status,
        },
    )

    return {
        "status": "synced",
        "memory": memory,
    }
