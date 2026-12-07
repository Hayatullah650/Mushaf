import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Bot,
  Bug,
  CheckCircle2,
  Cloud,
  Database,
  Lock,
  Megaphone,
  RefreshCw,
  Server,
  Shield,
  TestTube2,
  Users,
  Zap,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

const departmentConfig = {
  "data-ai": {
    icon: Database,
    kicker: "DATA & AI",
    title: "Data & AI Department",
    description:
      "Build data pipelines, analytics, ML systems, and LLM systems.",
  },
  quality: {
    icon: TestTube2,
    kicker: "QUALITY",
    title: "Quality Department",
    description:
      "Test systems, validate outputs, and enforce quality gates.",
  },
  security: {
    icon: Shield,
    kicker: "SECURITY",
    title: "Security Department",
    description:
      "Analyze security risks, permissions, and vulnerabilities.",
  },
  devops: {
    icon: Cloud,
    kicker: "DEVOPS",
    title: "DevOps Department",
    description:
      "Manage builds, deployments, infrastructure, and monitoring.",
  },
  marketing: {
    icon: Megaphone,
    kicker: "MARKETING",
    title: "Marketing Department",
    description:
      "Plan campaigns, create content, and analyze marketing performance.",
  },
};

const workerIcons = {
  "Data Worker": Database,
  "ML Worker": BarChart3,
  "LLM Worker": Bot,
  "Test Worker": TestTube2,
  "Validation Worker": CheckCircle2,
  "Quality Gate Worker": Shield,
  "Security Analysis Worker": Shield,
  "Permissions Worker": Lock,
  "Vulnerability Worker": Bug,
  "Build Worker": Server,
  "Deployment Worker": Cloud,
  "Monitoring Worker": Activity,
  "Marketing Strategy Worker": Megaphone,
  "Content Worker": Bot,
  "Marketing Analytics Worker": BarChart3,
};

const statusLabels = {
  idle: "Ready",
  working: "Working",
  completed: "Completed",
};

function DepartmentRuntime({ departmentId, onBack }) {
  const config = departmentConfig[departmentId];

  const [department, setDepartment] = useState(null);
  const [task, setTask] = useState("");
  const [loading, setLoading] = useState(true);
  const [delegating, setDelegating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadDepartment(showRefresh = false) {
    try {
      if (showRefresh) {
        setRefreshing(true);
      }

      const response = await fetch(
        `${API_URL}/department-runtime/${departmentId}`
      );

      if (!response.ok) {
        throw new Error(
          `Failed to load department: ${response.status}`
        );
      }

      const data = await response.json();

      setDepartment(data);
      setError("");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadDepartment();

    const interval = setInterval(() => {
      loadDepartment();
    }, 3000);

    return () => clearInterval(interval);
  }, [departmentId]);

  async function delegateTask(event) {
    event.preventDefault();

    if (!task.trim()) {
      return;
    }

    try {
      setDelegating(true);
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/department-runtime/${departmentId}/delegate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            task: task.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Task delegation failed."
        );
      }

      if (data.status === "unassigned") {
        setError(data.message);
        return;
      }

      setMessage(
        `${data.assignment.worker_name} received the task.`
      );

      setTask("");
      await loadDepartment();
    } catch (error) {
      setError(error.message);
    } finally {
      setDelegating(false);
    }
  }

  const workers = department?.workers || [];
  const assignments = department?.assignments || [];

  const workingCount = useMemo(
    () =>
      workers.filter(
        (worker) => worker.status === "working"
      ).length,
    [workers]
  );

  const readyCount = useMemo(
    () =>
      workers.filter(
        (worker) =>
          worker.status === "idle" ||
          worker.status === "completed"
      ).length,
    [workers]
  );

  if (!config) {
    return null;
  }

  const Icon = config.icon;

  if (loading) {
    return (
      <div className="engineering-loading">
        Loading department...
      </div>
    );
  }

  return (
    <div className="engineering-page">
      <header className="engineering-topbar">
        <div className="engineering-heading">
          <div className="engineering-kicker">
            MUSHAF / {config.kicker}
          </div>

          <div className="engineering-title-row">
            <div className="engineering-title-icon">
              <Icon size={22} />
            </div>

            <div>
              <h1>{config.title}</h1>
              <p>{config.description}</p>
            </div>
          </div>
        </div>

        <div className="engineering-top-actions">
          <div className="engineering-live">
            <span />
            DEPARTMENT ONLINE
          </div>

          <button
            className="engineering-refresh"
            onClick={() => loadDepartment(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={14}
              className={refreshing ? "spin" : ""}
            />
            Refresh
          </button>
        </div>
      </header>

      <section className="engineering-stats">
        <div className="engineering-stat-card">
          <div className="engineering-stat-icon">
            <Users size={18} />
          </div>

          <div>
            <strong>{workers.length}</strong>
            <span>AI Workers</span>
          </div>
        </div>

        <div className="engineering-stat-card">
          <div className="engineering-stat-icon">
            <Activity size={18} />
          </div>

          <div>
            <strong>{workingCount}</strong>
            <span>Working</span>
          </div>
        </div>

        <div className="engineering-stat-card">
          <div className="engineering-stat-icon">
            <CheckCircle2 size={18} />
          </div>

          <div>
            <strong>{readyCount}</strong>
            <span>Ready</span>
          </div>
        </div>

        <div className="engineering-stat-card">
          <div className="engineering-stat-icon">
            <Zap size={18} />
          </div>

          <div>
            <strong>{assignments.length}</strong>
            <span>Assignments</span>
          </div>
        </div>
      </section>

      <section className="engineering-layout">
        <div className="engineering-main">
          <article className="engineering-manager-card">
            <div className="engineering-manager-top">
              <div className="engineering-manager-icon">
                <Bot size={22} />
              </div>

              <div>
                <div className="engineering-card-kicker">
                  DEPARTMENT MANAGER
                </div>

                <h2>
                  {department.manager}
                </h2>

                <p>
                  Delegates work to the most relevant specialized worker.
                </p>
              </div>

              <div className="engineering-manager-status">
                <span />
                ACTIVE
              </div>
            </div>

            <form
              className="engineering-delegate-form"
              onSubmit={delegateTask}
            >
              <div className="engineering-input-label">
                ASSIGN A TASK
              </div>

              <div className="engineering-input-row">
                <input
                  value={task}
                  onChange={(event) =>
                    setTask(event.target.value)
                  }
                  placeholder={`Example: Create a ${department.name} workflow`}
                />

                <button
                  type="submit"
                  disabled={
                    delegating || !task.trim()
                  }
                  className="engineering-delegate-button"
                >
                  {delegating ? (
                    "Delegating..."
                  ) : (
                    <>
                      <Zap size={15} />
                      Delegate
                    </>
                  )}
                </button>
              </div>
            </form>

            {message && (
              <div className="engineering-success">
                <CheckCircle2 size={15} />
                {message}
              </div>
            )}

            {error && (
              <div className="engineering-error">
                {error}
              </div>
            )}
          </article>

          <section className="engineering-section">
            <div className="engineering-section-heading">
              <div>
                <div className="engineering-card-kicker">
                  DEPARTMENT WORKFORCE
                </div>

                <h2>Specialized Workers</h2>
              </div>

              <span>
                {workers.length} registered
              </span>
            </div>

            <div className="engineering-worker-grid">
              {workers.map((worker) => {
                const WorkerIcon =
                  workerIcons[worker.name] || Bot;

                return (
                  <article
                    className="engineering-worker-card"
                    key={worker.worker_id}
                  >
                    <div className="engineering-worker-top">
                      <div className="engineering-worker-icon">
                        <WorkerIcon size={19} />
                      </div>

                      <div
                        className={`engineering-worker-status ${worker.status}`}
                      >
                        <span />
                        {statusLabels[worker.status] ||
                          worker.status}
                      </div>
                    </div>

                    <div className="engineering-worker-body">
                      <h3>{worker.name}</h3>
                      <p>{worker.role}</p>

                      <div className="engineering-worker-id">
                        {worker.worker_id}
                      </div>
                    </div>

                    <div className="engineering-task-box">
                      <span>CURRENT TASK</span>

                      <strong>
                        {worker.current_task ||
                          "No task assigned"}
                      </strong>
                    </div>

                    <div className="engineering-progress">
                      <div className="engineering-progress-label">
                        <span>Progress</span>
                        <strong>
                          {worker.progress}%
                        </strong>
                      </div>

                      <div className="engineering-progress-track">
                        <div
                          className="engineering-progress-fill"
                          style={{
                            width: `${worker.progress}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="engineering-worker-footer">
                      <span>
                        {worker.activity?.length || 0} activities
                      </span>

                      <span>
                        {worker.results?.length || 0} results
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="engineering-sidebar-panel">
          <div className="engineering-section-heading compact">
            <div>
              <div className="engineering-card-kicker">
                DELEGATION FLOW
              </div>

              <h2>Recent Assignments</h2>
            </div>
          </div>

          {assignments.length === 0 ? (
            <div className="engineering-empty">
              <span>No assignments yet</span>
            </div>
          ) : (
            <div className="engineering-assignment-list">
              {[...assignments]
                .reverse()
                .map((assignment) => (
                  <div
                    className="engineering-assignment"
                    key={assignment.assignment_id}
                  >
                    <div className="engineering-assignment-line">
                      <div className="engineering-assignment-dot">
                        <Activity size={13} />
                      </div>

                      <div>
                        <strong>
                          {assignment.worker_name}
                        </strong>

                        <span>
                          {assignment.status}
                        </span>
                      </div>
                    </div>

                    <p>{assignment.task}</p>

                    <small>
                      {assignment.assignment_id}
                    </small>
                  </div>
                ))}
            </div>
          )}

          <button
            className="engineering-back-button"
            onClick={onBack}
          >
            <ArrowLeft size={15} />
            Back to Departments
          </button>
        </aside>
      </section>
    </div>
  );
}

export default DepartmentRuntime;
