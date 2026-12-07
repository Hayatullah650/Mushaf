from manager.manager import MissionManager
from planner.planner import MissionPlanner
from executor.executor import TaskExecutor
from verifier.verifier import TaskVerifier


class MushafCore:

    def __init__(self):
        self.manager = MissionManager()
        self.planner = MissionPlanner()
        self.executor = TaskExecutor()
        self.verifier = TaskVerifier()

        self.max_attempts = 2

    def run_mission(self, user_goal: str):

        # -------------------------
        # 1. Understand Goal
        # -------------------------
        mission = self.manager.understand_goal(user_goal)

        # -------------------------
        # 2. Create Plan
        # -------------------------
        plan = self.planner.create_plan(mission)

        # -------------------------
        # 3. Execute + Verify
        # -------------------------
        results = []

        for task in plan.tasks:

            final_result = None

            for attempt in range(1, self.max_attempts + 1):

                result = self.executor.execute_task(task)

                verification = self.verifier.verify(result)

                final_result = {
                    "task": task,
                    "result": result,
                    "verification": verification,
                    "attempt": attempt,
                }

                if verification.passed:
                    break

            results.append(final_result)

        # -------------------------
        # 4. Determine Mission Status
        # -------------------------
        completed_tasks = sum(
            1
            for item in results
            if item["verification"].passed
        )

        total_tasks = len(results)

        if completed_tasks == total_tasks:
            mission_status = "completed"

        elif completed_tasks > 0:
            mission_status = "partial"

        else:
            mission_status = "failed"

        # -------------------------
        # 5. Return Mission Result
        # -------------------------
        return {
            "mission": mission,
            "plan": plan,
            "results": results,
            "mission_status": mission_status,
        }
