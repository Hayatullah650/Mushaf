import {
  AlertTriangle,
  CheckCircle2,
  LockKeyhole,
  Network,
  Shield,
  ShieldCheck,
  UserCheck,
  Zap,
} from "lucide-react";

const securityEvents = [
  {
    title: "Production deployment approval requested",
    worker: "ATLAS",
    type: "Human approval",
    time: "4 min ago",
    severity: "High",
  },
  {
    title: "Security policy reviewed",
    worker: "SENTINEL",
    type: "Policy",
    time: "18 min ago",
    severity: "Normal",
  },
  {
    title: "Access scope verified",
    worker: "Mushaf OS",
    type: "Permission",
    time: "32 min ago",
    severity: "Normal",
  },
  {
    title: "External action blocked",
    worker: "SYSTEM",
    type: "Protection",
    time: "1 hr ago",
    severity: "Blocked",
  },
];

function Security() {
  return (
    <div className="security-page">
      <header className="topbar">
        <div>
          <span className="page-kicker">MUSHAF / CONTROL PLANE</span>
          <h1>Security</h1>
          <p className="page-description">
            Security controls, permissions, policies, and workforce protection.
          </p>
        </div>

        <div className="topbar-right">
          <div className="live-indicator">
            <span />
            SECURITY ACTIVE
          </div>
        </div>
      </header>

      <section className="security-command-grid">
        <div className="security-command-card">
          <div className="security-card-icon">
            <ShieldCheck size={20} />
          </div>
          <span>SECURITY SCORE</span>
          <strong>98.8%</strong>
          <p>Overall protection</p>
        </div>

        <div className="security-command-card">
          <div className="security-card-icon">
            <LockKeyhole size={20} />
          </div>
          <span>POLICY STATUS</span>
          <strong>100%</strong>
          <p>Policies enforced</p>
        </div>

        <div className="security-command-card">
          <div className="security-card-icon">
            <UserCheck size={20} />
          </div>
          <span>ACCESS CONTROL</span>
          <strong>19 / 19</strong>
          <p>Workers verified</p>
        </div>

        <div className="security-command-card">
          <div className="security-card-icon">
            <AlertTriangle size={20} />
          </div>
          <span>ACTIVE RISKS</span>
          <strong>01</strong>
          <p>Requires attention</p>
        </div>
      </section>

      <section className="security-layout">
        <div className="security-main-panel">
          <div className="security-panel-header">
            <div>
              <span className="section-kicker">PROTECTION LAYER</span>
              <h2>Security Controls</h2>
            </div>

            <span className="security-state">
              <span />
              ALL CONTROLS ACTIVE
            </span>
          </div>

          <div className="security-controls">
            <div className="security-control">
              <div className="security-control-icon">
                <LockKeyhole size={19} />
              </div>

              <div>
                <h3>Permission Enforcement</h3>
                <p>AI workers operate within assigned access boundaries.</p>
              </div>

              <CheckCircle2 size={19} className="security-check" />
            </div>

            <div className="security-control">
              <div className="security-control-icon">
                <Shield size={19} />
              </div>

              <div>
                <h3>Action Validation</h3>
                <p>High-impact actions require validation before execution.</p>
              </div>

              <CheckCircle2 size={19} className="security-check" />
            </div>

            <div className="security-control">
              <div className="security-control-icon">
                <Network size={19} />
              </div>

              <div>
                <h3>External Access Monitoring</h3>
                <p>External system interactions are monitored and logged.</p>
              </div>

              <CheckCircle2 size={19} className="security-check" />
            </div>

            <div className="security-control">
              <div className="security-control-icon">
                <Zap size={19} />
              </div>

              <div>
                <h3>Automatic Protection</h3>
                <p>Unsafe operations can be blocked before execution.</p>
              </div>

              <CheckCircle2 size={19} className="security-check" />
            </div>
          </div>
        </div>

        <aside className="security-events-panel">
          <div className="security-panel-header">
            <div>
              <span className="section-kicker">SECURITY LOG</span>
              <h2>Recent Events</h2>
            </div>
          </div>

          <div className="security-event-list">
            {securityEvents.map((event) => (
              <div className="security-event" key={event.title}>
                <div className="security-event-icon">
                  {event.severity === "Blocked" ? (
                    <AlertTriangle size={15} />
                  ) : (
                    <Shield size={15} />
                  )}
                </div>

                <div className="security-event-content">
                  <strong>{event.title}</strong>
                  <span>
                    {event.worker} · {event.type}
                  </span>
                  <small>{event.time}</small>
                </div>

                <span
                  className={`security-event-severity ${event.severity
                    .toLowerCase()
                    .replace(" ", "-")}`}
                >
                  {event.severity}
                </span>
              </div>
            ))}
          </div>
        </aside>
      </section>
    </div>
  );
}

export default Security;
