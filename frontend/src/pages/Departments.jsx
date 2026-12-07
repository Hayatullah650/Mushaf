import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Code2,
  Database,
  GitBranch,
  Megaphone,
  Network,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  TestTube2,
  Users,
  Workflow,
  Wrench,
} from "lucide-react";
import { useMemo, useState } from "react";

const departments = [
  {
    id: "strategy",
    name: "Strategy",
    description: "Define business direction, goals, priorities, and KPIs.",
    color: "purple",
    icon: Target,
    workers: 1,
    tools: 2,
    responsibilities: [
      "Business direction",
      "Goal planning",
      "Priority management",
    ],
  },
  {
    id: "research",
    name: "Research",
    description: "Research markets, competitors, information, and evidence.",
    color: "cyan",
    icon: Search,
    workers: 1,
    tools: 2,
    responsibilities: [
      "Market research",
      "Competitor analysis",
      "Evidence collection",
    ],
  },
  {
    id: "product",
    name: "Product",
    description: "Turn business goals into requirements and product plans.",
    color: "orange",
    icon: Package,
    workers: 1,
    tools: 3,
    responsibilities: [
      "Requirements",
      "User stories",
      "Product specifications",
    ],
  },
  {
    id: "engineering",
    name: "Engineering",
    description: "Build, modify, test, debug, and maintain software systems.",
    color: "blue",
    icon: Code2,
    workers: 1,
    tools: 4,
    responsibilities: [
      "Software development",
      "Code modification",
      "Debugging and testing",
    ],
  },
  {
    id: "data-ai",
    name: "Data & AI",
    description: "Build data workflows, analytics, ML, and LLM systems.",
    color: "indigo",
    icon: Database,
    workers: 1,
    tools: 4,
    responsibilities: [
      "Data pipelines",
      "Analytics",
      "ML and LLM systems",
    ],
  },
  {
    id: "quality",
    name: "Quality",
    description: "Validate outputs, enforce quality gates, and test results.",
    color: "green",
    icon: TestTube2,
    workers: 1,
    tools: 2,
    responsibilities: [
      "Testing",
      "Validation",
      "Quality gates",
    ],
  },
  {
    id: "security",
    name: "Security",
    description: "Analyze risks, permissions, vulnerabilities, and policies.",
    color: "red",
    icon: ShieldCheck,
    workers: 1,
    tools: 2,
    responsibilities: [
      "Security analysis",
      "Permission checks",
      "Vulnerability detection",
    ],
  },
  {
    id: "devops",
    name: "DevOps",
    description: "Handle builds, deployment, infrastructure, and monitoring.",
    color: "teal",
    icon: GitBranch,
    workers: 1,
    tools: 4,
    responsibilities: [
      "Build automation",
      "Deployment",
      "Infrastructure monitoring",
    ],
  },
  {
    id: "marketing",
    name: "Marketing",
    description: "Create campaigns, content, strategies, and analytics.",
    color: "pink",
    icon: Megaphone,
    workers: 1,
    tools: 4,
    responsibilities: [
      "Marketing strategy",
      "Content creation",
      "Campaign analytics",
    ],
  },
  {
    id: "operations",
    name: "Operations",
    description: "Coordinate business processes, workflows, and execution.",
    color: "yellow",
    icon: Workflow,
    workers: 1,
    tools: 2,
    responsibilities: [
      "Business workflows",
      "Process coordination",
      "Operational execution",
    ],
  },
];

function Departments({ onOpenDepartment }) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredDepartments = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();

    if (!query) {
      return departments;
    }

    return departments.filter((department) => {
      return (
        department.name.toLowerCase().includes(query) ||
        department.description.toLowerCase().includes(query) ||
        department.responsibilities.some((item) =>
          item.toLowerCase().includes(query)
        )
      );
    });
  }, [searchTerm]);

  const totalWorkers = departments.reduce(
    (total, department) => total + department.workers,
    0
  );

  const totalTools = departments.reduce(
    (total, department) => total + department.tools,
    0
  );

  return (
    <div className="departments-page">
      <header className="departments-header">
        <div className="departments-heading">
          <div className="departments-heading-icon">
            <Network size={20} />
          </div>

          <div>
            <span className="departments-kicker">
              MUSHAF / ORGANIZATION
            </span>
            <h1>Departments</h1>
            <p>
              AI-powered departments coordinating work across the company.
            </p>
          </div>
        </div>

        <div className="departments-live">
          <span className="departments-live-dot" />
          <div>
            <strong>SYSTEM ONLINE</strong>
            <small>All departments available</small>
          </div>
        </div>
      </header>

      <section className="departments-overview">
        <div className="department-stat department-stat-main">
          <div className="department-stat-icon">
            <Network size={18} />
          </div>

          <div>
            <span>DEPARTMENTS</span>
            <strong>{departments.length}</strong>
            <small>Active company functions</small>
          </div>
        </div>

        <div className="department-stat">
          <div className="department-stat-icon">
            <Users size={18} />
          </div>

          <div>
            <span>AI WORKERS</span>
            <strong>{totalWorkers}</strong>
            <small>Assigned across departments</small>
          </div>
        </div>

        <div className="department-stat">
          <div className="department-stat-icon">
            <Wrench size={18} />
          </div>

          <div>
            <span>TOOLS</span>
            <strong>{totalTools}</strong>
            <small>Available capabilities</small>
          </div>
        </div>

        <div className="department-stat">
          <div className="department-stat-icon">
            <Activity size={18} />
          </div>

          <div>
            <span>STATUS</span>
            <strong>LIVE</strong>
            <small>Department registry connected</small>
          </div>
        </div>
      </section>

      <section className="departments-toolbar">
        <div>
          <span className="departments-section-kicker">AI ORGANIZATION</span>
          <h2>Company Departments</h2>
          <p>Open a department to inspect its workers and execution flow.</p>
        </div>

        <div className="departments-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search departments..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>
      </section>

      <section className="department-grid">
        {filteredDepartments.map((department) => {
          const Icon = department.icon;

          return (
            <article
              className={`department-card department-card-${department.color}`}
              key={department.id}
            >
              <div className="department-card-glow" />

              <div className="department-card-top">
                <div className="department-icon">
                  <Icon size={21} />
                </div>

                <span className="department-status">
                  <span />
                  ACTIVE
                </span>
              </div>

              <div className="department-card-title">
                <div>
                  <span className="department-label">DEPARTMENT</span>
                  <h3>{department.name}</h3>
                </div>

                <BarChart3
                  size={38}
                  strokeWidth={1.2}
                  className="department-background-icon"
                />
              </div>

              <p className="department-description">
                {department.description}
              </p>

              <div className="department-divider" />

              <div className="department-responsibilities">
                {department.responsibilities.map((responsibility) => (
                  <div
                    className="department-responsibility"
                    key={responsibility}
                  >
                    <CheckCircle2 size={13} />
                    <span>{responsibility}</span>
                  </div>
                ))}
              </div>

              <div className="department-card-footer">
                <div className="department-metrics">
                  <div>
                    <Users size={14} />
                    <span>{department.workers} AI Worker</span>
                  </div>

                  <div>
                    <Wrench size={14} />
                    <span>{department.tools} Tools</span>
                  </div>
                </div>

                <button
                  className="department-view-button"
                  onClick={() => onOpenDepartment(department.id)}
                >
                  Open
                  <ArrowRight size={14} />
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {filteredDepartments.length === 0 && (
        <div className="departments-empty">
          <Sparkles size={20} />
          <strong>No department found</strong>
          <span>Try another search term.</span>
        </div>
      )}
    </div>
  );
}

export default Departments;
