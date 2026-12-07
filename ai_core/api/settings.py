import json
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import Column, DateTime, Integer, String, Text

from api.database import Base, SessionLocal

router = APIRouter(prefix="/settings", tags=["Settings"])


class Setting(Base):
    __tablename__ = "settings"

    id = Column(Integer, primary_key=True)
    section = Column(String, unique=True, nullable=False)
    data = Column(Text, nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

from api.database import Base, SessionLocal, engine
Base.metadata.create_all(bind=engine)


DEFAULT_SETTINGS = {
    "company": {
        "company_name": "Mushaf",
        "description": "Autonomous company operating system",
        "industry": "Technology",
    },
    "workspace": {
        "workspace_name": "Mushaf Workspace",
        "mode": "Autonomous",
        "default_department": "Engineering",
    },
    "notifications": {
        "approvals": True,
        "system_alerts": True,
        "mission_updates": True,
    },
    "regional": {
        "timezone": "Asia/Karachi",
        "language": "English",
        "date_format": "YYYY-MM-DD",
    },
    "access": {
        "default_role": "Employee",
        "approval_required": True,
        "access_mode": "Role Based",
    },
    "preferences": {
        "theme": "System",
        "compact_mode": False,
        "email_notifications": True,
    },
}


class SettingsUpdate(BaseModel):
    data: dict = Field(default_factory=dict)


def get_setting(db, section):
    setting = db.query(Setting).filter(Setting.section == section).first()

    if setting:
        return json.loads(setting.data)

    default = DEFAULT_SETTINGS[section]
    setting = Setting(
        section=section,
        data=json.dumps(default),
        updated_at=datetime.now(timezone.utc),
    )
    db.add(setting)
    db.commit()
    return default


@router.get("")
def get_settings():
    db = SessionLocal()

    try:
        return {
            section: get_setting(db, section)
            for section in DEFAULT_SETTINGS
        }
    finally:
        db.close()


@router.put("/{section}")
def update_settings(section: str, request: SettingsUpdate):
    if section not in DEFAULT_SETTINGS:
        raise HTTPException(status_code=404, detail="Settings section not found.")

    db = SessionLocal()

    try:
        setting = db.query(Setting).filter(Setting.section == section).first()

        if setting is None:
            setting = Setting(section=section, data=json.dumps(DEFAULT_SETTINGS[section]))
            db.add(setting)

        current = json.loads(setting.data)
        current.update(request.data)

        setting.data = json.dumps(current)
        setting.updated_at = datetime.now(timezone.utc)

        db.commit()

        return {
            "section": section,
            "settings": current,
            "status": "SAVED",
        }
    finally:
        db.close()
