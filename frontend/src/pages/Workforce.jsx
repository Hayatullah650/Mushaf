import { useEffect, useMemo, useState } from "react";

import {
  Activity,
  ArrowUpRight,
  Brain,
  CheckCircle2,
  Cpu,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";


const API_URL = "http://127.0.0.1:8000";


const statusLabels = {
  idle: "Ready",
  working: "Working",
  completed: "Completed",
  blocked: "Blocked",
  failed: "Failed",
};


const statusClass = {
  idle: "worker-status-ready",
  working: "worker-status-working",
  completed: "worker-status-ready",
  blocked: "worker-status-standby",
  failed: "worker-status-standby",
};


function Workforce() {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] =
    useState("All");
  const [statusFilter, setStatusFilter] =
    useState("All");


  async function fetchWorkers() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/workforce`
      );

      if (!response.ok) {
        throw new Error(
          `Failed to fetch workforce: ${response.status}`
        );
      }

      const data = await response.json();

      setWorkers(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
    fetchWorkers();
  }, []);


  const departments = useMemo(() => {
    return [
      "All",
      ...new Set(
        workers.map(
          (worker) => worker.department
        )
      ),
    ];
  }, [workers]);


  const filteredWorkers = workers.filter(
    (worker) => {
      const search = searchTerm
        .toLowerCase()
        .trim();

      const matchesSearch =
        !search ||
        worker.name
          .toLowerCase()
          .includes(search) ||
        worker.department
          .toLowerCase()
          .includes(search) ||
        worker.worker_id
          .toLowerCase()
          .includes(search) ||
        (worker.current_task || "")
          .toLowerCase()
          .includes(search);

      const matchesDepartment =
        departmentFilter === "All" ||
        worker.department ===
          departmentFilter;

      const matchesStatus =
        statusFilter === "All" ||
        worker.status === statusFilter;

      return (
        matchesSearch &&
        matchesDepartment &&
        matchesStatus
      );
    }
  );


  const workingCount = workers.filter(
    (worker) =>
      worker.status === "working"
  ).length;


  const readyCount = workers.filter(
    (worker) =>
      worker.status === "idle"
  ).length;


  const averageLoad =
    workers.length === 0
      ? 0
      : Math.round(
          workers.reduce(
            (total, worker) =>
              total + worker.progress,
            0
          ) / workers.length
        );


  return (
    <div className="workforce-page">

      <header className="topbar">

        <div>
          <span className="page-kicker">
            Mushaf / WORKFORCE
          </span>

          <h1>AI Workforce</h1>

          <p className="page-description">
            Manage the autonomous employees
            powering the Mushaf company.
          </p>
        </div>


        <div className="topbar-right">

          <div className="live-indicator">
            <span />
            WORKFORCE ONLINE
          </div>

          <button className="secondary-button workforce-manage-button">
            <Users size={16} />
            Manage Workforce
          </button>

        </div>

      </header>


      <section className="workforce-command-grid">

        <div className="workforce-command-card workforce-command-main">

          <div className="workforce-card-top">

            <div className="workforce-card-icon">
              <Users size={19} />
            </div>

            <span className="workforce-card-state">
              <span />
              OPERATIONAL
            </span>

          </div>


          <div className="workforce-card-value">
            {String(workers.length).padStart(
              2,
              "0"
            )}
          </div>

          <div className="workforce-card-label">
            AI WORKERS
          </div>

          <p>
            Across the autonomous organization
          </p>

        </div>


        <div className="workforce-command-card">

          <div className="workforce-card-top">

            <div className="workforce-card-icon">
              <Activity size={18} />
            </div>

          </div>


          <div className="workforce-card-value">
            {String(workingCount).padStart(
              2,
              "0"
            )}
          </div>

          <div className="workforce-card-label">
            WORKING
          </div>

          <p>
            Currently executing tasks
          </p>

        </div>


        <div className="workforce-command-card">

          <div className="workforce-card-top">

            <div className="workforce-card-icon">
              <CheckCircle2 size={18} />
            </div>

          </div>


          <div className="workforce-card-value">
            {String(readyCount).padStart(
              2,
              "0"
            )}
          </div>

          <div className="workforce-card-label">
            READY
          </div>

          <p>
            Available for assignment
          </p>

        </div>


        <div className="workforce-command-card">

          <div className="workforce-card-top">

            <div className="workforce-card-icon">
              <Cpu size={18} />
            </div>

          </div>


          <div className="workforce-card-value">
            {averageLoad}%
          </div>

          <div className="workforce-card-label">
            AVG. PROGRESS
          </div>

          <p>
            Current workforce progress
          </p>

        </div>

      </section>


      <section className="workforce-toolbar">

        <div className="workforce-search">

          <Search size={17} />

          <input
            placeholder="Search AI workers..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(
                event.target.value
              )
            }
          />

        </div>


        <select
          className="workforce-filter"
          value={departmentFilter}
          onChange={(event) =>
            setDepartmentFilter(
              event.target.value
            )
          }
        >

          {departments.map(
            (department) => (
              <option
                key={department}
                value={department}
              >
                {department === "All"
                  ? "Department"
                  : department}
              </option>
            )
          )}

        </select>


        <select
          className="workforce-filter"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(
              event.target.value
            )
          }
        >

          <option value="All">
            Status
          </option>

          <option value="idle">
            Ready
          </option>

          <option value="working">
            Working
          </option>

          <option value="completed">
            Completed
          </option>

          <option value="blocked">
            Blocked
          </option>

          <option value="failed">
            Failed
          </option>

        </select>


        <div className="workforce-view-label">

          <span>SHOWING</span>

          {filteredWorkers.length} WORKERS

        </div>

      </section>


      <section className="workforce-section">

        <div className="workforce-section-header">

          <div>

            <span className="panel-kicker">
              AUTONOMOUS EMPLOYEES
            </span>

            <h3>
              Workforce Registry
            </h3>

          </div>


          <div className="workforce-registry-state">

            <ShieldCheck size={15} />

            IDENTITY VERIFIED

          </div>

        </div>


        {loading && (
          <div className="worker-card">
            Loading workforce...
          </div>
        )}


        {error && (
          <div className="worker-card">

            <p>
              Workforce operation failed.
            </p>

            <p>
              {error}
            </p>

          </div>
        )}


        {!loading &&
          !error &&
          filteredWorkers.length === 0 && (
            <div className="worker-card">
              No workers found.
            </div>
          )}


        {!loading &&
          !error &&
          filteredWorkers.length > 0 && (

            <div className="worker-grid">

              {filteredWorkers.map(
                (worker) => {

                  const status =
                    statusLabels[
                      worker.status
                    ] ||
                    worker.status;


                  const latestActivity =
                    worker.activity[
                      worker.activity.length -
                        1
                    ] ||
                    "No activity yet.";


                  const currentTask =
                    worker.current_task ||
                    "No active task";


                  const resultCount =
                    worker.results.length;


                  const latestResult =
                    worker.results.length >
                    0
                      ? worker.results[
                          worker.results
                            .length - 1
                        ].result
                      : "No result recorded yet.";


                  return (

                    <article
                      className="worker-card"
                      key={
                        worker.worker_id
                      }
                    >

                      <div className="worker-card-header">

                        <div className="worker-identity">

                          <div className="worker-avatar">

                            <span>
                              {worker.name
                                .charAt(0)
                                .toUpperCase()}
                            </span>

                            <div
                              className={`worker-presence ${
                                statusClass[
                                  worker.status
                                ]
                              }`}
                            />

                          </div>


                          <div>

                            <div className="worker-name-row">

                              <h4>
                                {worker.name}
                              </h4>

                              <span className="worker-id">
                                {
                                  worker.worker_id
                                }
                              </span>

                            </div>


                            <p>
                              {
                                worker.department
                              }
                            </p>

                          </div>

                        </div>


                        <span
                          className={`worker-status ${
                            statusClass[
                              worker.status
                            ]
                          }`}
                        >

                          <span />

                          {status}

                        </span>

                      </div>


                      <div className="worker-department">

                        <Brain size={14} />

                        {worker.department}

                      </div>


                      <div className="worker-activity">

                        <div className="worker-activity-top">

                          <span>
                            CURRENT ACTIVITY
                          </span>

                          <Sparkles size={13} />

                        </div>


                        <p>

                          {worker.status ===
                          "working"
                            ? currentTask
                            : latestActivity}

                        </p>


                        {worker.status ===
                          "completed" &&
                          worker.results.length >
                            0 && (

                            <small>
                              Latest result:{" "}
                              {latestResult}
                            </small>

                          )}

                      </div>


                      <div className="worker-load">

                        <div className="worker-load-top">

                          <span>
                            PROGRESS
                          </span>

                          <strong>
                            {
                              worker.progress
                            }
                            %
                          </strong>

                        </div>


                        <div className="worker-load-track">

                          <div
                            className="worker-load-fill"
                            style={{
                              width: `${worker.progress}%`,
                            }}
                          />

                        </div>

                      </div>


                      <div className="worker-capabilities">

                        <span>

                          {worker.status ===
                          "working"
                            ? "Active Task"
                            : "Available"}

                        </span>


                        <span>

                          {resultCount}{" "}

                          {resultCount === 1
                            ? "result"
                            : "results"}

                        </span>

                      </div>


                      <div className="worker-card-footer">

                        <div className="worker-task-count">

                          <Zap size={14} />

                          <span>

                            {worker.current_task
                              ? "1 active task"
                              : "No active task"}

                          </span>

                        </div>


                        <button className="worker-open-button">

                          View

                          <ArrowUpRight size={14} />

                        </button>

                      </div>

                    </article>

                  );

                }
              )}

            </div>

          )}

      </section>

    </div>
  );
}


export default Workforce;

