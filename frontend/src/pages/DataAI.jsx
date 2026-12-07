import { useState } from "react";
import { ArrowLeft, BarChart3, Bot, Loader2 } from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function DataAI({ onBack }) {
  const [task, setTask] = useState("");
  const [answer, setAnswer] = useState("");
  const [toolsUsed, setToolsUsed] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runAgent() {
    if (!task.trim()) return;

    try {
      setLoading(true);
      setError("");
      setAnswer("");
      setToolsUsed([]);

      const response = await fetch(`${API_URL}/data-ai/run`, {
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
        throw new Error(data.detail || "Data & AI Agent request failed.");
      }

      setAnswer(data.answer || "");
      setToolsUsed(data.tools_used || []);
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
          <span className="page-kicker">Mushaf / DATA & AI</span>
          <h1>Data & AI Agent</h1>
          <p className="page-description">
            Analyze data, run experiments, evaluate results, and generate reports.
          </p>
        </div>

        <div className="topbar-right">
          <div className="live-indicator">
            <span />
            DATA & AI ONLINE
          </div>
        </div>
      </header>

      <section className="workspace-section">
        <div className="panel">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">DATA & AI AGENT</span>
              <h3>Give the agent a task</h3>
            </div>
            <Bot size={22} />
          </div>

          <textarea
            value={task}
            onChange={(event) => setTask(event.target.value)}
            placeholder="Example: Inspect data/sample.csv and report missing values and duplicate rows."
            rows={6}
          />

          <button
            className="primary-button"
            onClick={runAgent}
            disabled={loading || !task.trim()}
          >
            {loading ? (
              <>
                <Loader2 size={15} className="spin" />
                Running Agent...
              </>
            ) : (
              <>
                <BarChart3 size={15} />
                Run Agent
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="empty-state">
            <span>{error}</span>
          </div>
        )}

        {answer && (
          <div className="panel">
            <div className="panel-header">
              <div>
                <span className="panel-kicker">RESULT</span>
                <h3>Agent Response</h3>
              </div>
            </div>

            <div className="agent-answer">{answer}</div>

            {toolsUsed.length > 0 && (
              <div className="agent-tools">
                <span className="panel-kicker">TOOLS USED</span>
                <div>
                  {toolsUsed.map((tool, index) => (
                    <span className="tool-badge" key={`${tool}-${index}`}>
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <button className="secondary-button workspace-back-button" onClick={onBack}>
          <ArrowLeft size={15} />
          Back to Departments
        </button>
      </section>
    </div>
  );
}

export default DataAI;
