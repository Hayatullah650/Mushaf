import { useEffect, useState } from "react";
import {
  BookOpen,
  Brain,
  Briefcase,
  CheckCircle2,
  Database,
  FileText,
  History,
  Search,
  ShieldCheck,
  Users,
  Wrench,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

const categories = [
  ["project", "Projects", Briefcase],
  ["decision", "Decisions", ShieldCheck],
  ["research", "Research", Search],
  ["document", "Documents", FileText],
  ["customer", "Customer Information", Users],
  ["technical", "Technical Knowledge", Wrench],
  ["execution", "Past Executions", History],
];

function Knowledge() {
  const [stats, setStats] = useState(null);
  const [memories, setMemories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] =
    useState("");
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  async function loadMemory(category = "") {
    try {
      setLoading(true);
      setError("");

      const url = category
        ? `${API_BASE}/company-memory?category=${encodeURIComponent(
            category
          )}`
        : `${API_BASE}/company-memory`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(
          "Failed to load Company Memory."
        );
      }

      const data = await response.json();

      setMemories(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadStats() {
    try {
      const response = await fetch(
        `${API_BASE}/company-memory/stats`
      );

      if (!response.ok) {
        throw new Error(
          "Failed to load memory statistics."
        );
      }

      setStats(await response.json());
    } catch (error) {
      setError(error.message);
    }
  }

  async function syncMissions() {
    try {
      const response = await fetch(
        `${API_BASE}/missions`
      );

      if (!response.ok) {
        return;
      }

      const missions = await response.json();

      for (const mission of missions) {
        await fetch(
          `${API_BASE}/company-memory/sync/mission`,
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              mission_id:
                mission.mission_id,
              goal:
                mission.goal ||
                "Mushaf Mission",
              objective:
                mission.objective ||
                null,
              status:
                mission.status ||
                null,
              progress:
                mission.progress ??
                null,
              tasks:
                mission.tasks ||
                [],
              results:
                mission.results ||
                [],
              timeline:
                mission.timeline ||
                [],
              project_id:
                mission.project_id ||
                null,
            }),
          }
        );
      }
    } catch {
      return;
    }
  }

  useEffect(() => {
    async function initialize() {
      await syncMissions();
      await Promise.all([
        loadStats(),
        loadMemory(),
      ]);
    }

    initialize();
  }, []);

  async function searchMemory(event) {
    event.preventDefault();

    if (!searchQuery.trim()) {
      loadMemory(activeCategory);
      return;
    }

    try {
      setSearching(true);
      setError("");

      const params = new URLSearchParams({
        q: searchQuery.trim(),
        limit: "20",
      });

      if (activeCategory) {
        params.set(
          "category",
          activeCategory
        );
      }

      const response = await fetch(
        `${API_BASE}/company-memory/search?${params}`
      );

      if (!response.ok) {
        throw new Error(
          "Company Memory search failed."
        );
      }

      const data = await response.json();

      setMemories(
        data.results || []
      );
    } catch (error) {
      setError(error.message);
    } finally {
      setSearching(false);
    }
  }

  async function selectCategory(
    category
  ) {
    setActiveCategory(category);
    setSearchQuery("");

    await loadMemory(category);
  }

  return (
    <div className="workspace-page">
      <div className="topbar">
        <div>
          <div className="page-kicker">
            MUSHAF / MEMORY
          </div>

          <h1>
            Company Memory
          </h1>

          <p className="page-description">
            Persistent organizational knowledge
            shared across projects, departments,
            agents, and executions.
          </p>
        </div>

        <div className="topbar-right">
          <div className="live-indicator">
            <span />
            MEMORY ONLINE
          </div>
        </div>
      </div>

      {error && (
        <div className="workspace-section">
          <div className="workspace-empty">
            <strong>
              Memory service issue
            </strong>

            <p>{error}</p>
          </div>
        </div>
      )}

      <div className="workspace-grid">
        <div className="metric-card">
          <span className="metric-label">
            TOTAL MEMORIES
          </span>

          <strong>
            {stats?.total ?? 0}
          </strong>
        </div>

        {categories
          .slice(0, 3)
          .map(
            ([id, name]) => (
              <div
                className="metric-card"
                key={id}
              >
                <span className="metric-label">
                  {name.toUpperCase()}
                </span>

                <strong>
                  {stats?.categories?.[
                    id
                  ] ?? 0}
                </strong>
              </div>
            )
          )}
      </div>

      <section
        className="workspace-section"
        style={{ marginTop: 22 }}
      >
        <div className="workspace-section-header">
          <div>
            <div className="page-kicker">
              MEMORY DOMAINS
            </div>

            <h2>
              Organizational Knowledge
            </h2>
          </div>

          <Brain size={21} />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(190px, 1fr))",
            gap: 10,
          }}
        >
          {categories.map(
            ([id, name, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() =>
                  selectCategory(id)
                }
                style={{
                  padding: 16,
                  textAlign: "left",
                  background:
                    activeCategory === id
                      ? "rgba(85,231,255,.08)"
                      : "rgba(255,255,255,.025)",
                  border:
                    "1px solid " +
                    (activeCategory === id
                      ? "rgba(85,231,255,.35)"
                      : "rgba(133,157,190,.15)"),
                  color: "inherit",
                  cursor: "pointer",
                }}
              >
                <Icon
                  size={18}
                  style={{
                    marginBottom: 10,
                  }}
                />

                <div
                  style={{
                    fontWeight: 700,
                    fontSize: 13,
                  }}
                >
                  {name}
                </div>

                <div
                  style={{
                    marginTop: 5,
                    opacity: 0.55,
                    fontSize: 11,
                  }}
                >
                  {stats?.categories?.[
                    id
                  ] ?? 0}{" "}
                  memories
                </div>
              </button>
            )
          )}
        </div>
      </section>

      <section
        className="workspace-section"
        style={{ marginTop: 22 }}
      >
        <div className="workspace-section-header">
          <div>
            <div className="page-kicker">
              MEMORY RETRIEVAL
            </div>

            <h2>
              Search Company Memory
            </h2>
          </div>

          <Database size={20} />
        </div>

        <form
          onSubmit={searchMemory}
          style={{
            display: "grid",
            gridTemplateColumns:
              "1fr auto",
            gap: 10,
          }}
        >
          <input
            className="workspace-input"
            value={searchQuery}
            onChange={(event) =>
              setSearchQuery(
                event.target.value
              )
            }
            placeholder="Search decisions, projects, research, technical knowledge..."
          />

          <button
            className="secondary-button"
            type="submit"
            disabled={searching}
          >
            {searching
              ? "Searching..."
              : "Search Memory"}
          </button>
        </form>
      </section>

      <section
        className="workspace-section"
        style={{ marginTop: 22 }}
      >
        <div className="workspace-section-header">
          <div>
            <div className="page-kicker">
              PERSISTENT MEMORY
            </div>

            <h2>
              {activeCategory
                ? categories.find(
                    ([id]) =>
                      id ===
                      activeCategory
                  )?.[1]
                : "All Company Knowledge"}
            </h2>
          </div>

          <BookOpen size={20} />
        </div>

        {loading ? (
          <div className="workspace-empty">
            Loading Company Memory...
          </div>
        ) : memories.length === 0 ? (
          <div className="workspace-empty">
            <p>
              No memories found.
            </p>
          </div>
        ) : (
          <div className="strategy-list">
            {memories.map(
              (memory) => (
                <div
                  className="strategy-card"
                  key={
                    memory.memory_id
                  }
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems:
                        "center",
                      gap: 8,
                    }}
                  >
                    <CheckCircle2
                      size={15}
                    />

                    <strong>
                      {memory.title}
                    </strong>
                  </div>

                  <p
                    style={{
                      whiteSpace:
                        "pre-wrap",
                    }}
                  >
                    {memory.content}
                  </p>

                  <div className="workspace-status-line">
                    {memory.category}
                    {" · "}
                    {memory.source_type ||
                      "companyos"}
                    {" · "}
                    {new Date(
                      memory.updated_at
                    ).toLocaleString()}
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default Knowledge;
