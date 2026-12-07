import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Megaphone,
  Search,
  Users,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

const stages = [
  {
    title: "Research",
    description: "Research the market goal using approved information.",
    icon: Search,
  },
  {
    title: "Audience",
    description: "Define the target audience.",
    icon: Users,
  },
  {
    title: "Campaign",
    description: "Create the campaign direction.",
    icon: Megaphone,
  },
  {
    title: "Content",
    description: "Create approved marketing content.",
    icon: FileText,
  },
  {
    title: "Review",
    description: "Review content against approved information.",
    icon: CheckCircle2,
  },
];

function Marketing({ onBack }) {
  const [marketGoal, setMarketGoal] = useState("");
  const [audience, setAudience] = useState("General audience");
  const [companyKnowledge, setCompanyKnowledge] = useState("");
  const [approvedInformation, setApprovedInformation] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runMarketing() {
    try {
      setLoading(true);
      setError("");
      setResult(null);

      const response = await fetch(`${API_URL}/marketing/run`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          market_goal: marketGoal,
          company_knowledge: companyKnowledge,
          approved_information: approvedInformation,
          audience,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Marketing workflow failed.");
      }

      setResult(data);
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
          <span className="page-kicker">Mushaf / MARKETING</span>
          <h1>Marketing</h1>
          <p className="page-description">
            Research, audience, campaigns, content, and controlled review.
          </p>
        </div>

        <div className="topbar-right">
          <div className="live-indicator">
            <span />
            MARKETING ONLINE
          </div>
        </div>
      </header>

      <section className="workspace-section">
        <div className="panel">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">MARKETING WORKFLOW</span>
              <h3>Market Goal → Review</h3>
            </div>
          </div>

          <div className="devops-stage-grid">
            {stages.map((stage) => {
              const Icon = stage.icon;

              return (
                <div className="devops-stage" key={stage.title}>
                  <div className="devops-stage-icon">
                    <Icon size={20} />
                  </div>

                  <strong>{stage.title}</strong>
                  <span>{stage.description}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">MARKETING INPUT</span>
              <h3>Campaign Request</h3>
            </div>
          </div>

          <div className="security-form-grid">
            <input
              value={marketGoal}
              onChange={(event) => setMarketGoal(event.target.value)}
              placeholder="Market goal"
            />

            <input
              value={audience}
              onChange={(event) => setAudience(event.target.value)}
              placeholder="Target audience"
            />
          </div>

          <textarea
            value={companyKnowledge}
            onChange={(event) => setCompanyKnowledge(event.target.value)}
            placeholder="Company knowledge"
            rows={5}
          />

          <textarea
            value={approvedInformation}
            onChange={(event) => setApprovedInformation(event.target.value)}
            placeholder="Approved information"
            rows={5}
          />

          <button
            className="primary-button"
            onClick={runMarketing}
            disabled={
              loading ||
              !marketGoal ||
              !companyKnowledge ||
              !approvedInformation
            }
          >
            {loading ? "Running Marketing..." : "Run Marketing Workflow"}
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
                <span className="panel-kicker">MARKETING RESULT</span>
                <h3>{result.market_goal}</h3>
              </div>

              <CheckCircle2 size={22} />
            </div>

            <div className="quality-status">{result.status}</div>

            <div className="agent-answer">
              <strong>Research</strong>
              <div>{result.research}</div>

              <strong>Audience</strong>
              <div>{result.audience}</div>

              <strong>Campaign</strong>
              <div>{result.campaign}</div>

              <strong>Content</strong>
              <div>{result.content}</div>

              <strong>Review</strong>
              <div>{result.review}</div>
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

export default Marketing;

