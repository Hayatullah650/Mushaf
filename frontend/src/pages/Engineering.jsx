import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowLeft,
  Bot,
  Bug,
  CheckCircle2,
  Code2,
  Database,
  GitBranch,
  Loader2,
  RefreshCw,
  Server,
  TestTube2,
  Users,
  Zap,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

const workerIcons = {
  "Frontend Worker": Code2,
  "Backend Worker": Server,
  "Database Worker": Database,
  "Testing Worker": TestTube2,
  "Debugging Worker": Bug,
};

const statusLabels = {
  idle: "Ready",
  working: "Working",
  completed: "Completed",
  blocked: "Blocked",
  failed: "Failed",
};

function Engineering({ onBack }) {
  const [engineering, setEngineering] = useState(null);
  const [task, setTask] = useState("");
  const [loading, setLoading] = useState(true);
  const [delegating, setDelegating] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadEngineering(showLoader = false) {
    try {
      if (showLoader) {
        setRefreshing(true);
      }

      setError("");

      const response = await fetch(`${API_URL}/engineering`);

      if (!response.ok) {
        throw new Error(
          `Failed to load Engineering: ${response.status}`
        );
      }

      const data = await response.json();
      setEngineering(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadEngineering();

    const interval = setInterval(() => {
      loadEngineering();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  async function delegateTask(event) {
    event.preventDefault();

    if (!task.trim()) {
      return;
    }

    try {
      setDelegating(true);
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/engineering/delegate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          task: task.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Failed to delegate Engineering task."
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
      await loadEngineering();
    } catch (error) {
      setError(error.message);
    } finally {
      setDelegating(false);
    }
  }

  const workers = engineering?.workers || [];
  const assignments = engineering?.assignments || [];

  const workingWorkers = useMemo(
    () => workers.filter((worker) => worker.status === "working"),
    [workers]
  );

  const readyWorkers = useMemo(
    () => workers.filter((worker) => worker.status === "idle"),
    [workers]
  );

  if (loading) {
    return (
      <div className="engineering-page">
        <div className="engineering-loading">
          <Loader2 size={22} className="spin" />
          <span>Loading Engineering Department...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="engineering-page">
      <header className="engineering-topbar">
        <div className="engineering-heading">
          <div className="engineering-kicker">
            MUSHAF / ENGINEERING
          </div>

          <div className="engineering-title-row">
            <div className="engineering-title-icon">
              <Code2 size={22} />
            </div>

            <div>
              <h1>Engineering Department</h1>
              <p>
                Coordinate specialized AI engineering workers through
                the Engineering Manager.
              </p>
            </div>
          </div>
        </div>

        <div className="engineering-top-actions">
          <div className="engineering-live">
            <span />
            ENGINEERING ONLINE
          </div>

          <button
            className="engineering-refresh"
            onClick={() => loadEngineering(true)}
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
            <strong>{workingWorkers.length}</strong>
            <span>Working</span>
          </div>
        </div>

        <div className="engineering-stat-card">
          <div className="engineering-stat-icon">
            <CheckCircle2 size={18} />
          </div>
          <div>
            <strong>{readyWorkers.length}</strong>
            <span>Ready</span>
          </div>
        </div>

        <div className="engineering-stat-card">
          <div className="engineering-stat-icon">
            <GitBranch size={18} />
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
            <div className="engineering-card-glow" />

            <div className="engineering-manager-top">
              <div className="engineering-manager-icon">
                <Bot size={22} />
              </div>

              <div>
                <div className="engineering-card-kicker">
                  DEPARTMENT MANAGER
                </div>
                <h2>Engineering Manager</h2>
                <p>
                  Delegates Engineering work to the most relevant
                  specialized worker.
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
                  onChange={(event) => setTask(event.target.value)}
                  placeholder="Example: Fix the customer login API error"
                />

                <button
                  type="submit"
                  disabled={delegating || !task.trim()}
                  className="engineering-delegate-button"
                >
                  {delegating ? (
                    <>
                      <Loader2 size={15} className="spin" />
                      Delegating
                    </>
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
                  ENGINEERING WORKFORCE
                </div>
                <h2>Specialized Workers</h2>
              </div>

              <span>{workers.length} registered</span>
            </div>

            <div className="engineering-worker-grid">
              {workers.map((worker) => {
                const Icon = workerIcons[worker.name] || Bot;
                const status = statusLabels[worker.status] || worker.status;

                return (
                  <article
                    className="engineering-worker-card"
                    key={worker.worker_id}
                  >
                    <div className="engineering-worker-top">
                      <div className="engineering-worker-icon">
                        <Icon size={19} />
                      </div>

                      <div
                        className={`engineering-worker-status ${worker.status}`}
                      >
                        <span />
                        {status}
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
                        {worker.current_task || "No task assigned"}
                      </strong>
                    </div>

                    <div className="engineering-progress">
                      <div className="engineering-progress-label">
                        <span>Progress</span>
                        <strong>{worker.progress}%</strong>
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
              <GitBranch size={20} />
              <span>No assignments yet</span>
            </div>
          ) : (
            <div className="engineering-assignment-list">
              {[...assignments].reverse().map((assignment) => (
                <div
                  className="engineering-assignment"
                  key={assignment.assignment_id}
                >
                  <div className="engineering-assignment-line">
                    <div className="engineering-assignment-dot">
                      <Activity size={13} />
                    </div>

                    <div>
                      <strong>{assignment.worker_name}</strong>
                      <span>{assignment.status}</span>
                    </div>
                  </div>

                  <p>{assignment.task}</p>

                  <small>{assignment.assignment_id}</small>
                </div>
              ))}
            </div>
          )}

          <div className="engineering-flow">
            <div className="engineering-flow-step active">
              <span>01</span>
              <div>
                <strong>Manager receives task</strong>
                <p>Engineering request enters the department.</p>
              </div>
            </div>

            <div className="engineering-flow-line" />

            <div className="engineering-flow-step">
              <span>02</span>
              <div>
                <strong>Worker selected</strong>
                <p>Manager matches task to capabilities.</p>
              </div>
            </div>

            <div className="engineering-flow-line" />

            <div className="engineering-flow-step">
              <span>03</span>
              <div>
                <strong>Task assigned</strong>
                <p>Worker receives and tracks the assignment.</p>
              </div>
            </div>
          </div>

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

export default Engineering;
