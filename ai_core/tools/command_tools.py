import subprocess


def run_command(command: str, project: str) -> str:
    try:
        result = subprocess.run(
            command,
            shell=True,
            cwd=f"workspace/{project}",
            capture_output=True,
            text=True,
            timeout=60,
        )

        output = result.stdout.strip()
        error = result.stderr.strip()

        if result.returncode != 0:
            return f"FAILED\n{error or output}"

        return f"SUCCESS\n{output}"

    except subprocess.TimeoutExpired:
        return "FAILED\nCommand timed out."

    except Exception as error:
        return f"FAILED\n{error}"