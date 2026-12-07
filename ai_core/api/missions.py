import json
from pathlib import Path

from fastapi import APIRouter, HTTPException

from api.database import SessionLocal
from api.models import Mission as MissionDB
from manager.manager import MissionManager
from planner.planner import MissionPlanner
from executor.executor import TaskExecutor
from verifier.verifier import TaskVerifier
from mission.models import Mission, MissionTask

router = APIRouter(prefix="/missions", tags=["Missions"])

manager = MissionManager()
planner = MissionPlanner()
executor = TaskExecutor()
verifier = TaskVerifier()

MISSIONS: dict[str, Mission] = {}
MISSION_STATE_FILE = Path("mission_state.json")


def save_mission(mission: Mission):
    db = SessionLocal()

    try:
        existing = (
            db.query(MissionDB)
            .filter(MissionDB.mission_id == mission.mission_id)
            .first()
        )

        if existing:
            existing.title = mission.goal
            existing.status = mission.status
        else:
            db.add(
                MissionDB(
                    mission_id=mission.mission_id,
                    title=mission.goal,
                    status=mission.status,
                )
            )

        db.commit()
    finally:
        db.close()

    states = {}

    if MISSION_STATE_FILE.exists():
        try:
            states = json.loads(
                MISSION_STATE_FILE.read_text(encoding="utf-8")
            )
        except Exception:
            states = {}

    states[mission.mission_id] = mission.model_dump(mode="json")

    MISSION_STATE_FILE.write_text(
        json.dumps(states, indent=2),
        encoding="utf-8",
    )


def load_missions():
    states = {}

    if MISSION_STATE_FILE.exists():
        try:
            states = json.loads(
                MISSION_STATE_FILE.read_text(encoding="utf-8")
            )
        except Exception:
            states = {}

    db = SessionLocal()

    try:
        records = (
            db.query(MissionDB)
            .order_by(MissionDB.id.desc())
            .all()
        )

        for record in records:
            saved_state = states.get(record.mission_id)

            if saved_state:
                mission = Mission.model_validate(saved_state)

                if mission.status == "completed":
                    mission.progress = 100

                MISSIONS[record.mission_id] = mission
                continue

            progress = 100 if record.status.lower() == "completed" else 0

            MISSIONS[record.mission_id] = Mission(
                mission_id=record.mission_id,
                project_id=f"project_{record.mission_id}",
                goal=record.title,
                objective=record.title,
                status=record.status.lower(),
                progress=progress,
            )
    finally:
        db.close()


load_missions()


@router.post("", response_model=Mission)
def create_mission(payload: dict):
    goal = payload.get("goal", "").strip()

    if not goal:
        raise HTTPException(
            status_code=400,
            detail="Mission goal is required.",
        )

    result = manager.understand_goal(goal)

    mission = Mission(
        mission_id=result.mission_id,
        project_id=f"project_{result.mission_id}",
        goal=result.goal,
        objective=result.objective,
        priority=payload.get("priority", "High"),
        deadline=payload.get("deadline"),
    )

    MISSIONS[mission.mission_id] = mission
    save_mission(mission)

    return mission


@router.get("", response_model=list[Mission])
def get_missions():
    load_missions()
    return list(MISSIONS.values())


@router.get("/{mission_id}", response_model=Mission)
def get_mission(mission_id: str):
    mission = MISSIONS.get(mission_id)

    if mission is None:
        load_missions()
        mission = MISSIONS.get(mission_id)

    if mission is None:
        raise HTTPException(
            status_code=404,
            detail="Mission not found.",
        )

    return mission


@router.post("/{mission_id}/execute", response_model=Mission)
def execute_mission(mission_id: str):
    mission = MISSIONS.get(mission_id)

    if mission is None:
        load_missions()
        mission = MISSIONS.get(mission_id)

    if mission is None:
        raise HTTPException(
            status_code=404,
            detail="Mission not found.",
        )

    if mission.status == "running":
        raise HTTPException(
            status_code=409,
            detail="Mission is already running.",
        )

    if mission.status == "completed":
        raise HTTPException(
            status_code=409,
            detail="Mission has already been completed.",
        )

    if mission.status == "partial":
        raise HTTPException(
            status_code=409,
            detail="Mission is partially completed. Retry is not supported yet.",
        )

    mission.status = "running"
    mission.progress = 0
    mission.tasks = []
    mission.results = []
    mission.workers = []
    mission.timeline.append({
        "event": "Mission execution started"
    })

    save_mission(mission)

    plan = planner.create_plan(mission)

    for planned_task in plan.tasks:
        task = MissionTask(
            task_id=planned_task.task_id,
            title=planned_task.title,
            description=planned_task.description,
        )
        mission.tasks.append(task)

    mission.timeline.append({
        "event": f"Plan created with {len(mission.tasks)} tasks"
    })

    for task in mission.tasks:
        task.status = "running"
        task.attempts += 1

        mission.timeline.append({
            "event": f"Started task: {task.title}"
        })

        result = executor.execute_task(
            task,
            mission.project_id,
        )

        task.status = result.status
        task.result = result.result

        mission.results.append(result.result)

        verification = verifier.verify(result)

        if not verification.passed:
            task.status = "failed"

        mission.timeline.append({
            "event": (
                f"Task "
                f"{'completed' if task.status == 'completed' else 'failed'}: "
                f"{task.title}"
            )
        })

        save_mission(mission)

    completed_tasks = sum(
        1
        for task in mission.tasks
        if task.status == "completed"
    )

    total_tasks = len(mission.tasks)

    if total_tasks == 0:
        mission.progress = 0
        mission.status = "failed"
    else:
        mission.progress = int(
            (completed_tasks / total_tasks) * 100
        )

        if completed_tasks == total_tasks:
            mission.progress = 100
            mission.status = "completed"
        elif completed_tasks > 0:
            mission.status = "partial"
        else:
            mission.status = "failed"

    mission.timeline.append({
        "event": f"Mission {mission.status}"
    })

    save_mission(mission)

    return mission
