import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CircleDot,
  Code2,
  Loader2,
  Network,
  Play,
  ShieldCheck,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";
const STORAGE_KEY = "companyos_active_collaboration";

const stages = [
  ["strategy", "Strategy"],
  ["research", "Research"],
  ["product", "Product"],
  ["engineering", "Engineering"],
  ["data-ai", "Data & AI"],
  ["quality", "Quality"],
  ["security", "Security"],
  ["devops", "DevOps"],
  ["marketing", "Marketing"],
  ["operations", "Operations"],
];

function normalize(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

function CrossDepartmentCollaboration() {
  const [goal, setGoal] = useState(
    "Create an online clothing business"
  );
  const [run, setRun] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadRun(runId) {
    const response = await fetch(
      `${API_URL}/collaboration/${runId}`
    );

    if (!response.ok) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    const data = await response.json();

    setRun(data);

    return data;
  }

  useEffect(() => {
    const savedRunId =
      localStorage.getItem(STORAGE_KEY);

    if (!savedRunId) {
      return;
    }

    loadRun(savedRunId).catch(() => {
      localStorage.removeItem(
        STORAGE_KEY
      );
    });
  }, []);

  useEffect(() => {
    if (
      !run?.run_id ||
      run.status === "completed" ||
      run.status === "failed"
    ) {
      return;
    }

    const timer = setInterval(() => {
      loadRun(run.run_id).catch(
        (err) => {
          setError(err.message);
        }
      );
    }, 1500);

    return () => clearInterval(timer);
  }, [run?.run_id, run?.status]);

  async function startCollaboration() {
    if (!goal.trim()) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      const missionsResponse =
        await fetch(
          `${API_URL}/missions`
        );

      if (!missionsResponse.ok) {
        throw new Error(
          "Could not load Mushaf missions."
        );
      }

      const missions =
        await missionsResponse.json();

      const wantedGoal =
        normalize(goal);

      const existingMission =
        missions.find(
          (mission) =>
            normalize(
              mission.goal || ""
            ) === wantedGoal &&
            mission.status !== "failed"
        );

      const mission =
        existingMission ||
        await createMission();

      const response =
        await fetch(
          `${API_URL}/collaboration/start`,
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              goal: goal.trim(),
              mission_id:
                mission.mission_id ||
                null,
              project_id:
                mission.project_id ||
                null,
            }),
          }
        );

      if (!response.ok) {
        throw new Error(
          `Failed to start collaboration: ${response.status}`
        );
      }

      const data =
        await response.json();

      setRun(data);

      localStorage.setItem(
        STORAGE_KEY,
        data.run_id
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function createMission() {
    const response =
      await fetch(
        `${API_URL}/missions`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            goal: goal.trim(),
          }),
        }
      );

    if (!response.ok) {
      throw new Error(
        `Failed to create mission: ${response.status}`
      );
    }

    return response.json();
  }

  useEffect(() => {
    if (run?.status === "completed") {
      localStorage.removeItem(
        STORAGE_KEY
      );
    }
  }, [run?.status]);

  const completed = useMemo(
    () =>
      new Set(
        run?.completed_departments ||
          []
      ),
    [run]
  );

  return (
    <section
      className="workspace-section"
      style={{ marginTop: 28 }}
    >
      <div
        className="workspace-section-header"
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          gap: 24,
        }}
      >
        <div>
          <div className="page-kicker">
            PHASE 8 / CROSS-DEPARTMENT COLLABORATION
          </div>

          <h2>
            Company Collaboration
          </h2>

          <p
            style={{
              margin: 0,
              maxWidth: 820,
            }}
          >
            One company goal flows through
            the autonomous organization.
            Department results are stored in
            one shared Mushaf state.
          </p>
        </div>

        <Network size={28} />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "minmax(0, 1fr) auto",
          gap: 12,
          marginTop: 18,
        }}
      >
        <input
          className="workspace-input"
          value={goal}
          onChange={(event) =>
            setGoal(event.target.value)
          }
          placeholder="Company goal..."
        />

        <button
          className="primary-button"
          onClick={
            startCollaboration
          }
          disabled={
            loading ||
            run?.status ===
              "running"
          }
          type="button"
        >
          {loading ||
          run?.status ===
            "running" ? (
            <Loader2 size={15} />
          ) : (
            <Play size={15} />
          )}

          {loading
            ? "Starting..."
            : run?.status ===
                "running"
              ? "Running..."
              : "Run Collaboration"}
        </button>
      </div>

      {error && (
        <div
          className="workspace-empty"
          style={{ marginTop: 16 }}
        >
          <strong>
            Collaboration error
          </strong>

          <p>{error}</p>
        </div>
      )}

      {run && (
        <>
          <div
            className="workspace-grid"
            style={{ marginTop: 20 }}
          >
            <div className="metric-card">
              <span className="metric-label">
                STATUS
              </span>

              <strong>
                {run.status}
              </strong>
            </div>

            <div className="metric-card">
              <span className="metric-label">
                PROGRESS
              </span>

              <strong>
                {run.progress}%
              </strong>
            </div>

            <div className="metric-card">
              <span className="metric-label">
                DEPARTMENTS
              </span>

              <strong>
                {
                  run.completed_departments
                    ?.length || 0
                }
                /10
              </strong>
            </div>

            <div className="metric-card">
              <span className="metric-label">
                BUILDER HANDOFF
              </span>

              <strong>
                {run.builder_handoff
                  ?.status === "ready"
                  ? "READY"
                  : "WAITING"}
              </strong>
            </div>
          </div>

          <div
            style={{
              marginTop: 20,
              overflowX: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                minWidth: 1000,
                gap: 8,
                alignItems:
                  "center",
              }}
            >
              {stages.map(
                ([id, name], index) => {
                  const done =
                    completed.has(id);

                  const active =
                    run.current_department ===
                      id &&
                    run.status ===
                      "running";

                  return (
                    <div
                      key={id}
                      style={{
                        display: "flex",
                        alignItems:
                          "center",
                        gap: 8,
                      }}
                    >
                      <div
                        style={{
                          minWidth: 132,
                          padding:
                            "12px 13px",
                          border:
                            "1px solid " +
                            (done ||
                            active
                              ? "rgba(85,231,255,.35)"
                              : "rgba(133,157,190,.15)"),
                          background:
                            done ||
                            active
                              ? "rgba(85,231,255,.06)"
                              : "rgba(255,255,255,.02)",
                        }}
                      >
                        <div
                          style={{
                            display:
                              "flex",
                            alignItems:
                              "center",
                            gap: 7,
                            fontSize:
                              12,
                            fontWeight:
                              700,
                          }}
                        >
                          {done ? (
                            <CheckCircle2
                              size={14}
                            />
                          ) : active ? (
                            <Loader2
                              size={14}
                            />
                          ) : (
                            <CircleDot
                              size={14}
                            />
                          )}

                          {name}
                        </div>

                        <div
                          style={{
                            marginTop: 5,
                            fontSize:
                              9,
                            letterSpacing:
                              ".1em",
                            opacity:
                              0.55,
                          }}
                        >
                          {done
                            ? "COMPLETE"
                            : active
                              ? "WORKING"
                              : "WAITING"}
                        </div>
                      </div>

                      {index <
                        stages.length -
                          1 && (
                        <ArrowRight
                          size={13}
                          style={{
                            opacity:
                              0.35,
                          }}
                        />
                      )}
                    </div>
                  );
                }
              )}
            </div>
          </div>

          <div
            className="workspace-grid"
            style={{ marginTop: 20 }}
          >
            <div
              className="workspace-section"
              style={{ margin: 0 }}
            >
              <div className="workspace-section-header">
                <div>
                  <div className="page-kicker">
                    SHARED PROJECT STATE
                  </div>

                  <h2>
                    Organization Context
                  </h2>
                </div>

                <ShieldCheck
                  size={20}
                />
              </div>

              <div className="strategy-list">
                <div className="strategy-card">
                  <strong>
                    Goal
                  </strong>

                  <p>
                    {run.project_state
                      ?.goal}
                  </p>
                </div>

                <div className="strategy-card">
                  <strong>
                    Current Owner
                  </strong>

                  <p>
                    {run.project_state
                      ?.current_owner ||
                      "Mushaf"}
                  </p>
                </div>

                <div className="strategy-card">
                  <strong>
                    Next Department
                  </strong>

                  <p>
                    {run.project_state
                      ?.next_department ||
                      "Complete"}
                  </p>
                </div>

                <div className="strategy-card">
                  <strong>
                    Handoffs
                  </strong>

                  <p>
                    {run.results
                      ?.length || 0}{" "}
                    department results
                    stored
                  </p>
                </div>
              </div>
            </div>

            <div
              className="workspace-section"
              style={{ margin: 0 }}
            >
              <div className="workspace-section-header">
                <div>
                  <div className="page-kicker">
                    SOFTWARE BUILDER
                  </div>

                  <h2>
                    Engineering Handoff
                  </h2>
                </div>

                <Code2
                  size={20}
                />
              </div>

              <div className="strategy-list">
                <div className="strategy-card">
                  <strong>
                    {run.builder_handoff
                      ?.status ===
                    "ready"
                      ? "READY FOR SOFTWARE BUILDER"
                      : "Waiting for Engineering"}
                  </strong>

                  <p>
                    {run.builder_handoff
                      ?.status ===
                    "ready"
                      ? "The complete shared project state and Engineering output are ready for the existing Software Builder."
                      : "Engineering must complete before the builder handoff is created."}
                  </p>

                  {run.builder_handoff
                    ?.project_id && (
                    <div className="workspace-status-line">
                      Project:{" "}
                      {
                        run
                          .builder_handoff
                          .project_id
                      }
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {run.results?.length >
            0 && (
            <div
              className="workspace-section"
              style={{
                marginTop: 20,
              }}
            >
              <div className="workspace-section-header">
                <div>
                  <div className="page-kicker">
                    DEPARTMENT RESULTS
                  </div>

                  <h2>
                    Latest Handoffs
                  </h2>
                </div>
              </div>

              <div className="strategy-list">
                {run.results
                  .slice()
                  .reverse()
                  .map(
                    (result) => (
                      <div
                        className="strategy-card"
                        key={
                          result.result_id
                        }
                      >
                        <strong>
                          {
                            result.department
                          }
                        </strong>

                        <p>
                          {
                            result.summary
                          }
                        </p>

                        <div className="workspace-status-line">
                          {
                            result.handoff
                          }
                        </div>
                      </div>
                    )
                  )}
              </div>
            </div>
          )}

          {run.status ===
            "completed" && (
            <div
              className="workspace-section"
              style={{
                marginTop: 20,
              }}
            >
              <div className="strategy-card">
                <strong>
                  PHASE 8 COMPLETE
                </strong>

                <p>
                  All 10 departments
                  completed their
                  work, shared their
                  results, and passed
                  the final state to
                  the Software Builder
                  handoff.
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default CrossDepartmentCollaboration;
