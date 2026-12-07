import json
from pathlib import Path

from langchain_core.messages import HumanMessage, SystemMessage

from config import create_llm
from tools.command_tools import run_command
from tools.file_tools import list_files, read_file, write_file
from builder.models import BuildPlan, BuildResult, BuildStep, FileChange


WORKSPACE = Path("workspace")
MAX_FIX_ATTEMPTS = 2


class SoftwareBuilder:
    def __init__(self):
        self.llm = create_llm()
        self.structured_llm = self.llm.with_structured_output(BuildPlan)

    def build(self, project_id: str, request: str) -> BuildResult:
        steps = []
        all_changes = []

        context = self._inspect_project(project_id)

        plan = self._create_plan(
            project_id,
            request,
            context,
        )

        self._apply_changes(
            project_id,
            plan.changes,
        )

        all_changes.extend(plan.changes)

        steps.append(
            BuildStep(
                stage="BUILD",
                status="completed",
                message=(
                    f"Applied {len(plan.changes)} "
                    "project change(s)."
                ),
            )
        )

        command = self._get_validation_command(project_id)

        if not command:
            steps.append(
                BuildStep(
                    stage="TEST",
                    status="skipped",
                    message="No supported validation command was found.",
                )
            )

            steps.append(
                BuildStep(
                    stage="RESULT",
                    status="skipped",
                    message="Project changes were not verified.",
                )
            )

            return BuildResult(
                request=request,
                changes=all_changes,
                summary=plan.summary,
                execution_status="skipped",
                execution_command="",
                execution_output=(
                    "No supported validation command was found."
                ),
                attempts=0,
                verification=(
                    "Not verified because the project has no "
                    "recognized test or validation command."
                ),
                steps=steps,
            )

        attempts = 0
        output = ""

        while attempts < MAX_FIX_ATTEMPTS + 1:
            attempts += 1
            output = run_command(
                command,
                project_id,
            )

            passed = output.startswith("SUCCESS")

            steps.append(
                BuildStep(
                    stage="TEST" if attempts == 1 else "RETEST",
                    status="passed" if passed else "failed",
                    message=(
                        f"Validation attempt {attempts} passed."
                        if passed
                        else (
                            f"Validation attempt {attempts} "
                            "failed."
                        )
                    ),
                )
            )

            if passed:
                break

            if attempts > MAX_FIX_ATTEMPTS:
                break

            context = self._inspect_project(project_id)

            steps.append(
                BuildStep(
                    stage="DIAGNOSE",
                    status="completed",
                    message="AI is diagnosing the validation failure.",
                )
            )

            fix_plan = self._create_fix_plan(
                project_id,
                request,
                context,
                command,
                output,
            )

            if not fix_plan.changes:
                steps.append(
                    BuildStep(
                        stage="FIX",
                        status="skipped",
                        message=(
                            "No safe automatic fix was produced."
                        ),
                    )
                )
                break

            self._apply_changes(
                project_id,
                fix_plan.changes,
            )

            all_changes.extend(
                fix_plan.changes
            )

            steps.append(
                BuildStep(
                    stage="FIX",
                    status="completed",
                    message=(
                        f"Applied {len(fix_plan.changes)} "
                        "automatic fix change(s)."
                    ),
                )
            )

        passed = output.startswith("SUCCESS")

        steps.append(
            BuildStep(
                stage="RESULT",
                status="passed" if passed else "failed",
                message=(
                    "Build and validation completed successfully."
                    if passed
                    else (
                        "Validation still fails after the "
                        "automatic repair attempts."
                    )
                ),
            )
        )

        return BuildResult(
            request=request,
            changes=all_changes,
            summary=plan.summary,
            execution_status="passed" if passed else "failed",
            execution_command=command,
            execution_output=output,
            attempts=attempts,
            verification=(
                "Build changes were applied and validation passed."
                if passed
                else (
                    "Validation still fails after automatic "
                    "repair attempts."
                )
            ),
            steps=steps,
        )

    def _inspect_project(self, project_id: str) -> str:
        files = list_files(project_id)
        context = []

        for file_path in files:
            try:
                content = read_file(
                    project_id,
                    file_path,
                )

                if not content.startswith("File not found"):
                    context.append(
                        f"\n--- {file_path} ---\n{content}"
                    )
            except Exception:
                continue

        return "".join(context)

    def _create_plan(
        self,
        project_id: str,
        request: str,
        context: str,
    ) -> BuildPlan:
        messages = [
            SystemMessage(
                content="""
You are Mushaf's AI Software Builder.

Modify the existing software project according to the user's request.

Rules:
- Inspect the existing project before changing it.
- Reuse existing files whenever possible.
- Modify only relevant files.
- Create files only when necessary.
- Preserve existing functionality.
- Return complete file contents for modified or created files.
- Never return markdown fences.
- Never return partial file contents.
- For delete actions, content must be empty.
- Keep changes focused.
- Do not create tests unless they are needed for the requested change.
- Do not create documentation unless it is needed.
- Do not invent unrelated functionality.

Return:
- changes
- a short summary
"""
            ),
            HumanMessage(
                content=f"""
Project:
{project_id}

User request:
{request}

Existing project:
{context if context else "No files exist yet."}
"""
            ),
        ]

        return self.structured_llm.invoke(messages)

    def _create_fix_plan(
        self,
        project_id: str,
        request: str,
        context: str,
        command: str,
        error_output: str,
    ) -> BuildPlan:
        messages = [
            SystemMessage(
                content="""
You are Mushaf's debugging engineer.

The user's requested change was applied to a real project,
but the project's validation command failed.

Diagnose the actual error and produce the smallest required
code changes to fix it.

Rules:
- Read the validation output carefully.
- Fix the actual error.
- Preserve the user's requested functionality.
- Do not rewrite unrelated files.
- Return complete file contents for modified or created files.
- Never return markdown fences.
- Never return partial file contents.
- Do not create unrelated files.
- If the failure is caused by configuration, fix the configuration.
- If the failure is caused by code, fix the code.
- If no fix is possible from the available information, return no changes.

Return:
- changes
- a short summary
"""
            ),
            HumanMessage(
                content=f"""
Project:
{project_id}

Original user request:
{request}

Validation command:
{command}

Validation output:
{error_output}

Current project:
{context if context else "No files exist."}
"""
            ),
        ]

        return self.structured_llm.invoke(messages)

    def _apply_changes(
        self,
        project_id: str,
        changes: list[FileChange],
    ):
        project_path = (
            WORKSPACE / project_id
        ).resolve()

        workspace_path = WORKSPACE.resolve()

        if workspace_path not in project_path.parents:
            raise ValueError("Invalid project.")

        for change in changes:
            target = (
                project_path / change.file_path
            ).resolve()

            if (
                project_path != target
                and project_path not in target.parents
            ):
                raise ValueError("Invalid file path.")

            if change.action in {"create", "modify"}:
                write_file(
                    project_id,
                    change.file_path,
                    change.content,
                )

            elif change.action == "delete":
                if target.exists() and target.is_file():
                    target.unlink()

    def _get_validation_command(
        self,
        project_id: str,
    ) -> str:
        project_path = (
            WORKSPACE / project_id
        ).resolve()

        package_file = project_path / "package.json"

        if package_file.exists():
            try:
                package = json.loads(
                    package_file.read_text(
                        encoding="utf-8"
                    )
                )

                scripts = package.get(
                    "scripts",
                    {},
                )

                if "test" in scripts:
                    return "npm test"

                if "build" in scripts:
                    return "npm run build"

                if "lint" in scripts:
                    return "npm run lint"
            except Exception:
                pass

        files = list_files(project_id)

        if any(
            file.endswith(".py")
            for file in files
        ):
            if any(
                file.startswith("tests/")
                or file.startswith("tests\\")
                for file in files
            ):
                return "python -m pytest -q"

            return "python -m compileall -q ."

        return ""
