from pydantic import BaseModel, Field
from langchain_core.messages import SystemMessage, HumanMessage

from config import create_llm
from mission.models import MissionTask
from tools.file_tools import write_file, read_file, list_files
from tools.command_tools import run_command


class TaskResult(BaseModel):
    task_id: str
    department: str
    status: str
    result: str = Field(min_length=1)


class ToolAction(BaseModel):
    action: str
    project: str = ""
    file_path: str = ""
    content: str = ""
    command: str = ""


class TaskExecutor:
    def __init__(self):
        self.llm = create_llm()
        self.action_llm = self.llm.with_structured_output(ToolAction)

    def execute_task(
        self,
        task: MissionTask,
        project_id: str,
    ) -> TaskResult:
        try:
            action = self._plan_action(task, project_id)
            result = self._execute_action(action)

            status = (
                "failed"
                if result.startswith("FAILED")
                else "completed"
            )

            return TaskResult(
                task_id=task.task_id,
                department=task.department or "Operations",
                status=status,
                result=result,
            )

        except Exception as error:
            return TaskResult(
                task_id=task.task_id,
                department=task.department or "Operations",
                status="failed",
                result=f"Task execution failed: {error}",
            )

    def _plan_action(
        self,
        task: MissionTask,
        project_id: str,
    ) -> ToolAction:
        messages = [
            SystemMessage(
                content="""
You are the Mushaf software execution worker.

You must perform the assigned task using one available tool.

Allowed actions:
- write_file
- read_file
- list_files
- run_command
- report

For software development tasks:
- Prefer write_file.
- Do not choose list_files unless the task specifically requires inspecting files.
- Do not choose read_file unless the task specifically requires reading existing code.
- Create useful real project files.
- Use appropriate file paths.
- Put complete usable code inside content.
- Do not return explanations when a file should be created.

For architecture or documentation tasks:
- Create a useful .md file.

For testing tasks:
- Use run_command if a project already exists.
- If no runnable project exists, create the required test file first.

For deployment tasks:
- Create deployment configuration files or scripts.
- Do not claim real production deployment unless it was actually performed.

For tasks that cannot use a tool:
- Use report.

Always return exactly one action.
"""
            ),
            HumanMessage(
                content=f"""
Task ID: {task.task_id}

Department:
{task.department}

Task title:
{task.title}

Task description:
{task.description}

Project:
{project_id}
"""
            ),
        ]

        action = self.action_llm.invoke(messages)
        action.project = project_id

        if action.action in {"read_file", "list_files"} and (
            "build" in task.title.lower()
            or "develop" in task.title.lower()
            or "implement" in task.title.lower()
            or "create" in task.title.lower()
        ):
            action.action = "write_file"

        if action.action == "write_file":
            if not action.file_path:
                action.file_path = self._default_file(task)

            if not action.content:
                action.content = self._generate_file(
                    task,
                    action.file_path,
                )

        return action

    def _default_file(self, task: MissionTask) -> str:
        title = task.title.lower()

        if "frontend" in title:
            return "frontend/index.html"

        if "database" in title:
            return "database/schema.sql"

        if "checkout" in title or "payment" in title:
            return "backend/payment_service.py"

        if "test" in title:
            return "tests/test_application.py"

        if "deploy" in title:
            return "deployment/docker-compose.yml"

        return "docs/architecture.md"

    def _generate_file(
        self,
        task: MissionTask,
        file_path: str,
    ) -> str:
        messages = [
            SystemMessage(
                content="""
You are a senior software engineer.

Generate the complete contents of ONE project file.

The file must directly help complete the assigned task.

Return only the file contents.
Do not use markdown fences.
Do not explain the code.
"""
            ),
            HumanMessage(
                content=f"""
Task:
{task.title}

Description:
{task.description}

File:
{file_path}

Generate useful production-quality content for this file.
"""
            ),
        ]

        response = self.llm.invoke(messages)
        return response.content

    def _execute_action(self, action: ToolAction) -> str:
        if action.action == "write_file":
            return write_file(
                action.project,
                action.file_path,
                action.content,
            )

        if action.action == "read_file":
            return read_file(
                action.project,
                action.file_path,
            )

        if action.action == "list_files":
            files = list_files(action.project)
            return "\n".join(files) if files else "No files found."

        if action.action == "run_command":
            return run_command(
                action.command,
                action.project,
            )

        if action.action == "report":
            return action.content or "Task completed."

        raise ValueError(
            f"Unknown action: {action.action}"
        )
