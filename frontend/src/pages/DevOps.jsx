import { useEffect, useState } from "react";
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Cloud,
  Hammer,
  Loader2,
  RotateCcw,
  Server,
  ShieldCheck,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

const stages = [
  {
    action: "build",
    title: "Build",
    description: "Validate the project before execution.",
    icon: Hammer,
  },
  {
    action: "test",
    title: "Test",
    description: "Run the available project test suite.",
    icon: CheckCircle2,
  },
  {
    action: "deploy",
    title: "Deploy",
    description: "Deploy to a controlled environment.",
    icon: Cloud,
  },
  {
    action: "monitor",
    title: "Monitor",
    description: "Check service health and runtime status.",
    icon: Activity,
  },
  {
    action: "recover",
    title: "Recover",
    description: "Run the recovery workflow.",
    icon: RotateCcw,
  },
];

function DevOps({ onBack }) {
  const [target, setTarget] = useState("api");
  const [environment, setEnvironment] = useState("staging");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadHistory() {
    try {
      const [deployments, monitor, recovery] = await Promise.all([
        fetch(`${API_URL}/devops/deployments`),
        fetch(`${API_URL}/devops/monitor`),
        fetch(`${API_URL}/devops/recovery`),
      ]);

      const deploymentData = deployments.ok
        ? await deployments.json()
        : [];
      const monitorData = monitor.ok ? await monitor.json() : [];
      const recoveryData = recovery.ok ? await recovery.json() : [];

      setHistory([
        ...deploymentData.map((item) => ({
          action: "deploy",
          status: item.status,
          target: item.environment,
          timestamp: item.timestamp,
        })),
        ...monitorData.map((item) => ({
          action: "monitor",
          status: item.status,
          target: item.target,
          timestamp: item.timestamp,
        })),
        ...recoveryData.map((item) => ({
          action: "recover",
          status: item.status,
          target: item.target,
          timestamp: item.timestamp,
        })),
      ]);
    } catch {
      setHistory([]);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function runAction(action) {
    try {
      setLoading(true);
      setError("");
      setResult(null);

      const response = await fetch(`${API_URL}/devops/run`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action,
          target,
          environment,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "DevOps action failed.");
      }

      setResult(data);
      await loadHistory();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="workspace-page">
      <header className="topbar">
        <div>
          <span className="page-kicker">Mushaf / DEVOPS</span>
          <h1>DevOps</h1>
          <p className="page-description">
            Controlled build, testing, deployment, monitoring, and recovery.
          </p>
        </div>

        <div className="topbar-right">
          <div className="live-indicator">
            <span />
            DEVOPS ONLINE
          </div>
        </div>
      </header>

      <section className="workspace-section">
        <div className="panel">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">DELIVERY PIPELINE</span>
              <h3>DevOps Workflow</h3>
            </div>
            <Server size={22} />
          </div>

          <div className="devops-stage-grid">
            {stages.map((stage) => {
              const Icon = stage.icon;

              return (
                <button
                  className="devops-stage"
                  key={stage.action}
                  onClick={() => runAction(stage.action)}
                  disabled={loading}
                >
                  <div className="devops-stage-icon">
                    <Icon size={20} />
                  </div>

                  <strong>{stage.title}</strong>
                  <span>{stage.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">CONTROLLED EXECUTION</span>
              <h3>Deployment Settings</h3>
            </div>
            <ShieldCheck size={22} />
          </div>

          <div className="security-form-grid">
            <input
              value={target}
              onChange={(event) => setTarget(event.target.value)}
              placeholder="Target"
            />

            <select
              value={environment}
              onChange={(event) => setEnvironment(event.target.value)}
            >
              <option value="development">Development</option>
              <option value="staging">Staging</option>
              <option value="production">Production</option>
            </select>
          </div>

          <p className="page-description">
            Production deployment is held for human approval.
          </p>
        </div>

        {loading && (
          <div className="empty-state">
            <Loader2 size={18} className="spin" />
            <span>Running DevOps action...</span>
          </div>
        )}

        {error && (
          <div className="empty-state">
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="panel">
            <div className="panel-header">
              <div>
                <span className="panel-kicker">EXECUTION RESULT</span>
                <h3>{result.action.toUpperCase()}</h3>
              </div>

              <CheckCircle2 size={22} />
            </div>

            <div className="quality-status">
              {result.status}
            </div>

            <div className="agent-answer">
              <strong>{result.message}</strong>

              {result.details?.map((detail, index) => (
                <div key={`${detail}-${index}`}>{detail}</div>
              ))}
            </div>
          </div>
        )}

        {history.length > 0 && (
          <div className="panel">
            <div className="panel-header">
              <div>
                <span className="panel-kicker">DEVOPS HISTORY</span>
                <h3>Recent Operations</h3>
              </div>
            </div>

            <div className="quality-history">
              {history.map((event, index) => (
                <div
                  className="quality-history-item"
                  key={`${event.action}-${event.timestamp}-${index}`}
                >
                  <div>
                    <strong>
                      {event.action.toUpperCase()} → {event.target}
                    </strong>
                    <span>{event.timestamp}</span>
                  </div>

                  <span className="quality-history-status pass">
                    {event.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          className="secondary-button workspace-back-button"
          onClick={onBack}
        >
          <ArrowLeft size={15} />
          Back to Departments
        </button>
      </section>
    </div>
  );
}

export default DevOps;
