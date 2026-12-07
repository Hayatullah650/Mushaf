import { useEffect, useState } from "react";

const API_BASE = "http://127.0.0.1:8000";

function Research() {
  const [researchHistory, setResearchHistory] = useState([]);
  const [collections, setCollections] = useState([]);

  const [goal, setGoal] = useState("");
  const [collectionId, setCollectionId] = useState("");

  const [currentResearch, setCurrentResearch] = useState(null);

  const [loading, setLoading] = useState(true);
  const [researching, setResearching] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [researchResponse, collectionsResponse] =
        await Promise.all([
          fetch(`${API_BASE}/research`),
          fetch(`${API_BASE}/knowledge/collections`),
        ]);

      if (!researchResponse.ok) {
        throw new Error("Failed to load research history.");
      }

      if (!collectionsResponse.ok) {
        throw new Error("Failed to load knowledge collections.");
      }

      const researchData =
        await researchResponse.json();

      const collectionData =
        await collectionsResponse.json();

      setResearchHistory(researchData);
      setCollections(collectionData);

      if (researchData.length > 0) {
        setCurrentResearch(
          researchData[researchData.length - 1]
        );
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function runResearch(event) {
    event.preventDefault();

    if (!goal.trim()) {
      return;
    }

    try {
      setResearching(true);
      setError("");

      const response = await fetch(
        `${API_BASE}/research`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            goal,
            collection_id: collectionId || null,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Research execution failed.");
      }

      const research = await response.json();

      setCurrentResearch(research);

      setResearchHistory((current) => [
        ...current,
        research,
      ]);
    } catch (error) {
      setError(error.message);
    } finally {
      setResearching(false);
    }
  }

  return (
    <div className="workspace-page">
      <div className="topbar">
        <div>
          <div className="page-kicker">
            Mushaf / RESEARCH
          </div>

          <h1>Research</h1>

          <p className="page-description">
            Research goals using Mushaf's knowledge,
            evidence, and analysis pipeline.
          </p>
        </div>

        <div className="topbar-right">
          <div className="live-indicator">
            <span></span>
            Research Online
          </div>
        </div>
      </div>

      {error && (
        <div className="workspace-section">
          <div className="workspace-empty">
            <strong>Something went wrong</strong>
            <p>{error}</p>
          </div>
        </div>
      )}

      <div className="workspace-grid">
        <div className="metric-card">
          <span className="metric-label">
            Research Runs
          </span>
          <strong>{researchHistory.length}</strong>
        </div>

        <div className="metric-card">
          <span className="metric-label">
            Evidence
          </span>
          <strong>
            {currentResearch?.evidence?.length || 0}
          </strong>
        </div>

        <div className="metric-card">
          <span className="metric-label">
            Findings
          </span>
          <strong>
            {currentResearch?.analysis?.key_findings
              ?.length || 0}
          </strong>
        </div>

        <div className="metric-card">
          <span className="metric-label">
            Status
          </span>
          <strong>
            {currentResearch?.status || "Ready"}
          </strong>
        </div>
      </div>

      <section className="workspace-section">
        <div className="workspace-section-header">
          <div>
            <div className="page-kicker">
              RESEARCH WORKFLOW
            </div>

            <h2>Start Research</h2>

            <p>
              Mushaf will retrieve relevant knowledge,
              analyze the evidence, and produce a research
              result.
            </p>
          </div>
        </div>

        <form onSubmit={runResearch}>
          <textarea
            className="workspace-textarea"
            value={goal}
            onChange={(event) =>
              setGoal(event.target.value)
            }
            placeholder="What do you want Mushaf to research?"
            rows={5}
          />

          <select
            className="workspace-input"
            value={collectionId}
            onChange={(event) =>
              setCollectionId(event.target.value)
            }
          >
            <option value="">
              Search all knowledge
            </option>

            {collections.map((collection) => (
              <option
                key={collection.collection_id}
                value={collection.collection_id}
              >
                {collection.name}
              </option>
            ))}
          </select>

          <button
            className="secondary-button"
            type="submit"
            disabled={researching}
          >
            {researching
              ? "Researching..."
              : "Run Research"}
          </button>
        </form>
      </section>

      {loading ? (
        <section className="workspace-section">
          <div className="workspace-empty">
            <p>Loading research...</p>
          </div>
        </section>
      ) : currentResearch ? (
        <>
          <section className="workspace-section">
            <div className="workspace-section-header">
              <div>
                <div className="page-kicker">
                  RESEARCH GOAL
                </div>

                <h2>{currentResearch.goal}</h2>

                <div className="workspace-status-line">
                  Status: {currentResearch.status}
                  {" · "}
                  Confidence:{" "}
                  {currentResearch.result?.confidence ||
                    "unknown"}
                </div>
              </div>
            </div>
          </section>

          <div className="workspace-grid">
            <section className="workspace-section">
              <div className="workspace-section-header">
                <div>
                  <div className="page-kicker">
                    EVIDENCE
                  </div>

                  <h2>
                    Retrieved Evidence
                  </h2>
                </div>
              </div>

              {currentResearch.evidence.length === 0 ? (
                <div className="workspace-empty">
                  <p>
                    No relevant evidence was found.
                  </p>
                </div>
              ) : (
                <div className="strategy-list">
                  {currentResearch.evidence.map(
                    (item) => (
                      <div
                        className="strategy-card"
                        key={item.evidence_id}
                      >
                        <strong>
                          {item.source_id}
                        </strong>

                        <p>{item.content}</p>

                        <div className="workspace-status-line">
                          {item.relevance}
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}
            </section>

            <section className="workspace-section">
              <div className="workspace-section-header">
                <div>
                  <div className="page-kicker">
                    ANALYSIS
                  </div>

                  <h2>Research Analysis</h2>
                </div>
              </div>

              {currentResearch.analysis ? (
                <>
                  <div className="strategy-card">
                    <strong>Summary</strong>

                    <p>
                      {
                        currentResearch.analysis
                          .summary
                      }
                    </p>
                  </div>

                  <div className="strategy-list">
                    {currentResearch.analysis.key_findings.map(
                      (finding, index) => (
                        <div
                          className="strategy-card"
                          key={index}
                        >
                          <strong>
                            Finding {index + 1}
                          </strong>

                          <p>{finding}</p>
                        </div>
                      )
                    )}
                  </div>
                </>
              ) : (
                <div className="workspace-empty">
                  <p>No analysis available.</p>
                </div>
              )}
            </section>
          </div>

          <section className="workspace-section">
            <div className="workspace-section-header">
              <div>
                <div className="page-kicker">
                  RESEARCH RESULT
                </div>

                <h2>Final Result</h2>
              </div>
            </div>

            <div className="strategy-card">
              <p>
                {currentResearch.result?.result ||
                  "No result available."}
              </p>

              <div className="workspace-status-line">
                Confidence:{" "}
                {currentResearch.result?.confidence ||
                  "unknown"}
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="workspace-section">
          <div className="workspace-empty">
            <p>
              No research has been performed yet.
            </p>
          </div>
        </section>
      )}

      {researchHistory.length > 0 && (
        <section className="workspace-section">
          <div className="workspace-section-header">
            <div>
              <div className="page-kicker">
                RESEARCH HISTORY
              </div>

              <h2>Previous Research</h2>
            </div>
          </div>

          <div className="strategy-list">
            {researchHistory.map((research) => (
              <button
                className="strategy-card"
                key={research.research_id}
                type="button"
                onClick={() =>
                  setCurrentResearch(research)
                }
              >
                <strong>{research.goal}</strong>

                <p>
                  Status: {research.status}
                </p>

                <div className="workspace-status-line">
                  Evidence:{" "}
                  {research.evidence.length}
                  {" · "}
                  Confidence:{" "}
                  {research.result?.confidence ||
                    "unknown"}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default Research;

