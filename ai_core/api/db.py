from fastapi import APIRouter
from sqlalchemy import inspect, text
from api.database import Base, engine
import api.models

router = APIRouter(prefix="/database", tags=["Database"])

Base.metadata.create_all(bind=engine)

@router.get("/state")
def get_database_state():
    inspector = inspect(engine)
    tables = inspector.get_table_names()

    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))

    return {
        "status": "HEALTHY",
        "database": "SQLite",
        "tables": tables,
        "table_count": len(tables),
    }