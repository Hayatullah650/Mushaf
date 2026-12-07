import {
  Activity,
  Brain,
  Building2,
  CheckSquare,
  CircleHelp,
  Code2,
  LayoutDashboard,
  Network,
  Package,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Target,
} from "lucide-react";

const workspaceItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "missions", label: "Missions", icon: Target },
  { id: "workforce", label: "Workforce", icon: Network },
  { id: "departments", label: "Departments", icon: Building2 },
  { id: "strategy", label: "Strategy", icon: Target },
  { id: "research", label: "Research", icon: Search },
  { id: "product", label: "Product", icon: Package },
  { id: "engineering", label: "Engineering", icon: Code2 },
  { id: "operations", label: "Operations", icon: Activity },
  { id: "knowledge", label: "Knowledge", icon: Brain },
];

const controlItems = [
  { id: "approvals", label: "Approvals", icon: CheckSquare },
  { id: "security", label: "Security", icon: Shield },
  { id: "system-health", label: "System Health", icon: ShieldCheck },
];

function MushafLogo() {
  return (
    <svg
      className="mushaf-logo-svg"
      viewBox="0 0 64 64"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="mushaf-logo-gradient"
          x1="8"
          y1="8"
          x2="56"
          y2="56"
        >
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>

        <radialGradient
          id="mushaf-logo-core"
          cx="50%"
          cy="50%"
          r="50%"
        >
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#67e8f9" />
          <stop offset="100%" stopColor="#7c3aed" />
        </radialGradient>

        <filter
          id="mushaf-logo-glow"
          x="-60%"
          y="-60%"
          width="220%"
          height="220%"
        >
          <feGaussianBlur
            stdDeviation="2.2"
            result="blur"
          />

          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <path
        d="M10 18L20 46L32 27L44 46L54 18"
        fill="none"
        stroke="url(#mushaf-logo-gradient)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#mushaf-logo-glow)"
      />

      <path
        d="M20 46L32 53L44 46"
        fill="none"
        stroke="url(#mushaf-logo-gradient)"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <path
        d="M10 18L32 10L54 18"
        fill="none"
        stroke="url(#mushaf-logo-gradient)"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.8"
      />

      <circle
        cx="32"
        cy="27"
        r="6"
        fill="url(#mushaf-logo-core)"
        filter="url(#mushaf-logo-glow)"
      />

      <circle cx="10" cy="18" r="3" fill="#67e8f9" />
      <circle cx="20" cy="46" r="3" fill="#38bdf8" />
      <circle cx="44" cy="46" r="3" fill="#8b5cf6" />
      <circle cx="54" cy="18" r="3" fill="#a78bfa" />
    </svg>
  );
}

function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <MushafLogo />
        </div>

        <div>
          <strong>Mushaf</strong>
          <span>Autonomous Company Operating System</span>
        </div>
      </div>

      <section className="sidebar-section">
        <div className="sidebar-section-title">
          Workspace
        </div>

        {workspaceItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              className={`sidebar-item ${
                activePage === item.id ? "active" : ""
              }`}
              onClick={() => onNavigate(item.id)}
            >
              <Icon size={17} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </section>

      <section className="sidebar-section">
        <div className="sidebar-section-title">
          Control Plane
        </div>

        {controlItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              className={`sidebar-item ${
                activePage === item.id ? "active" : ""
              }`}
              onClick={() => onNavigate(item.id)}
            >
              <Icon size={17} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </section>

      <section className="sidebar-section">
        <div className="sidebar-section-title">
          System
        </div>

        <button
          className={`sidebar-item ${
            activePage === "settings" ? "active" : ""
          }`}
          onClick={() => onNavigate("settings")}
        >
          <Settings size={17} />
          <span>Settings</span>
        </button>

        <button
          className={`sidebar-item ${
            activePage === "help" ? "active" : ""
          }`}
          onClick={() => onNavigate("help")}
        >
          <CircleHelp size={17} />
          <span>Help</span>
        </button>
      </section>

      <div className="sidebar-bottom">
        <div className="live-indicator">
          <span />
          SYSTEM ONLINE
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;