import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Clock3,
  Filter,
  GitBranch,
  ListTodo,
  Search,
  ShieldCheck,
  Timer,
  Users,
  Zap,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

const statusClass = {
  "In Progress": "task-status-progress",
  Queued: "task-status-queued",
  Completed: "task-status-completed",
  Failed: "task-status-failed",
};

const priorityClass = {
  Critical: "task-priority-critical",
  High: "task-priority-high",
  Medium: "task-priority-medium",
};

function Operations() {
  const [tasks, setTasks] = useState([]);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [metrics, setMetrics] = useState({
    total: 0,
    running: 0,
    queued: 0,
    completed: 0,
    failed: 0,
  });
  const [integrity, setIntegrity] = useState({
    status: "UNKNOWN",
    message: "Checking execution integrity.",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [inspectTask, setInspectTask] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");

  async function loadOperations() {
    try {
      const response = await fetch(`${API_URL}/operations/state`);

      if (!response.ok) {
        throw new Error("Failed to load operations state.");
      }

      const data = await response.json();

      const normalizedTasks = (data.tasks || []).map((task) => ({
        ...task,
        status:
          task.status === "running"
            ? "In Progress"
            : task.status === "queued"
              ? "Queued"
              : task.status === "completed"
                ? "Completed"
                : task.status === "failed"
                  ? "Failed"
                  : task.status,
        priority:
          task.priority.charAt(0).toUpperCase() +
          task.priority.slice(1),
      }));

      const normalizedCompleted = (data.completed || []).map((task) => ({
        ...task,
        completed: task.updated || "Recently",
      }));

      setTasks(normalizedTasks);
      setCompletedTasks(normalizedCompleted);
      setMetrics(data.metrics || {});
      setIntegrity(
        data.integrity || {
          status: "UNKNOWN",
          message: "Execution integrity unavailable.",
        }
      );
      setError("");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOperations();

    const interval = setInterval(loadOperations, 5000);

    return () => clearInterval(interval);
  }, []);

  async function executeTask(taskId, action) {
    try {
      setActionLoading(taskId);

      const response = await fetch(`${API_URL}/operations/execute`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          task_id: taskId,
          action,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Task execution failed.");
      }

      await loadOperations();
    } catch (error) {
      setError(error.message);
    } finally {
      setActionLoading("");
    }
  }

  async function inspectTaskDetails(taskId) {
    try {
      const response = await fetch(
        `${API_URL}/operations/task/${taskId}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to inspect task.");
      }

      setInspectTask(data);
    } catch (error) {
      setError(error.message);
    }
  }

  const filteredTasks = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return tasks.filter((task) => {
      const matchesSearch =
        !search ||
        task.id.toLowerCase().includes(search) ||
        task.title.toLowerCase().includes(search) ||
        task.worker.toLowerCase().includes(search) ||
        task.department.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "all" ||
        task.status.toLowerCase() === statusFilter.toLowerCase();

      const matchesDepartment =
        departmentFilter === "all" ||
        task.department === departmentFilter;

      const matchesPriority =
        priorityFilter === "all" ||
        task.priority === priorityFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesDepartment &&
        matchesPriority
      );
    });
  }, [
    tasks,
    searchTerm,
    statusFilter,
    departmentFilter,
    priorityFilter,
  ]);

  const departments = [
    ...new Set(tasks.map((task) => task.department)),
  ];

  const priorities = [
    ...new Set(tasks.map((task) => task.priority)),
  ];

  if (loading) {
    return (
      <div className="operations-page">
        <div className="empty-state">
          <Activity size={20} />
          <span>Loading operations...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="operations-page">
      <header className="topbar">
        <div>
          <span className="page-kicker">Mushaf / OPERATIONS</span>

          <h1>Company Operations</h1>

          <p className="page-description">
            Monitor and coordinate work across the autonomous company.
          </p>
        </div>

        <div className="topbar-right">
          <div className="live-indicator">
            <span />
            OPERATIONS LIVE
          </div>

          <button className="secondary-button operations-control-button">
            <Activity size={16} />
            Control Center
          </button>
        </div>
      </header>

      <section className="operations-command-grid">
        <div className="operations-command-card operations-command-main">
          <div className="operations-card-top">
            <div className="operations-card-icon">
              <ListTodo size={19} />
            </div>

            <span className="operations-card-state">
              <span />
              EXECUTION ACTIVE
            </span>
          </div>

          <div className="operations-card-value">
            {metrics.total ?? 0}
          </div>

          <div className="operations-card-label">ACTIVE TASKS</div>

          <p>Across the autonomous workforce</p>
        </div>

        <div className="operations-command-card">
          <div className="operations-card-top">
            <div className="operations-card-icon">
              <Activity size={18} />
            </div>
          </div>

          <div className="operations-card-value">
            {metrics.running ?? 0}
          </div>

          <div className="operations-card-label">IN PROGRESS</div>

          <p>Currently being executed</p>
        </div>

        <div className="operations-command-card">
          <div className="operations-card-top">
            <div className="operations-card-icon">
              <Clock3 size={18} />
            </div>
          </div>

          <div className="operations-card-value">
            {String(metrics.queued ?? 0).padStart(2, "0")}
          </div>

          <div className="operations-card-label">QUEUED</div>

          <p>Waiting for workforce capacity</p>
        </div>

        <div className="operations-command-card">
          <div className="operations-card-top">
            <div className="operations-card-icon">
              <CheckCircle2 size={18} />
            </div>
          </div>

          <div className="operations-card-value">
            {metrics.total
              ? `${Math.round(
                  ((metrics.completed ?? 0) / metrics.total) * 100
                )}%`
              : "0%"}
          </div>

          <div className="operations-card-label">
            EXECUTION SUCCESS
          </div>

          <p>Tasks completed successfully</p>
        </div>
      </section>

      <section className="operations-toolbar">
        <div className="operations-search">
          <Search size={17} />

          <input
            placeholder="Search tasks, workers, or departments..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <select
          className="operations-filter"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="all">Status</option>
          <option value="In Progress">In Progress</option>
          <option value="Queued">Queued</option>
          <option value="Completed">Completed</option>
          <option value="Failed">Failed</option>
        </select>

        <select
          className="operations-filter"
          value={departmentFilter}
          onChange={(event) =>
            setDepartmentFilter(event.target.value)
          }
        >
          <option value="all">Department</option>

          {departments.map((department) => (
            <option key={department} value={department}>
              {department}
            </option>
          ))}
        </select>

        <select
          className="operations-filter"
          value={priorityFilter}
          onChange={(event) =>
            setPriorityFilter(event.target.value)
          }
        >
          <option value="all">Priority</option>

          {priorities.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>

        <div className="operations-view-label">
          <span>SHOWING</span>
          {filteredTasks.length} ACTIVE TASKS
        </div>
      </section>

      {error && (
        <div className="empty-state">
          <span>{error}</span>
        </div>
      )}

      <section className="operations-layout">
        <div className="operations-main-panel">
          <div className="operations-panel-header">
            <div>
              <span className="panel-kicker">LIVE EXECUTION</span>

              <h3>Task Pipeline</h3>
            </div>

            <div className="operations-live-state">
              <span />
              LIVE
            </div>
          </div>

          <div className="task-list">
            {filteredTasks.map((task) => (
              <article className="task-card" key={task.id}>
                <div className="task-card-top">
                  <div className="task-identity">
                    <span className="task-id">{task.id}</span>

                    <h4>{task.title}</h4>

                    <p>{task.description}</p>
                  </div>

                  <div className="task-status-group">
                    <span
                      className={`task-status ${
                        statusClass[task.status]
                      }`}
                    >
                      <span />
                      {task.status}
                    </span>

                    <span
                      className={`task-priority ${
                        priorityClass[task.priority]
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                </div>

                <div className="task-assignment">
                  <div className="task-worker">
                    <div className="task-worker-avatar">
                      {task.worker.charAt(0)}
                    </div>

                    <div>
                      <span>ASSIGNED WORKER</span>
                      <strong>{task.worker}</strong>
                    </div>
                  </div>

                  <div className="task-department">
                    <GitBranch size={14} />
                    {task.department}
                  </div>

                  <div className="task-duration">
                    <Timer size={14} />
                    {task.duration}
                  </div>

                  <div className="task-updated">
                    Updated {task.updated}
                  </div>
                </div>

                <div className="task-progress">
                  <div className="task-progress-header">
                    <span>EXECUTION PROGRESS</span>

                    <strong>{task.progress}%</strong>
                  </div>

                  <div className="task-progress-track">
                    <div
                      className="task-progress-fill"
                      style={{
                        width: `${task.progress}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="task-card-footer">
                  <div className="task-execution-state">
                    <Bot size={14} />

                    <span>Autonomous execution</span>
                  </div>

                  <div>
                    {task.status === "Queued" && (
                      <button
                        className="task-open-button"
                        disabled={actionLoading === task.id}
                        onClick={() =>
                          executeTask(task.id, "start")
                        }
                      >
                        {actionLoading === task.id
                          ? "Starting..."
                          : "Start"}
                      </button>
                    )}

                    {task.status === "In Progress" && (
                      <button
                        className="task-open-button"
                        disabled={actionLoading === task.id}
                        onClick={() =>
                          executeTask(task.id, "complete")
                        }
                      >
                        {actionLoading === task.id
                          ? "Completing..."
                          : "Complete"}
                      </button>
                    )}

                    <button
                      className="task-open-button"
                      onClick={() =>
                        inspectTaskDetails(task.id)
                      }
                    >
                      Inspect
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filteredTasks.length === 0 && (
            <div className="empty-state">
              <span>No tasks match the current filters.</span>
            </div>
          )}
        </div>

        <aside className="operations-side-panel">
          <div className="operations-side-header">
            <div>
              <span className="panel-kicker">RECENTLY FINISHED</span>

              <h3>Completed Work</h3>
            </div>

            <CheckCircle2 size={17} />
          </div>

          <div className="completed-task-list">
            {completedTasks.map((task) => (
              <div className="completed-task" key={task.id}>
                <div className="completed-task-icon">
                  <CheckCircle2 size={15} />
                </div>

                <div className="completed-task-info">
                  <span>{task.id}</span>

                  <strong>{task.title}</strong>

                  <p>
                    {task.worker} · {task.department}
                  </p>

                  <small>{task.completed}</small>
                </div>
              </div>
            ))}
          </div>

          <div className="operations-integrity">
            <div className="integrity-icon">
              <ShieldCheck size={17} />
            </div>

            <div>
              <strong>Execution Integrity</strong>

              <span>{integrity.message}</span>
            </div>

            <div className="integrity-state">
              <span />
              {integrity.status}
            </div>
          </div>
        </aside>
      </section>

      {inspectTask && (
        <div className="panel" style={{ marginTop: "16px" }}>
          <div className="panel-header">
            <div>
              <span className="panel-kicker">TASK INSPECTION</span>

              <h3>{inspectTask.task.id}</h3>
            </div>

            <button
              className="task-open-button"
              onClick={() => setInspectTask(null)}
            >
              Close
            </button>
          </div>

          <div className="agent-answer">
            <strong>{inspectTask.task.title}</strong>

            <div>{inspectTask.task.description}</div>

            <div>
              Worker: {inspectTask.task.worker}
            </div>

            <div>
              Department: {inspectTask.task.department}
            </div>

            <div>
              Status: {inspectTask.task.status}
            </div>

            <div>
              Priority: {inspectTask.task.priority}
            </div>

            <div>
              Progress: {inspectTask.task.progress}%
            </div>

            <div>
              Execution integrity:{" "}
              {inspectTask.execution_integrity.status}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Operations;
