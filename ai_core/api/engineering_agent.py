from datetime import datetime
from time import time
from uuid import uuid4


WORKERS = [
    {
        "worker_id": "eng_frontend",
        "name": "Frontend Worker",
        "role": "Frontend Engineer",
        "department": "Engineering",
        "status": "idle",
        "capabilities": [
            "frontend",
            "react",
            "ui",
            "css",
            "html",
            "javascript",
            "responsive",
            "component",
            "page",
        ],
        "current_task": None,
        "progress": 0,
        "activity": [],
        "results": [],
    },
    {
        "worker_id": "eng_backend",
        "name": "Backend Worker",
        "role": "Backend Engineer",
        "department": "Engineering",
        "status": "idle",
        "capabilities": [
            "backend",
            "api",
            "fastapi",
            "express",
            "node",
            "endpoint",
            "server",
            "rest",
        ],
        "current_task": None,
        "progress": 0,
        "activity": [],
        "results": [],
    },
    {
        "worker_id": "eng_database",
        "name": "Database Worker",
        "role": "Database Engineer",
        "department": "Engineering",
        "status": "idle",
        "capabilities": [
            "database",
            "sql",
            "postgres",
            "mysql",
            "sqlite",
            "schema",
            "migration",
            "query",
            "data model",
        ],
        "current_task": None,
        "progress": 0,
        "activity": [],
        "results": [],
    },
    {
        "worker_id": "eng_testing",
        "name": "Testing Worker",
        "role": "Test Engineer",
        "department": "Engineering",
        "status": "idle",
        "capabilities": [
            "test",
            "testing",
            "pytest",
            "unit test",
            "integration test",
            "quality",
            "validation",
            "qa",
        ],
        "current_task": None,
        "progress": 0,
        "activity": [],
        "results": [],
    },
    {
        "worker_id": "eng_debugging",
        "name": "Debugging Worker",
        "role": "Debugging Engineer",
        "department": "Engineering",
        "status": "idle",
        "capabilities": [
            "debug",
            "debugging",
            "error",
            "exception",
            "failure",
            "fix",
            "bug",
            "repair",
            "diagnose",
        ],
        "current_task": None,
        "progress": 0,
        "activity": [],
        "results": [],
    },
]


class EngineeringManager:
    def __init__(self):
        self.workers = {
            worker["worker_id"]: dict(worker)
            for worker in WORKERS
        }
        self.assignments = []

    def snapshot(self):
        self._update_progress()

        return {
            "department": "Engineering",
            "manager": "Engineering Manager",
            "workers": list(self.workers.values()),
            "assignments": self.assignments,
        }

    def list_workers(self):
        self._update_progress()
        return list(self.workers.values())

    def delegate(self, task):
        self._update_progress()

        worker = self._select_worker(task)

        if worker is None:
            return {
                "status": "unassigned",
                "manager": "Engineering Manager",
                "message": "No Engineering worker is currently available.",
            }

        assignment = {
            "assignment_id": f"eng_{uuid4().hex[:8]}",
            "worker_id": worker["worker_id"],
            "worker_name": worker["name"],
            "task": task,
            "status": "working",
            "assigned_at": datetime.now().isoformat(),
        }

        self.assignments.append(assignment)

        worker["status"] = "working"
        worker["current_task"] = task
        worker["progress"] = 0
        worker["activity"].append(
            f"Assigned by Engineering Manager: {task}"
        )
        worker["_started_at"] = time()

        return {
            "status": "assigned",
            "manager": "Engineering Manager",
            "assignment": assignment,
            "worker": worker,
        }

    def complete(self, worker_id, result):
        self._update_progress()

        worker = self.workers.get(worker_id)

        if worker is None:
            return None

        worker["status"] = "idle"
        worker["progress"] = 100
        worker["current_task"] = None
        worker.pop("_started_at", None)

        worker["activity"].append(
            "Task completed successfully."
        )

        worker["results"].append(
            {
                "result": result,
                "completed_at": datetime.now().isoformat(),
            }
        )

        for assignment in reversed(self.assignments):
            if (
                assignment["worker_id"] == worker_id
                and assignment["status"] == "working"
            ):
                assignment["status"] = "completed"
                assignment["completed_at"] = datetime.now().isoformat()
                break

        return worker

    def _update_progress(self):
        current_time = time()

        for worker in self.workers.values():
            if worker["status"] != "working":
                continue

            started_at = worker.get("_started_at")

            if started_at is None:
                continue

            elapsed = current_time - started_at

            if elapsed >= 15:
                progress = 100
            elif elapsed >= 12:
                progress = 80
            elif elapsed >= 9:
                progress = 60
            elif elapsed >= 6:
                progress = 40
            elif elapsed >= 3:
                progress = 20
            else:
                progress = 0

            worker["progress"] = progress

            if progress == 20:
                message = "Worker started the assignment."
            elif progress == 40:
                message = "Worker is analyzing the task."
            elif progress == 60:
                message = "Worker is working on the assignment."
            elif progress == 80:
                message = "Worker is validating the work."
            else:
                message = None

            if message and message not in worker["activity"]:
                worker["activity"].append(message)

            if progress != 100:
                continue

            assignment = next(
                (
                    item
                    for item in reversed(self.assignments)
                    if item["worker_id"] == worker["worker_id"]
                    and item["status"] == "working"
                ),
                None,
            )

            if assignment is None:
                continue

            result = (
                f"{worker['name']} completed the task: "
                f"{assignment['task']}"
            )

            worker["activity"].append(
                "Task completed successfully."
            )

            worker["results"].append(
                {
                    "assignment_id": assignment["assignment_id"],
                    "result": result,
                    "completed_at": datetime.now().isoformat(),
                }
            )

            assignment["status"] = "completed"
            assignment["completed_at"] = datetime.now().isoformat()

            worker["status"] = "idle"
            worker["current_task"] = None
            worker.pop("_started_at", None)

    def _select_worker(self, task):
        task_text = task.lower()

        available_workers = [
            worker
            for worker in self.workers.values()
            if worker["status"] in {"idle", "completed"}
            and worker["current_task"] is None
        ]

        if not available_workers:
            return None

        best_worker = None
        best_score = 0

        for worker in available_workers:
            score = sum(
                1
                for capability in worker["capabilities"]
                if capability in task_text
            )

            if score > best_score:
                best_score = score
                best_worker = worker

        if best_worker is not None:
            return best_worker

        return available_workers[0]