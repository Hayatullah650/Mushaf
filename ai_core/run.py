from core import MushafCore


def main():

    user_goal = input(
        "What do you want Mushaf to accomplish? "
    ).strip()

    if not user_goal:
        print("Error: Please enter a goal.")
        return

    # -------------------------
    # Start Mushaf
    # -------------------------
    mushaf = MushafCore()

    mission_result = mushaf.run_mission(user_goal)

    mission = mission_result["mission"]
    plan = mission_result["plan"]
    results = mission_result["results"]
    mission_status = mission_result["mission_status"]

    # -------------------------
    # Mission
    # -------------------------
    print("\n--- Mission ---")
    print("ID:", mission.mission_id)
    print("Goal:", mission.goal)
    print("Objective:", mission.objective)

    print("\nRequirements:")

    for requirement in mission.requirements:
        print("-", requirement)

    # -------------------------
    # Execution Plan
    # -------------------------
    print("\n--- Execution Plan ---")

    for task in plan.tasks:
        print(f"\n{task.task_id}")
        print("Title:", task.title)
        print("Description:", task.description)

    # -------------------------
    # Task Results
    # -------------------------
    print("\n--- Task Results ---")

    for item in results:

        task = item["task"]
        result = item["result"]
        verification = item["verification"]
        attempt = item["attempt"]

        print(f"\n{task.task_id}")
        print("Title:", task.title)
        print("Attempt:", attempt)
        print("Status:", result.status)
        print("Verified:", verification.passed)
        print("Verification:", verification.reason)
        print("Result:", result.result)

    # -------------------------
    # Mission Status
    # -------------------------
    print("\n--- Mission Status ---")
    print("Status:", mission_status)


if __name__ == "__main__":
    main()
