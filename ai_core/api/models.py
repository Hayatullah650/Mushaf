from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text
from api.database import Base

def now():
    return datetime.now(timezone.utc)

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    role = Column(String)
    company_id = Column(Integer, ForeignKey("companies.id"))

class Company(Base):
    __tablename__ = "companies"
    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    created_at = Column(DateTime, default=now)

class Mission(Base):
    __tablename__ = "missions"
    id = Column(Integer, primary_key=True)
    mission_id = Column(String, unique=True, nullable=False)
    company_id = Column(Integer, ForeignKey("companies.id"))
    title = Column(String, nullable=False)
    status = Column(String, default="PENDING")
    created_at = Column(DateTime, default=now)

class Objective(Base):
    __tablename__ = "objectives"
    id = Column(Integer, primary_key=True)
    objective_id = Column(String, unique=True, nullable=False)
    mission_id = Column(Integer, ForeignKey("missions.id"))
    description = Column(Text, nullable=False)
    status = Column(String, default="PENDING")

class Plan(Base):
    __tablename__ = "plans"
    id = Column(Integer, primary_key=True)
    plan_id = Column(String, unique=True, nullable=False)
    mission_id = Column(Integer, ForeignKey("missions.id"))
    description = Column(Text)
    status = Column(String, default="PENDING")

class Task(Base):
    __tablename__ = "tasks"
    id = Column(Integer, primary_key=True)
    task_id = Column(String, unique=True, nullable=False)
    mission_id = Column(Integer, ForeignKey("missions.id"))
    worker_id = Column(Integer, ForeignKey("workers.id"))
    title = Column(String, nullable=False)
    status = Column(String, default="PENDING")

class Worker(Base):
    __tablename__ = "workers"
    id = Column(Integer, primary_key=True)
    name = Column(String, unique=True, nullable=False)
    role = Column(String)
    department_id = Column(Integer, ForeignKey("departments.id"))
    status = Column(String, default="ACTIVE")

class Department(Base):
    __tablename__ = "departments"
    id = Column(Integer, primary_key=True)
    name = Column(String, unique=True, nullable=False)
    status = Column(String, default="ACTIVE")

class Tool(Base):
    __tablename__ = "tools"
    id = Column(Integer, primary_key=True)
    name = Column(String, unique=True, nullable=False)
    description = Column(Text)
    status = Column(String, default="ACTIVE")

class ToolCall(Base):
    __tablename__ = "tool_calls"
    id = Column(Integer, primary_key=True)
    mission_id = Column(Integer, ForeignKey("missions.id"))
    task_id = Column(Integer, ForeignKey("tasks.id"))
    tool_id = Column(Integer, ForeignKey("tools.id"))
    status = Column(String)
    latency_ms = Column(Float)
    error = Column(Text)
    created_at = Column(DateTime, default=now)

class Result(Base):
    __tablename__ = "results"
    id = Column(Integer, primary_key=True)
    mission_id = Column(Integer, ForeignKey("missions.id"))
    task_id = Column(Integer, ForeignKey("tasks.id"))
    content = Column(Text)
    status = Column(String)
    created_at = Column(DateTime, default=now)

class Evidence(Base):
    __tablename__ = "evidence"
    id = Column(Integer, primary_key=True)
    mission_id = Column(Integer, ForeignKey("missions.id"))
    source = Column(String)
    content = Column(Text)
    created_at = Column(DateTime, default=now)

class Knowledge(Base):
    __tablename__ = "knowledge"
    id = Column(Integer, primary_key=True)
    company_id = Column(Integer, ForeignKey("companies.id"))
    title = Column(String)
    content = Column(Text)
    source = Column(String)
    created_at = Column(DateTime, default=now)

class Approval(Base):
    __tablename__ = "approvals"
    id = Column(Integer, primary_key=True)
    approval_id = Column(String, unique=True, nullable=False)
    mission_id = Column(Integer, ForeignKey("missions.id"))
    action = Column(String, nullable=False)
    risk = Column(String)
    status = Column(String, default="PENDING")
    created_at = Column(DateTime, default=now)

class Evaluation(Base):
    __tablename__ = "evaluations"
    id = Column(Integer, primary_key=True)
    mission_id = Column(Integer, ForeignKey("missions.id"))
    overall_score = Column(Float)
    status = Column(String)
    created_at = Column(DateTime, default=now)

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True)
    user = Column(String)
    action = Column(String)
    resource = Column(String)
    decision = Column(String)
    details = Column(Text)
    created_at = Column(DateTime, default=now)

class SystemEvent(Base):
    __tablename__ = "system_events"
    id = Column(Integer, primary_key=True)
    event_type = Column(String, nullable=False)
    component = Column(String)
    mission_id = Column(String)
    status = Column(String)
    message = Column(Text)
    created_at = Column(DateTime, default=now)
