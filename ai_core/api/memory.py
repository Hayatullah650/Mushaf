from datetime import datetime, timezone
from pathlib import Path
import sqlite3

from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/memory", tags=["Memory"])

DB_PATH = Path(__file__).resolve().parent / "velora_memory.db"

MEMORY_TYPES = {
    "mission",
    "decision",
    "result",
    "failure",
    "knowledge",
}

def get_connection():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection

def initialize_memory():
    connection = get_connection()
    connection.execute(
        """
        CREATE TABLE IF NOT EXISTS memories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            memory_type TEXT NOT NULL,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            source TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
        """
    )
    connection.commit()
    connection.close()

initialize_memory()

class MemoryRequest(BaseModel):
    memory_type: str = Field(min_length=1)
    title: str = Field(min_length=1)
    content: str = Field(min_length=1)
    source: str = Field(min_length=1)

@router.post("/store")
def store_memory(request: MemoryRequest):
    if request.memory_type not in MEMORY_TYPES:
        return {
            "status": "ERROR",
            "message": f"Unsupported memory type: {request.memory_type}",
        }

    created_at = datetime.now(timezone.utc).isoformat()

    connection = get_connection()
    cursor = connection.execute(
        """
        INSERT INTO memories
        (memory_type, title, content, source, created_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (
            request.memory_type,
            request.title,
            request.content,
            request.source,
            created_at,
        ),
    )
    connection.commit()
    memory_id = cursor.lastrowid
    connection.close()

    return {
        "id": memory_id,
        "memory_type": request.memory_type,
        "title": request.title,
        "content": request.content,
        "source": request.source,
        "created_at": created_at,
        "status": "STORED",
    }

@router.get("/search")
def search_memory(query: str = "", memory_type: str = ""):
    connection = get_connection()

    sql = """
        SELECT id, memory_type, title, content, source, created_at
        FROM memories
        WHERE 1 = 1
    """
    parameters = []

    if memory_type:
        sql += " AND memory_type = ?"
        parameters.append(memory_type)

    if query:
        sql += """
            AND (
                title LIKE ?
                OR content LIKE ?
                OR source LIKE ?
            )
        """
        search_value = f"%{query}%"
        parameters.extend(
            [search_value, search_value, search_value]
        )

    sql += " ORDER BY id DESC"

    rows = connection.execute(sql, parameters).fetchall()
    connection.close()

    return {
        "memories": [dict(row) for row in rows],
        "count": len(rows),
    }

@router.get("/state")
def get_memory_state():
    connection = get_connection()

    rows = connection.execute(
        """
        SELECT memory_type, COUNT(*) AS count
        FROM memories
        GROUP BY memory_type
        """
    ).fetchall()

    connection.close()

    counts = {
        memory_type: 0
        for memory_type in MEMORY_TYPES
    }

    for row in rows:
        counts[row["memory_type"]] = row["count"]

    return {
        "memory": counts,
        "total": sum(counts.values()),
        "status": "ACTIVE",
    }