import json
import os
import socket
import subprocess
import time
from pathlib import Path
from urllib.request import urlopen

WORKSPACE = Path("workspace")


class RuntimeManager:
    def __init__(self):
        self.processes = {}

    def _project_path(self, project_id):
        project_path = (WORKSPACE / project_id).resolve()
        workspace_path = WORKSPACE.resolve()

        if workspace_path not in project_path.parents:
            raise ValueError("Invalid project.")

        if not project_path.exists():
            raise ValueError("Project not found.")

        return project_path

    def _find_port(self):
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            return sock.getsockname()[1]

    def _run(self, command, project_path):
        result = subprocess.run(
            command,
            cwd=project_path,
            shell=True,
            capture_output=True,
            text=True,
            timeout=120,
        )

        output = result.stdout.strip()
        error = result.stderr.strip()

        if result.returncode != 0:
            raise RuntimeError(error or output or "Command failed.")

        return output

    def _install(self, project_path):
        package_file = project_path / "package.json"
        requirements_file = project_path / "requirements.txt"
        backend_path = project_path / "backend"

        if package_file.exists():
            self._run("npm install", project_path)
        elif requirements_file.exists():
            self._run("pip install -r requirements.txt", project_path)

        if (backend_path / "server.js").exists():
            self._run(
                "npm install express socket.io cors",
                backend_path,
            )

    def _build(self, project_path):
        package_file = project_path / "package.json"

        if not package_file.exists():
            return

        package = json.loads(
            package_file.read_text(encoding="utf-8")
        )

        if "build" in package.get("scripts", {}):
            self._run("npm run build", project_path)

    def _start_command(self, project_path):
        package_file = project_path / "package.json"

        if package_file.exists():
            package = json.loads(
                package_file.read_text(encoding="utf-8")
            )

            scripts = package.get("scripts", {})

            if "start" in scripts:
                return "npm start"

            if "dev" in scripts:
                return "npm run dev"

        if (project_path / "server.js").exists():
            return "node server.js"

        if (project_path / "backend" / "server.js").exists():
            return "node backend/server.js"

        if (project_path / "main.py").exists():
            return "python main.py"

        if (project_path / "backend" / "main.py").exists():
            return "python backend/main.py"

        return ""

    def _wait_for_server(self, url, process):
        end_time = time.time() + 15

        while time.time() < end_time:
            if process.poll() is not None:
                return False

            try:
                with urlopen(url, timeout=1) as response:
                    if response.status < 500:
                        return True
            except Exception:
                time.sleep(0.5)

        return False

    def _process_error(self, process):
        if process.poll() is None:
            return ""

        try:
            output, _ = process.communicate(timeout=2)
            return output.strip()
        except Exception:
            return ""

    def start(self, project_id):
        project_path = self._project_path(project_id)

        existing = self.processes.get(project_id)

        if existing and existing["process"].poll() is None:
            return self.status(project_id)

        self.stop(project_id)

        port = self._find_port()

        self._install(project_path)
        self._build(project_path)

        command = self._start_command(project_path)

        if not command:
            raise RuntimeError(
                "No supported application start command was found."
            )

        process = subprocess.Popen(
            command,
            cwd=project_path,
            shell=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            env={
                **os.environ,
                "PORT": str(port),
            },
        )

        self.processes[project_id] = {
            "process": process,
            "port": port,
            "command": command,
        }

        health_url = f"http://127.0.0.1:{port}/health"

        if not self._wait_for_server(health_url, process):
            error = self._process_error(process)
            self.stop(project_id)
            raise RuntimeError(
                error or "Application failed to start."
            )

        return self.status(project_id)

    def stop(self, project_id):
        runtime = self.processes.get(project_id)

        if not runtime:
            return {
                "project_id": project_id,
                "status": "stopped",
            }

        process = runtime["process"]

        if process.poll() is None:
            process.terminate()

            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()

        self.processes.pop(project_id, None)

        return {
            "project_id": project_id,
            "status": "stopped",
        }

    def restart(self, project_id):
        self.stop(project_id)
        return self.start(project_id)

    def status(self, project_id):
        runtime = self.processes.get(project_id)

        if not runtime:
            return {
                "project_id": project_id,
                "status": "stopped",
                "preview_url": "",
                "command": "",
            }

        process = runtime["process"]

        if process.poll() is not None:
            self.processes.pop(project_id, None)

            return {
                "project_id": project_id,
                "status": "stopped",
                "preview_url": "",
                "command": "",
            }

        return {
            "project_id": project_id,
            "status": "running",
            "preview_url": f"http://127.0.0.1:{runtime['port']}",
            "command": runtime["command"],
        }