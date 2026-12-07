from datetime import datetime
from time import time
from uuid import uuid4


DEPARTMENTS = {
    "data-ai": {
        "name": "Data & AI",
        "description": "Build data pipelines, analytics, ML systems, and LLM systems.",
        "workers": [
            {
                "worker_id": "data_ai_data",
                "name": "Data Worker",
                "role": "Data Engineer",
                "capabilities": [
                    "data",
                    "pipeline",
                    "etl",
                    "dataset",
                    "analytics",
                ],
            },
            {
                "worker_id": "data_ai_ml",
                "name": "ML Worker",
                "role": "Machine Learning Engineer",
                "capabilities": [
                    "machine learning",
                    "ml",
                    "model",
                    "training",
                    "prediction",
                ],
            },
            {
                "worker_id": "data_ai_llm",
                "name": "LLM Worker",
                "role": "LLM Engineer",
                "capabilities": [
                    "llm",
                    "rag",
                    "prompt",
                    "embedding",
                    "agent",
                    "generative ai",
                ],
            },
        ],
    },
    "quality": {
        "name": "Quality",
        "description": "Test systems, validate outputs, and enforce quality gates.",
        "workers": [
            {
                "worker_id": "quality_test",
                "name": "Test Worker",
                "role": "Test Engineer",
                "capabilities": [
                    "test",
                    "testing",
                    "pytest",
                    "unit test",
                    "integration test",
                ],
            },
            {
                "worker_id": "quality_validation",
                "name": "Validation Worker",
                "role": "Validation Engineer",
                "capabilities": [
                    "validate",
                    "validation",
                    "verify",
                    "verification",
                    "quality",
                ],
            },
            {
                "worker_id": "quality_gate",
                "name": "Quality Gate Worker",
                "role": "Quality Engineer",
                "capabilities": [
                    "quality gate",
                    "release",
                    "acceptance",
                    "acceptance criteria",
                    "review",
                ],
            },
        ],
    },
    "security": {
        "name": "Security",
        "description": "Analyze security risks, permissions, and vulnerabilities.",
        "workers": [
            {
                "worker_id": "security_analysis",
                "name": "Security Analysis Worker",
                "role": "Security Engineer",
                "capabilities": [
                    "security",
                    "security analysis",
                    "risk",
                    "threat",
                    "audit",
                ],
            },
            {
                "worker_id": "security_permissions",
                "name": "Permissions Worker",
                "role": "Access Control Engineer",
                "capabilities": [
                    "permission",
                    "permissions",
                    "access",
                    "rbac",
                    "authorization",
                ],
            },
            {
                "worker_id": "security_vulnerability",
                "name": "Vulnerability Worker",
                "role": "Application Security Engineer",
                "capabilities": [
                    "vulnerability",
                    "vulnerabilities",
                    "penetration",
                    "exploit",
                    "dependency",
                ],
            },
        ],
    },
    "devops": {
        "name": "DevOps",
        "description": "Manage builds, deployments, infrastructure, and monitoring.",
        "workers": [
            {
                "worker_id": "devops_build",
                "name": "Build Worker",
                "role": "Build Engineer",
                "capabilities": [
                    "build",
                    "compile",
                    "package",
                    "ci",
                    "pipeline",
                ],
            },
            {
                "worker_id": "devops_deployment",
                "name": "Deployment Worker",
                "role": "DevOps Engineer",
                "capabilities": [
                    "deploy",
                    "deployment",
                    "release",
                    "docker",
                    "hosting",
                ],
            },
            {
                "worker_id": "devops_monitoring",
                "name": "Monitoring Worker",
                "role": "Site Reliability Engineer",
                "capabilities": [
                    "monitor",
                    "monitoring",
                    "logs",
                    "observability",
                    "infrastructure",
                ],
            },
        ],
    },
    "marketing": {
        "name": "Marketing",
        "description": "Plan campaigns, create content, and analyze marketing performance.",
        "workers": [
            {
                "worker_id": "marketing_strategy",
                "name": "Marketing Strategy Worker",
                "role": "Marketing Strategist",
                "capabilities": [
                    "marketing strategy",
                    "strategy",
                    "campaign",
                    "positioning",
                    "audience",
                ],
            },
            {
                "worker_id": "marketing_content",
                "name": "Content Worker",
                "role": "Content Strategist",
                "capabilities": [
                    "content",
                    "copy",
                    "copywriting",
                    "social media",
                    "blog",
                ],
            },
            {
                "worker_id": "marketing_analytics",
                "name": "Marketing Analytics Worker",
                "role": "Marketing Analyst",
                "capabilities": [
                    "marketing analytics",
                    "analytics",
                    "conversion",
                    "metrics",
                    "performance",
                ],
            },
        ],
    },
}


class DepartmentManager:
    def __init__(self, department_id):
        config = DEPARTMENTS.get(department_id)

        if config is None:
            raise ValueError("Department not found.")

        self.department_id = department_id
        self.name = config["name"]
        self.description = config["description"]
        self.workers = {}

        for worker in config["workers"]:
            self.workers[worker["worker_id"]] = {
                "worker_id": worker["worker_id"],
                "name": worker["name"],
                "role": worker["role"],
                "department": config["name"],
                "status": "idle",
                "capabilities": worker["capabilities"],
                "current_task": None,
                "progress": 0,
                "activity": [],
                "results": [],
            }

        self.assignments = []

    def snapshot(self):
        self._update_progress()

        return {
            "department_id": self.department_id,
            "department": self.name,
            "description": self.description,
            "manager": f"{self.name} Manager",
            "workers": list(self.workers.values()),
            "assignments": self.assignments,
        }

    def delegate(self, task):
        self._update_progress()

        worker = self._select_worker(task)

        if worker is None:
            return {
                "status": "unassigned",
                "message": f"No available {self.name} worker.",
            }

        assignment = {
            "assignment_id": f"{self.department_id}_{uuid4().hex[:8]}",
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
            f"Assigned by {self.name} Manager: {task}"
        )
        worker["_started_at"] = time()

        return {
            "status": "assigned",
            "manager": f"{self.name} Manager",
            "assignment": assignment,
            "worker": worker,
        }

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

            messages = {
                20: "Worker started the assignment.",
                40: "Worker is analyzing the task.",
                60: "Worker is executing the task.",
                80: "Worker is validating the result.",
            }

            message = messages.get(progress)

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

        available = [
            worker
            for worker in self.workers.values()
            if worker["status"] in {"idle", "completed"}
            and worker["current_task"] is None
        ]

        if not available:
            return None

        best_worker = None
        best_score = 0

        for worker in available:
            score = sum(
                1
                for capability in worker["capabilities"]
                if capability in task_text
            )

            if score > best_score:
                best_score = score
                best_worker = worker

        return best_worker or available[0]


MANAGERS = {
    department_id: DepartmentManager(department_id)
    for department_id in DEPARTMENTS
}