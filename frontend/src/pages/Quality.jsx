import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  XCircle,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function Quality({ onBack }) {
  const [task, setTask] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadHistory() {
    try {
      const response = await fetch(`${API_URL}/quality/history`);

      if (!response.ok) return;

      const data = await response.json();
      setHistory(Array.isArray(data) ? data : []);
    } catch {
      setHistory([]);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function runQuality() {
    if (!task.trim()) return;

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const response = await fetch(`${API_URL}/quality/run`, {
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
        throw new Error(data.detail || "Quality verification failed.");
      }

      setResult(data);
      setHistory((current) => [data, ...current]);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  const passed = result?.status === "PASS";

  return (
    <div className="workspace-page">
      <header className="topbar">
        <div>
          <span className="page-kicker">Mushaf / QUALITY</span>
          <h1>Quality</h1>
          <p className="page-description">
            Verify company work against requirements and validation checks.
          </p>
        </div>

        <div className="topbar-right">
          <div className="live-indicator">
            <span />
            QUALITY ONLINE
          </div>
        </div>
      </header>

      <section className="workspace-section">
        <div className="panel">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">QUALITY AGENT</span>
              <h3>Submit work for verification</h3>
            </div>
            <ClipboardCheck size={22} />
          </div>

          <textarea
            value={task}
            onChange={(event) => setTask(event.target.value)}
            placeholder="Example: Verify api/product.py against the product requirements and run the relevant tests."
            rows={6}
          />

          <button
            className="primary-button"
            onClick={runQuality}
            disabled={loading || !task.trim()}
          >
            {loading ? (
              <>
                <Loader2 size={15} className="spin" />
                Verifying...
              </>
            ) : (
              <>
                <ClipboardCheck size={15} />
                Verify Work
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="empty-state">
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="panel">
            <div className="panel-header">
              <div>
                <span className="panel-kicker">QUALITY RESULT</span>
                <h3>Verification Result</h3>
              </div>

              {passed ? (
                <CheckCircle2 size={24} />
              ) : (
                <XCircle size={24} />
              )}
            </div>

            <div className={`quality-status ${passed ? "pass" : "fail"}`}>
              {result.status}
            </div>

            <div className="agent-answer">{result.answer}</div>

            {result.tools_used?.length > 0 && (
              <div className="agent-tools">
                <span className="panel-kicker">CHECKS USED</span>
                <div>
                  {result.tools_used.map((tool, index) => (
                    <span className="tool-badge" key={`${tool}-${index}`}>
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {history.length > 0 && (
          <div className="panel">
            <div className="panel-header">
              <div>
                <span className="panel-kicker">QUALITY HISTORY</span>
                <h3>Previous Verification Jobs</h3>
              </div>
            </div>

            <div className="quality-history">
              {history.map((item, index) => (
                <div className="quality-history-item" key={`${item.task}-${index}`}>
                  <div>
                    <strong>{item.task}</strong>
                    <span>{item.tools_used?.join(", ") || "No tools used"}</span>
                  </div>

                  <span
                    className={`quality-history-status ${
                      item.status === "PASS" ? "pass" : "fail"
                    }`}
                  >
                    {item.status}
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

export default Quality;
