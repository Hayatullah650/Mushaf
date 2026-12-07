
import CrossDepartmentCollaboration from "../components/CrossDepartmentCollaboration";
import ApplicationRuntime from "../components/ApplicationRuntime";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Bot,
  CircleDot,
  Clock3,
  FileCode2,
  Folder,
  Play,
  Plus,
  Save,
  Search,
  X,
  Zap,
} from "lucide-react";
import CreateMissionModal from "../components/CreateMissionModal";

const API_URL = "http://127.0.0.1:8000";

const statusLabels = {
  created: "Created",
  planned: "Planned",
  running: "Executing",
  completed: "Completed",
  partial: "Partial",
  failed: "Failed",
};

const statusClass = {
  created: "mission-status-planning",
  planned: "mission-status-planning",
  running: "mission-status-executing",
  completed: "mission-status-verification",
  partial: "mission-status-verification",
  failed: "mission-status-verification",
};

const workspaceStyles = {
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 1000,
    background: "#080a0d",
    color: "#e6e9ee",
  },
  container: {
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    background: "#080a0d",
  },
  header: {
    height: "64px",
    minHeight: "64px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 24px",
    borderBottom: "1px solid #20252d",
    background: "#0e1116",
  },
  headerTitle: {
    margin: "4px 0 0",
    fontSize: "15px",
    fontWeight: 600,
    color: "#f0f2f5",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  headerKicker: {
    fontSize: "10px",
    letterSpacing: "0.12em",
    color: "#68717d",
  },
  closeButton: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    padding: "8px 12px",
    border: "1px solid #2a3038",
    borderRadius: "6px",
    background: "#15191f",
    color: "#aeb5bf",
    cursor: "pointer",
    fontSize: "11px",
  },
  builderBar: {
    minHeight: "58px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "10px 16px",
    borderBottom: "1px solid #20252d",
    background: "#0b0e12",
  },
  builderInput: {
    flex: 1,
    height: "36px",
    padding: "0 12px",
    border: "1px solid #292f38",
    borderRadius: "6px",
    outline: "none",
    background: "#090c10",
    color: "#d8dde5",
    fontSize: "12px",
  },
  builderButton: {
    height: "36px",
    padding: "0 15px",
    border: "1px solid #303741",
    borderRadius: "6px",
    background: "#1b2027",
    color: "#e5e8ed",
    cursor: "pointer",
    fontSize: "11px",
    fontWeight: 600,
  },
  buildResult: {
    padding: "12px 16px",
    borderBottom: "1px solid #20252d",
    background: "#0b0e12",
  },
  body: {
    flex: 1,
    minHeight: 0,
    display: "grid",
    gridTemplateColumns: "270px minmax(0, 1fr)",
  },
  sidebar: {
    minWidth: 0,
    minHeight: 0,
    overflowY: "auto",
    borderRight: "1px solid #20252d",
    background: "#0b0e12",
  },
  sidebarHeader: {
    height: "46px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "0 16px",
    borderBottom: "1px solid #20252d",
    color: "#8a939f",
    fontSize: "10px",
    fontWeight: 600,
    letterSpacing: "0.1em",
  },
  fileButton: {
    width: "100%",
    minHeight: "35px",
    display: "flex",
    alignItems: "center",
    gap: "9px",
    padding: "0 15px",
    border: 0,
    background: "transparent",
    color: "#aeb5bf",
    fontFamily: "inherit",
    fontSize: "12px",
    textAlign: "left",
    cursor: "pointer",
  },
  empty: {
    padding: "24px 16px",
    color: "#626b77",
    fontSize: "12px",
  },
  editor: {
    minWidth: 0,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    background: "#080a0d",
  },
  editorHeader: {
    height: "46px",
    minHeight: "46px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 16px",
    borderBottom: "1px solid #20252d",
    background: "#0e1116",
  },
  fileName: {
    color: "#b9c1cc",
    fontFamily: "monospace",
    fontSize: "12px",
  },
  saveButton: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    padding: "7px 12px",
    border: "1px solid #303741",
    borderRadius: "6px",
    background: "#1a1f26",
    color: "#e2e6eb",
    cursor: "pointer",
    fontSize: "11px",
  },
  textarea: {
    flex: 1,
    width: "100%",
    minHeight: 0,
    resize: "none",
    padding: "22px 24px",
    border: 0,
    outline: 0,
    background: "#080a0d",
    color: "#d8dde5",
    fontFamily: '"Cascadia Code", "Consolas", monospace',
    fontSize: "13px",
    lineHeight: 1.7,
    boxSizing: "border-box",
  },
  editorEmpty: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#59626e",
    fontSize: "13px",
  },
};

function formatTimelineDate(timestamp) {
  if (!timestamp) {
    return "No activity";
  }

  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return "No activity";
  }

  return date.toLocaleString();
}

function Missions() {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [openMissionId, setOpenMissionId] = useState(null);
  const [executingMissionId, setExecutingMissionId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [workspaceMission, setWorkspaceMission] = useState(null);
  const [projectFiles, setProjectFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState("");
  const [fileContent, setFileContent] = useState("");
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [fileLoading, setFileLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [buildRequest, setBuildRequest] = useState("");
  const [building, setBuilding] = useState(false);
  const [buildResult, setBuildResult] = useState(null);
  const [buildHistory, setBuildHistory] = useState([]);

  async function fetchMissions() {
    try {
      setLoading(true);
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
      console.error("Fetch missions error:", error);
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

      const goal = `${missionData.title}: ${missionData.objective}`;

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

      setOpenMissionId(data.mission_id);
      setShowCreateModal(false);
    } catch (error) {
      console.error("Create mission error:", error);
      setError(error.message);
    }
  }

  async function handleExecuteMission(missionId) {
    try {
      setError("");
      setExecutingMissionId(missionId);

      const response = await fetch(
        `${API_URL}/missions/${missionId}/execute`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            `Failed to execute mission: ${response.status}`
        );
      }

      setMissions((currentMissions) =>
        currentMissions.map((mission) =>
          mission.mission_id === missionId
            ? data
            : mission
        )
      );

      setOpenMissionId(missionId);
    } catch (error) {
      console.error("Execute mission error:", error);
      setError(error.message);
    } finally {
      setExecutingMissionId(null);
    }
  }

  async function openWorkspace(mission) {
    try {
      setWorkspaceLoading(true);
      setError("");
      setWorkspaceMission(mission);
      setSelectedFile("");
      setFileContent("");
      setBuildResult(null);
      setBuildRequest("");
      setBuildHistory([]);

      const response = await fetch(
        `${API_URL}/projects/${mission.project_id}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            `Failed to load project: ${response.status}`
        );
      }

      setProjectFiles(data.files || []);
    } catch (error) {
      console.error("Open workspace error:", error);
      setError(error.message);
    } finally {
      setWorkspaceLoading(false);
    }
  }

  async function openFile(filePath) {
    if (!workspaceMission) {
      return;
    }

    try {
      setFileLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/projects/${workspaceMission.project_id}/files/${encodeURIComponent(filePath)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            `Failed to open file: ${response.status}`
        );
      }

      setSelectedFile(filePath);
      setFileContent(data.content);
    } catch (error) {
      console.error("Open file error:", error);
      setError(error.message);
    } finally {
      setFileLoading(false);
    }
  }

  async function saveFile() {
    if (!selectedFile || !workspaceMission) {
      return;
    }

    try {
      setSaving(true);
      setError("");

      const response = await fetch(
        `${API_URL}/projects/${workspaceMission.project_id}/files/${encodeURIComponent(selectedFile)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content: fileContent,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            `Failed to save file: ${response.status}`
        );
      }
    } catch (error) {
      console.error("Save file error:", error);
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function buildProject() {
    if (!workspaceMission || !buildRequest.trim()) {
      return;
    }

    const request = buildRequest.trim();

    try {
      setBuilding(true);
      setError("");
      setBuildResult(null);

      const response = await fetch(
        `${API_URL}/projects/${workspaceMission.project_id}/build`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            request,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            `Build failed: ${response.status}`
        );
      }

      setBuildResult(data);

      setBuildHistory((current) => [
        {
          id: `${Date.now()}-${current.length}`,
          request,
          result: data,
          timestamp: new Date().toLocaleString(),
        },
        ...current,
      ]);

      setBuildRequest("");

      const projectResponse = await fetch(
        `${API_URL}/projects/${workspaceMission.project_id}`
      );

      const projectData = await projectResponse.json();

      if (projectResponse.ok) {
        setProjectFiles(projectData.files || []);
      }

      if (selectedFile) {
        await openFile(selectedFile);
      }
    } catch (error) {
      console.error("Build project error:", error);
      setError(error.message);
    } finally {
      setBuilding(false);
    }
  }

  const filteredMissions = missions.filter((mission) => {
    const search = searchTerm.toLowerCase().trim();

    if (!search) {
      return true;
    }

    return (
      mission.goal?.toLowerCase().includes(search) ||
      mission.objective?.toLowerCase().includes(search) ||
      mission.mission_id?.toLowerCase().includes(search)
    );
  });

  const executingCount = missions.filter(
    (mission) => mission.status === "running"
  ).length;

  const workerCount = missions.reduce(
    (total, mission) =>
      total + (mission.workers?.length ?? 0),
    0
  );

  return (
    <div className="missions-page">
      <header className="topbar">
        <div>
          <span className="page-kicker">
            MUSHAF / MISSION CONTROL
          </span>

          <h1>Company Missions</h1>

          <p className="page-description">
            Coordinate business objectives across the autonomous workforce.
          </p>
        </div>

        <div className="topbar-right">
          <div className="live-indicator">
            <span />
            SYSTEM LIVE
          </div>

          <button
            className="primary-button missions-create-button"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={16} />
            Create Mission
          </button>
        </div>
      </header>

      <section className="mission-command-overview">
        <div className="mission-command-card mission-command-main">
          <div className="mission-command-card-top">
            <div className="command-card-icon">
              <Zap size={19} />
            </div>

            <span className="command-card-status">
              <span />
              WORKFORCE READY
            </span>
          </div>

          <div className="mission-command-card-value">
            {String(missions.length).padStart(2, "0")}
          </div>

          <div className="mission-command-card-label">
            COMPANY MISSIONS
          </div>

          <p>Across the autonomous organization</p>
        </div>

        <div className="mission-command-card">
          <div className="mission-command-card-top">
            <div className="command-card-icon">
              <Activity size={18} />
            </div>
          </div>

          <div className="mission-command-card-value">
            {String(executingCount).padStart(2, "0")}
          </div>

          <div className="mission-command-card-label">
            EXECUTING
          </div>

          <p>Work currently in motion</p>
        </div>

        <div className="mission-command-card">
          <div className="mission-command-card-top">
            <div className="command-card-icon">
              <Bot size={18} />
            </div>
          </div>

          <div className="mission-command-card-value">
            {String(workerCount).padStart(2, "0")}
          </div>

          <div className="mission-command-card-label">
            AI WORKERS
          </div>

          <p>Assigned to missions</p>
        </div>

        <div className="mission-command-card">
          <div className="mission-command-card-top">
            <div className="command-card-icon">
              <CircleDot size={18} />
            </div>
          </div>

          <div className="mission-command-card-value">
            {loading ? "--" : "LIVE"}
          </div>

          <div className="mission-command-card-label">
            SYSTEM STATE
          </div>

          <p>Connected to Mushaf API</p>
        </div>
      </section>

      <section className="missions-toolbar">
        <div className="missions-search">
          <Search size={17} />

          <input
            placeholder="Search missions..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
          />
        </div>

        <div className="missions-view-label">
          <span>SHOWING</span>
          {filteredMissions.length} MISSIONS
        </div>
      </section>

      <CrossDepartmentCollaboration />

      <section className="missions-list">
        <div className="missions-list-header">
          <div>
            <span className="panel-kicker">
              ACTIVE WORK
            </span>

            <h3>Mission Pipeline</h3>
          </div>

          <span className="mission-list-live">
            <span />
            LIVE
          </span>
        </div>

        {loading && (
          <div className="mission-card">
            Loading missions...
          </div>
        )}

        {error && (
          <div className="mission-card">
            <p>Mission operation failed.</p>
            <p>{error}</p>
          </div>
        )}

        {!loading &&
          !error &&
          filteredMissions.length === 0 && (
            <div className="mission-card">
              No missions found.
            </div>
          )}

        {!loading &&
          filteredMissions.map((mission) => {
            const timeline = mission.timeline ?? [];
            const workers = mission.workers ?? [];
            const tasks = mission.tasks ?? [];
            const results = mission.results ?? [];

            const latestTimelineEvent =
              timeline[timeline.length - 1];

            const isOpen =
              openMissionId === mission.mission_id;

            const isExecuting =
              executingMissionId === mission.mission_id;

            const canExecute =
              mission.status !== "running" &&
              mission.status !== "completed" &&
              mission.status !== "partial" &&
              !isExecuting;

            return (
              <article
                className="mission-card"
                key={mission.mission_id}
              >
                <div className="mission-card-identity">
                  <div className="mission-id">
                    {mission.mission_id.slice(0, 8)}
                  </div>

                  <div className="mission-card-title">
                    <h4>{mission.goal}</h4>
                    <p>{mission.objective}</p>
                  </div>
                </div>

                <div className="mission-card-meta">
                  <span
                    className={`mission-status ${
                      statusClass[mission.status]
                    }`}
                  >
                    <span />
                    {statusLabels[mission.status] ||
                      mission.status}
                  </span>
                </div>

                <div className="mission-progress-section">
                  <div className="mission-progress-top">
                    <span>MISSION PROGRESS</span>
                    <strong>{mission.progress}%</strong>
                  </div>

                  <div className="mission-progress-track">
                    <div
                      className="mission-progress-fill"
                      style={{
                        width: `${mission.progress}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="mission-card-footer">
                  <div className="mission-detail">
                    <Bot size={14} />
                    {workers.length} workers
                  </div>

                  <div className="mission-detail">
                    <Clock3 size={14} />
                    {formatTimelineDate(
                      latestTimelineEvent?.timestamp
                    )}
                  </div>

                  <button
                    className="mission-open-button"
                    onClick={() =>
                      setOpenMissionId(
                        isOpen
                          ? null
                          : mission.mission_id
                      )
                    }
                  >
                    {isOpen ? "Close" : "Open"}
                    <ArrowUpRight size={15} />
                  </button>
                </div>

                {isOpen && (
                  <div className="mission-details">
                    <div className="mission-details-header">
                      <div>
                        <span className="panel-kicker">
                          MISSION DETAILS
                        </span>

                        <h4>Execution State</h4>
                      </div>

                      <button
                        className="primary-button"
                        disabled={!canExecute}
                        onClick={() =>
                          handleExecuteMission(
                            mission.mission_id
                          )
                        }
                      >
                        <Play size={15} />

                        {isExecuting
                          ? "Executing..."
                          : mission.status === "completed"
                            ? "Completed"
                            : mission.status === "partial"
                              ? "Partial"
                              : "Execute Mission"}
                      </button>
                    </div>

                    <div className="mission-detail-grid">
                      <div>
                        <span>STATUS</span>
                        <strong>
                          {statusLabels[
                            mission.status
                          ] || mission.status}
                        </strong>
                      </div>

                      <div>
                        <span>PRIORITY</span>
                        <strong>
                          {mission.priority || "High"}
                        </strong>
                      </div>

                      <div>
                        <span>DEADLINE</span>
                        <strong>
                          {mission.deadline || "No deadline"}
                        </strong>
                      </div>

                      <div>
                        <span>PROGRESS</span>
                        <strong>
                          {mission.progress}%
                        </strong>
                      </div>

                      <div>
                        <span>TASKS</span>
                        <strong>{tasks.length}</strong>
                      </div>

                      <div>
                        <span>RESULTS</span>
                        <strong>{results.length}</strong>
                      </div>
                    </div>

                    {mission.project_id && (
                      <div className="mission-details-section">
                        <span className="panel-kicker">
                          PROJECT
                        </span>

                        <div className="mission-result">
                          <strong>
                            {mission.project_id}
                          </strong>

                          <p>
                            Mushaf project workspace
                          </p>

                          <button
                            className="primary-button"
                            onClick={() =>
                              openWorkspace(mission)
                            }
                          >
                            <Folder size={15} />
                            Open Project Workspace
                          </button>
                        </div>
                      </div>
                    )}

                    {tasks.length > 0 && (
                      <div className="mission-details-section">
                        <span className="panel-kicker">
                          TASKS
                        </span>

                        {tasks.map((task) => (
                          <div
                            className="mission-task"
                            key={task.task_id}
                          >
                            <div>
                              <strong>
                                {task.title}
                              </strong>

                              <p>
                                {task.description}
                              </p>
                            </div>

                            <span>
                              {task.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {timeline.length > 0 && (
                      <div className="mission-details-section">
                        <span className="panel-kicker">
                          TIMELINE
                        </span>

                        {timeline
                          .slice()
                          .reverse()
                          .map((event, index) => (
                            <div
                              className="mission-timeline-item"
                              key={`${event.timestamp}-${index}`}
                            >
                              <span>
                                {formatTimelineDate(
                                  event.timestamp
                                )}
                              </span>

                              <strong>
                                {event.event}
                              </strong>
                            </div>
                          ))}
                      </div>
                    )}

                    {results.length > 0 && (
                      <div className="mission-details-section">
                        <span className="panel-kicker">
                          RESULTS
                        </span>

                        {results.map(
                          (result, index) => (
                            <div
                              className="mission-result"
                              key={index}
                            >
                              {result}
                            </div>
                          )
                        )}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
      </section>

      {workspaceMission && (
        <div style={workspaceStyles.overlay}>
          <div style={workspaceStyles.container}>
            <header style={workspaceStyles.header}>
              <div
                style={{
                  minWidth: 0,
                  flex: 1,
                  marginRight: "20px",
                }}
              >
                <div style={workspaceStyles.headerKicker}>
                  MUSHAF / PROJECT WORKSPACE
                </div>

                <h2 style={workspaceStyles.headerTitle}>
                  {workspaceMission.goal}
                </h2>
              </div>

              <button
                style={workspaceStyles.closeButton}
                onClick={() => {
                  setWorkspaceMission(null);
                  setSelectedFile("");
                  setFileContent("");
                  setBuildRequest("");
                  setBuildResult(null);
                  setBuildHistory([]);
                }}
              >
                <X size={15} />
                Close
              </button>
            </header>

            <div style={workspaceStyles.builderBar}>
              <input
                value={buildRequest}
                onChange={(event) =>
                  setBuildRequest(event.target.value)
                }
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !building
                  ) {
                    event.preventDefault();
                    buildProject();
                  }
                }}
                placeholder="Tell Mushaf what to change..."
                style={workspaceStyles.builderInput}
              />

              <button
                onClick={buildProject}
                disabled={
                  building || !buildRequest.trim()
                }
                style={{
                  ...workspaceStyles.builderButton,
                  opacity:
                    building ||
                    !buildRequest.trim()
                      ? 0.5
                      : 1,
                }}
              >
                {building ? "Building..." : "Build & Verify"}
              </button>
            </div>

            {buildHistory.length > 0 && (
              <div
                style={{
                  padding: "10px 16px",
                  borderBottom: "1px solid #20252d",
                  background: "#0b0e12",
                }}
              >
                <div
                  style={{
                    color: "#68717d",
                    fontSize: "9px",
                    letterSpacing: "0.12em",
                    marginBottom: "8px",
                  }}
                >
                  CHANGE REQUESTS
                </div>

                <div
                  style={{
                    display: "grid",
                    gap: "5px",
                  }}
                >
                  {buildHistory.map((item, index) => (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "12px",
                        padding: "8px 10px",
                        border: "1px solid #20252d",
                        borderRadius: "5px",
                        background:
                          index === 0
                            ? "#151a20"
                            : "#0e1116",
                      }}
                    >
                      <div
                        style={{
                          minWidth: 0,
                          flex: 1,
                        }}
                      >
                        <div
                          style={{
                            color: "#c4cbd4",
                            fontSize: "10px",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.request}
                        </div>

                        <div
                          style={{
                            marginTop: "3px",
                            color: "#66717d",
                            fontSize: "9px",
                          }}
                        >
                          {item.timestamp}
                        </div>
                      </div>

                      <span
                        style={{
                          padding: "3px 7px",
                          borderRadius: "4px",
                          background:
                            item.result.execution_status ===
                            "passed"
                              ? "#17301f"
                              : item.result.execution_status ===
                                  "failed"
                                ? "#32191b"
                                : "#272b31",
                          color:
                            item.result.execution_status ===
                            "passed"
                              ? "#8ed6a4"
                              : item.result.execution_status ===
                                  "failed"
                                ? "#e99a9a"
                                : "#aeb5bf",
                          fontSize: "9px",
                          fontWeight: 600,
                        }}
                      >
                        {item.result.execution_status ===
                        "passed"
                          ? "PASSED"
                          : item.result.execution_status ===
                              "failed"
                            ? "FAILED"
                            : "SKIPPED"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {buildResult && (
              <div style={workspaceStyles.buildResult}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    marginBottom: "12px",
                  }}
                >
                  <div>
                    <div
                      style={{
                        color: "#68717d",
                        fontSize: "9px",
                        letterSpacing: "0.12em",
                        marginBottom: "4px",
                      }}
                    >
                      BUILD & VERIFY
                    </div>

                    <strong
                      style={{
                        fontSize: "12px",
                        color: "#dce1e7",
                      }}
                    >
                      {buildResult.summary}
                    </strong>
                  </div>

                  <span
                    style={{
                      padding: "4px 8px",
                      borderRadius: "4px",
                      background:
                        buildResult.execution_status === "passed"
                          ? "#17301f"
                          : buildResult.execution_status === "failed"
                            ? "#32191b"
                            : "#272b31",
                      color:
                        buildResult.execution_status === "passed"
                          ? "#8ed6a4"
                          : buildResult.execution_status === "failed"
                            ? "#e99a9a"
                            : "#aeb5bf",
                      fontSize: "10px",
                      fontWeight: 600,
                    }}
                  >
                    {buildResult.execution_status === "passed"
                      ? "PASSED"
                      : buildResult.execution_status === "failed"
                        ? "FAILED"
                        : "SKIPPED"}
                  </span>
                </div>

                {buildResult.steps?.length > 0 && (
                  <div
                    style={{
                      display: "grid",
                      gap: "5px",
                      marginBottom: "12px",
                    }}
                  >
                    {buildResult.steps.map((step, index) => {
                      const completed =
                        step.status === "completed" ||
                        step.status === "passed";

                      const failed =
                        step.status === "failed";

                      return (
                        <div
                          key={`${step.stage}-${index}`}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "9px",
                            padding: "8px 10px",
                            border: "1px solid #20252d",
                            borderRadius: "5px",
                            background: "#0e1116",
                          }}
                        >
                          <span
                            style={{
                              width: "7px",
                              height: "7px",
                              minWidth: "7px",
                              borderRadius: "50%",
                              background: completed
                                ? "#7fcf96"
                                : failed
                                  ? "#dc8888"
                                  : "#69727e",
                            }}
                          />

                          <span
                            style={{
                              width: "72px",
                              color: "#9da7b4",
                              fontSize: "9px",
                              fontWeight: 600,
                              letterSpacing: "0.08em",
                            }}
                          >
                            {step.stage}
                          </span>

                          <span
                            style={{
                              color: "#7f8995",
                              fontSize: "10px",
                            }}
                          >
                            {step.message}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(3, minmax(0, 1fr))",
                    gap: "6px",
                    marginBottom: "10px",
                  }}
                >
                  <div
                    style={{
                      padding: "8px",
                      border: "1px solid #20252d",
                      borderRadius: "5px",
                      background: "#0e1116",
                    }}
                  >
                    <div
                      style={{
                        color: "#68717d",
                        fontSize: "9px",
                        marginBottom: "4px",
                      }}
                    >
                      BUILD
                    </div>

                    <strong
                      style={{
                        color: "#8ed6a4",
                        fontSize: "10px",
                      }}
                    >
                      ✓ Completed
                    </strong>
                  </div>

                  <div
                    style={{
                      padding: "8px",
                      border: "1px solid #20252d",
                      borderRadius: "5px",
                      background: "#0e1116",
                    }}
                  >
                    <div
                      style={{
                        color: "#68717d",
                        fontSize: "9px",
                        marginBottom: "4px",
                      }}
                    >
                      TEST
                    </div>

                    <strong
                      style={{
                        color:
                          buildResult.execution_status === "passed"
                            ? "#8ed6a4"
                            : buildResult.execution_status === "failed"
                              ? "#e99a9a"
                              : "#aeb5bf",
                        fontSize: "10px",
                      }}
                    >
                      {buildResult.execution_status === "passed"
                        ? "✓ Passed"
                        : buildResult.execution_status === "failed"
                          ? "✗ Failed"
                          : "— Skipped"}
                    </strong>
                  </div>

                  <div
                    style={{
                      padding: "8px",
                      border: "1px solid #20252d",
                      borderRadius: "5px",
                      background: "#0e1116",
                    }}
                  >
                    <div
                      style={{
                        color: "#68717d",
                        fontSize: "9px",
                        marginBottom: "4px",
                      }}
                    >
                      ATTEMPTS
                    </div>

                    <strong
                      style={{
                        color: "#dce1e7",
                        fontSize: "10px",
                      }}
                    >
                      {buildResult.attempts ?? 0}
                    </strong>
                  </div>
                </div>

                {(buildResult.changes || []).length > 0 && (
                  <div style={{ marginBottom: "10px" }}>
                    <div
                      style={{
                        color: "#68717d",
                        fontSize: "9px",
                        letterSpacing: "0.08em",
                        marginBottom: "6px",
                      }}
                    >
                      CHANGED FILES
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "6px",
                      }}
                    >
                      {buildResult.changes.map(
                        (change, index) => (
                          <span
                            key={`${change.file_path}-${index}`}
                            style={{
                              padding: "4px 7px",
                              borderRadius: "4px",
                              background: "#171c22",
                              color: "#9da7b4",
                              fontFamily: "monospace",
                              fontSize: "10px",
                            }}
                          >
                            {change.action} {change.file_path}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                )}

                {buildResult.execution_command && (
                  <div
                    style={{
                      marginBottom: "7px",
                      color: "#8d96a3",
                      fontSize: "10px",
                      fontFamily: "monospace",
                    }}
                  >
                    $ {buildResult.execution_command}
                  </div>
                )}

                <div
                  style={{
                    color: "#68717d",
                    fontSize: "9px",
                    letterSpacing: "0.08em",
                    marginBottom: "6px",
                  }}
                >
                  VALIDATION OUTPUT
                </div>

                <div
                  style={{
                    padding: "9px",
                    borderRadius: "5px",
                    background: "#07090c",
                    border: "1px solid #1d2229",
                    color:
                      buildResult.execution_status === "passed"
                        ? "#aeb9b0"
                        : "#d09a9a",
                    fontFamily: "monospace",
                    fontSize: "10px",
                    lineHeight: 1.6,
                    whiteSpace: "pre-wrap",
                    maxHeight: "180px",
                    overflowY: "auto",
                  }}
                >
                  {buildResult.execution_output ||
                    "No execution output."}
                </div>

                <div
                  style={{
                    marginTop: "8px",
                    paddingTop: "8px",
                    borderTop: "1px solid #20252d",
                    color: "#8f99a5",
                    fontSize: "10px",
                  }}
                >
                  {buildResult.verification}
                </div>
              </div>
            )}

            <ApplicationRuntime
              projectId={workspaceMission.project_id}
            />

            {workspaceLoading ? (
              <div style={workspaceStyles.editorEmpty}>
                Loading project...
              </div>
            ) : (
              <div style={workspaceStyles.body}>
                <aside style={workspaceStyles.sidebar}>
                  <div style={workspaceStyles.sidebarHeader}>
                    <Folder size={15} />
                    PROJECT FILES
                  </div>

                  {projectFiles.length === 0 ? (
                    <div style={workspaceStyles.empty}>
                      No files created yet.
                    </div>
                  ) : (
                    projectFiles.map((file) => {
                      const active =
                        selectedFile === file;

                      return (
                        <button
                          key={file}
                          onClick={() =>
                            openFile(file)
                          }
                          style={{
                            ...workspaceStyles.fileButton,
                            background: active
                              ? "#1b2027"
                              : "transparent",
                            color: active
                              ? "#f2f4f7"
                              : "#aeb5bf",
                          }}
                        >
                          <FileCode2
                            size={14}
                            style={{
                              flexShrink: 0,
                              color: active
                                ? "#aeb8c5"
                                : "#69727e",
                            }}
                          />

                          <span
                            style={{
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {file}
                          </span>
                        </button>
                      );
                    })
                  )}
                </aside>

                <section style={workspaceStyles.editor}>
                  <div
                    style={workspaceStyles.editorHeader}
                  >
                    <span
                      style={workspaceStyles.fileName}
                    >
                      {selectedFile ||
                        "Select a file"}
                    </span>

                    {selectedFile && (
                      <button
                        style={{
                          ...workspaceStyles.saveButton,
                          opacity: saving ? 0.6 : 1,
                        }}
                        onClick={saveFile}
                        disabled={
                          saving || fileLoading
                        }
                      >
                        <Save size={14} />
                        {saving
                          ? "Saving..."
                          : "Save"}
                      </button>
                    )}
                  </div>

                  {fileLoading ? (
                    <div
                      style={
                        workspaceStyles.editorEmpty
                      }
                    >
                      Loading file...
                    </div>
                  ) : selectedFile ? (
                    <textarea
                      value={fileContent}
                      onChange={(event) =>
                        setFileContent(
                          event.target.value
                        )
                      }
                      spellCheck={false}
                      style={workspaceStyles.textarea}
                    />
                  ) : (
                    <div
                      style={
                        workspaceStyles.editorEmpty
                      }
                    >
                      <div
                        style={{
                          textAlign: "center",
                        }}
                      >
                        <FileCode2
                          size={28}
                          strokeWidth={1}
                          style={{
                            marginBottom: "10px",
                            opacity: 0.35,
                          }}
                        />

                        <div>
                          Select a file from the project
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              </div>
            )}
          </div>
        </div>
      )}

      {showCreateModal && (
        <CreateMissionModal
          onClose={() =>
            setShowCreateModal(false)
          }
          onCreate={handleCreateMission}
        />
      )}
    </div>
  );
}

export default Missions;
