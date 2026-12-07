from pydantic import BaseModel, Field

from executor.executor import TaskResult


class VerificationResult(BaseModel):
    task_id: str
    passed: bool
    reason: str = Field(min_length=1)


class TaskVerifier:

    def verify(
        self,
        task_result: TaskResult,
        expected_department: str | None = None,
    ) -> VerificationResult:

        if (
            expected_department is not None
            and task_result.department
            != expected_department
        ):
            return VerificationResult(
                task_id=task_result.task_id,
                passed=False,
                reason=(
                    "Task result was produced for "
                    "the wrong department."
                ),
            )

        if task_result.status == "completed":

            if task_result.result.strip():

                return VerificationResult(
                    task_id=task_result.task_id,
                    passed=True,
                    reason=(
                        "Task completed with a meaningful "
                        "result and the department is valid."
                    ),
                )

            return VerificationResult(
                task_id=task_result.task_id,
                passed=False,
                reason=(
                    "Task is marked completed but "
                    "the result is empty."
                ),
            )

        if task_result.status == "blocked":

            return VerificationResult(
                task_id=task_result.task_id,
                passed=False,
                reason=(
                    "Task is blocked because the required "
                    "capability or tool is unavailable."
                ),
            )

        return VerificationResult(
            task_id=task_result.task_id,
            passed=False,
            reason="Task execution failed.",
        )