  import { useEffect, useState } from "react";
  import {
    Activity,
    ArrowUpRight,
    Bot,
    CircleDot,
    Cpu,
    GitBranch,
    ShieldCheck,
    Users,
    Workflow,
    Zap,
  } from "lucide-react";

  import CreateMissionModal from "../components/CreateMissionModal";

  const API_URL = "http://127.0.0.1:8000";

  const departments = [
    {
      name: "Research",
      description: "Market intelligence & discovery",
      status: "Standby",
      agents: 4,
    },
    {
      name: "Product",
      description: "Strategy & product planning",
      status: "Standby",
      agents: 3,
    },
    {
      name: "Engineering",
      description: "Software development",
      status: "Standby",
      agents: 8,
    },
    {
      name: "Quality",
      description: "Testing & verification",
      status: "Standby",
      agents: 4,
    },
  ];

  function Dashboard() {
    const [showMissionModal, setShowMissionModal] = useState(false);
    const [missions, setMissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function fetchMissions() {
      try {
        setError("");

        const response = await fetch(`${API_URL}/missions`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail ||
              `Failed to fetch missions: ${response.status}`
          );
        }

        setMissions(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Dashboard mission fetch error:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    useEffect(() => {
      fetchMissions();
    }, []);

    async function handleCreateMission(missionData) {
      try {
        setError("");

        const goal =
          `${missionData.title}: ${missionData.objective}`;

        const response = await fetch(`${API_URL}/missions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            goal,
            priority: missionData.priority,
            deadline: missionData.deadline || null,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail ||
              `Failed to create mission: ${response.status}`
          );
        }

        setMissions((currentMissions) => [
          data,
          ...currentMissions,
        ]);

        setShowMissionModal(false);
      } catch (error) {
        console.error("Dashboard mission creation error:", error);
        setError(error.message);
      }
    }

    const currentMission = missions[0] ?? null;

    const activeTaskCount = missions.reduce(
      (total, mission) =>
        total +
        (mission.tasks?.filter(
          (task) =>
            task.status === "running" ||
            task.status === "created"
        ).length ?? 0),
      0
    );

    const activeWorkerCount = missions.reduce(
      (total, mission) =>
        total + (mission.workers?.length ?? 0),
      0
    );

    const missionCount = missions.length;

    return (
      <div className="dashboard">
        <header className="topbar">
          <div>
            <span className="page-kicker">
              MUSHAF / COMMAND CENTER
            </span>

            <h1>Company Overview</h1>

            <p className="page-description">
              Monitor your autonomous workforce and Mushaf operations.
            </p>
          </div>

          <div className="topbar-right">
            <div className="live-indicator">
              <span />
              SYSTEM LIVE
            </div>

            <div className="topbar-time">
              14:43 <span>PKT</span>
            </div>
          </div>
        </header>

        <section className="mission-banner">
          <div className="mission-content">
            <div className="mission-label">
              <CircleDot size={15} />
              CURRENT MISSION
            </div>

            <h2>
              {currentMission
                ? currentMission.goal
                : "Ready for a business objective."}
            </h2>

            <p>
              {currentMission
                ? currentMission.objective
                : "Give Mushaf a real business goal. The company will plan the work, assign AI workers, coordinate execution, verify results, and report back."}
            </p>

            <button
              className="primary-button"
              onClick={() => setShowMissionModal(true)}
            >
              {currentMission
                ? "Create New Mission"
                : "Create Mission"}

              <ArrowUpRight size={17} />
            </button>
          </div>

          <div className="mission-visual">
            <div className="visual-grid" />

            <div className="visual-ring ring-one" />
            <div className="visual-ring ring-two" />
            <div className="visual-ring ring-three" />

            <div className="visual-core">
              <Bot size={30} strokeWidth={1.5} />
            </div>

            <span className="node node-top" />
            <span className="node node-right" />
            <span className="node node-bottom" />
            <span className="node node-left" />

            <span className="connection connection-one" />
            <span className="connection connection-two" />
            <span className="connection connection-three" />
            <span className="connection connection-four" />
          </div>
        </section>

        {error && (
          <div className="mission-card">
            <p>Mission operation failed.</p>
            <p>{error}</p>
          </div>
        )}

        <section className="metrics-grid">
          <div className="metric-card">
            <div className="metric-top">
              <div className="metric-icon">
                <Bot size={19} />
              </div>

              <span className="metric-status">
                READY
              </span>
            </div>

            <div className="metric-value">
              {activeWorkerCount || 19}
            </div>

            <div className="metric-label">
              AI WORKERS
            </div>

            <p>
              {activeWorkerCount
                ? "Assigned to current missions"
                : "Across 4 departments"}
            </p>
          </div>

          <div className="metric-card">
            <div className="metric-top">
              <div className="metric-icon">
                <Workflow size={19} />
              </div>

              <span className="metric-status">
                {activeTaskCount
                  ? "QUEUED"
                  : "IDLE"}
              </span>
            </div>

            <div className="metric-value">
              {activeTaskCount}
            </div>

            <div className="metric-label">
              ACTIVE TASKS
            </div>

            <p>
              {activeTaskCount
                ? "Tasks ready for execution"
                : "No active tasks"}
            </p>
          </div>

          <div className="metric-card">
            <div className="metric-top">
              <div className="metric-icon">
                <Cpu size={19} />
              </div>

              <span className="metric-status">
                {missionCount
                  ? "QUEUED"
                  : "STABLE"}
              </span>
            </div>

            <div className="metric-value">
              {missionCount ? "12%" : "0%"}
            </div>

            <div className="metric-label">
              COMPUTE LOAD
            </div>

            <p>
              {missionCount
                ? "Preparing workforce"
                : "System idle"}
            </p>
          </div>

          <div className="metric-card">
            <div className="metric-top">
              <div className="metric-icon">
                <ShieldCheck size={19} />
              </div>

              <span className="metric-status">
                SECURE
              </span>
            </div>

            <div className="metric-value">
              100%
            </div>

            <div className="metric-label">
              SYSTEM HEALTH
            </div>

            <p>All systems operational</p>
          </div>
        </section>

        <section className="dashboard-grid">
          <div className="panel departments-panel">
            <div className="panel-header">
              <div>
                <span className="panel-kicker">
                  AI WORKFORCE
                </span>

                <h3>Departments</h3>
              </div>

              <button className="panel-action">
                View workforce
                <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="department-list">
              {departments.map((department, index) => (
                <div
                  className="department-row"
                  key={department.name}
                >
                  <div className="department-index">
                    0{index + 1}
                  </div>

                  <div className="department-name">
                    <span className="department-mark">
                      <Zap size={15} />
                    </span>

                    <div>
                      <strong>
                        {department.name}
                      </strong>

                      <span>
                        {department.description}
                      </span>
                    </div>
                  </div>

                  <div className="department-agents">
                    <Users size={15} />
                    <span>
                      {department.agents}
                    </span>
                  </div>

                  <span className="department-status">
                    <span />
                    {department.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel activity-panel">
            <div className="panel-header">
              <div>
                <span className="panel-kicker">
                  COMPANY OPERATIONS
                </span>

                <h3>Activity Stream</h3>
              </div>

              <Activity size={18} />
            </div>

            <div className="empty-activity">
              <div className="empty-icon">
                <GitBranch size={25} />
              </div>

              <strong>
                {currentMission
                  ? "Mission created"
                  : "Awaiting first mission"}
              </strong>

              <span>
                {currentMission
                  ? `${currentMission.goal} has been submitted to the Mushaf workforce.`
                  : "Workforce events, agent decisions, task execution, and system activity will appear here."}
              </span>
            </div>
          </div>
        </section>

        {showMissionModal && (
          <CreateMissionModal
            onClose={() =>
              setShowMissionModal(false)
            }
            onCreate={handleCreateMission}
          />
        )}
      </div>
    );
  }

  export default Dashboard;

