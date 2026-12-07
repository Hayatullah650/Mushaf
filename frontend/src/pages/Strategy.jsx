import { useEffect, useState } from "react";
import {
  Target,
  ClipboardList,
  ListChecks,
  GitBranch,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function Strategy() {
  const [strategy, setStrategy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchStrategy() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/strategy`);

        if (response.status === 404) {
          setStrategy(null);
          return;
        }

        if (!response.ok) {
          throw new Error("Failed to load strategy.");
        }

        const data = await response.json();
        setStrategy(data);
      } catch (err) {
        setError(err.message || "Failed to load strategy.");
      } finally {
        setLoading(false);
      }
    }

    fetchStrategy();
  }, []);

  if (loading) {
    return (
      <div className="workspace-page">
        <header className="topbar">
          <div>
            <span className="page-kicker">
              Mushaf / STRATEGY
            </span>

            <h1>Strategy</h1>

            <p className="page-description">
              Business direction, objectives, priorities, and strategic work.
            </p>
          </div>

          <div className="topbar-right">
            <div className="live-indicator">
              <span />
              SYSTEM LIVE
            </div>
          </div>
        </header>

        <section className="workspace-empty">
          <div className="workspace-empty-grid" />

          <div className="workspace-empty-icon">
            <Target size={30} strokeWidth={1.4} />
          </div>

          <span className="workspace-empty-kicker">
            STRATEGY WORKSPACE
          </span>

          <h2>Loading Strategy</h2>

          <p>
            Loading the current strategic state from Mushaf.
          </p>
        </section>
      </div>
    );
  }

  if (error) {
    return (
      <div className="workspace-page">
        <header className="topbar">
          <div>
            <span className="page-kicker">
              Mushaf / STRATEGY
            </span>

            <h1>Strategy</h1>

            <p className="page-description">
              Business direction, objectives, priorities, and strategic work.
            </p>
          </div>

          <div className="topbar-right">
            <div className="live-indicator">
              <span />
              SYSTEM LIVE
            </div>
          </div>
        </header>

        <section className="workspace-empty">
          <div className="workspace-empty-grid" />

          <div className="workspace-empty-icon">
            <AlertCircle size={30} strokeWidth={1.4} />
          </div>

          <span className="workspace-empty-kicker">
            STRATEGY OPERATION FAILED
          </span>

          <h2>Unable to Load Strategy</h2>

          <p>{error}</p>
        </section>
      </div>
    );
  }

  if (!strategy) {
    return (
      <div className="workspace-page">
        <header className="topbar">
          <div>
            <span className="page-kicker">
              Mushaf / STRATEGY
            </span>

            <h1>Strategy</h1>

            <p className="page-description">
              Business direction, objectives, priorities, and strategic work.
            </p>
          </div>

          <div className="topbar-right">
            <div className="live-indicator">
              <span />
              SYSTEM LIVE
            </div>
          </div>
        </header>

        <section className="workspace-empty">
          <div className="workspace-empty-grid" />

          <div className="workspace-empty-icon">
            <Target size={30} strokeWidth={1.4} />
          </div>

          <span className="workspace-empty-kicker">
            STRATEGY WORKSPACE
          </span>

          <h2>No Active Strategy</h2>

          <p>
            Mushaf has not created a strategic plan yet.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="workspace-page">
      <header className="topbar">
        <div>
          <span className="page-kicker">
            Mushaf / STRATEGY
          </span>

          <h1>Strategy</h1>

          <p className="page-description">
            Business direction, objectives, priorities, and strategic work.
          </p>
        </div>

        <div className="topbar-right">
          <div className="live-indicator">
            <span />
            STRATEGY ACTIVE
          </div>
        </div>
      </header>

      <section className="workspace-content">
        <div className="workspace-grid">

          <div className="metric-card">
            <div className="metric-card-icon">
              <Target size={19} />
            </div>

            <span>OBJECTIVES</span>

            <strong>
              {strategy.objectives?.length || 0}
            </strong>
          </div>

          <div className="metric-card">
            <div className="metric-card-icon">
              <ClipboardList size={19} />
            </div>

            <span>PLANS</span>

            <strong>
              {strategy.plans?.length || 0}
            </strong>
          </div>

          <div className="metric-card">
            <div className="metric-card-icon">
              <ListChecks size={19} />
            </div>

            <span>STRATEGY TASKS</span>

            <strong>
              {strategy.tasks?.length || 0}
            </strong>
          </div>

          <div className="metric-card">
            <div className="metric-card-icon">
              <GitBranch size={19} />
            </div>

            <span>DECISIONS</span>

            <strong>
              {strategy.decisions?.length || 0}
            </strong>
          </div>
        </div>

        <section className="workspace-section">
          <div className="section-header">
            <div>
              <span className="section-kicker">
                BUSINESS GOAL
              </span>

              <h2>{strategy.business_goal}</h2>
            </div>

            <span className="status-badge">
              {strategy.status}
            </span>
          </div>
        </section>

        <section className="workspace-section">
          <div className="section-header">
            <div>
              <span className="section-kicker">
                STRATEGIC OBJECTIVES
              </span>

              <h2>Objectives</h2>
            </div>
          </div>

          <div className="strategy-list">
            {strategy.objectives?.map((objective) => (
              <article
                className="strategy-card"
                key={objective.objective_id}
              >
                <div className="strategy-card-icon">
                  <Target size={18} />
                </div>

                <div>
                  <span>
                    PRIORITY {objective.priority}
                  </span>

                  <h3>{objective.title}</h3>

                  <p>{objective.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="workspace-section">
          <div className="section-header">
            <div>
              <span className="section-kicker">
                STRATEGIC PLANS
              </span>

              <h2>Plans & Priorities</h2>
            </div>
          </div>

          <div className="strategy-list">
            {strategy.plans?.map((plan) => (
              <article
                className="strategy-card"
                key={plan.plan_id}
              >
                <div className="strategy-card-icon">
                  <ClipboardList size={18} />
                </div>

                <div>
                  <h3>{plan.title}</h3>

                  <p>{plan.description}</p>

                  {plan.priorities?.length > 0 && (
                    <ol className="priority-list">
                      {plan.priorities.map((priority, index) => (
                        <li key={index}>
                          {priority}
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="workspace-section">
          <div className="section-header">
            <div>
              <span className="section-kicker">
                ACTIVE STRATEGY WORK
              </span>

              <h2>Tasks</h2>
            </div>
          </div>

          <div className="strategy-list">
            {strategy.tasks?.map((task) => (
              <article
                className="strategy-card"
                key={task.task_id}
              >
                <div className="strategy-card-icon">
                  <ListChecks size={18} />
                </div>

                <div>
                  <span>
                    PRIORITY {task.priority} / {task.status}
                  </span>

                  <h3>{task.title}</h3>

                  <p>{task.description}</p>

                  {task.result && (
                    <small>
                      Result: {task.result}
                    </small>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="workspace-section">
          <div className="section-header">
            <div>
              <span className="section-kicker">
                STRATEGIC DECISIONS
              </span>

              <h2>Decisions</h2>
            </div>
          </div>

          <div className="strategy-list">
            {strategy.decisions?.length > 0 ? (
              strategy.decisions.map((decision) => (
                <article
                  className="strategy-card"
                  key={decision.decision_id}
                >
                  <div className="strategy-card-icon">
                    <CheckCircle2 size={18} />
                  </div>

                  <div>
                    <h3>{decision.decision}</h3>

                    <p>{decision.reason}</p>
                  </div>
                </article>
              ))
            ) : (
              <p className="empty-state">
                No strategic decisions recorded yet.
              </p>
            )}
          </div>
        </section>

        <section className="workspace-section">
          <div className="section-header">
            <div>
              <span className="section-kicker">
                STRATEGY RESULTS
              </span>

              <h2>Results</h2>
            </div>
          </div>

          <div className="strategy-results">
            {strategy.results?.length > 0 ? (
              strategy.results.map((result, index) => (
                <article
                  className="result-card"
                  key={index}
                >
                  <CheckCircle2 size={17} />

                  <p>{result}</p>
                </article>
              ))
            ) : (
              <p className="empty-state">
                No strategy results recorded yet.
              </p>
            )}
          </div>
        </section>
      </section>
    </div>
  );
}

export default Strategy;


