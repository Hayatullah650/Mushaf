import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  CheckCircle2,
  Cloud,
  Cpu,
  Database,
  Gauge,
  Network,
  Server,
  ShieldCheck,
  Zap,
} from "lucide-react";

const systems = [
  { name: "API Gateway", source: "Tools", icon: Network },
  { name: "AI Runtime", source: "LLM", icon: Cpu },
  { name: "Task Engine", source: "Workers", icon: Zap },
  { name: "Knowledge Layer", source: "RAG", icon: Database },
  { name: "Security Layer", source: "Departments", icon: ShieldCheck },
  { name: "Infrastructure", source: "Database", icon: Server },
];

function SystemHealth() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/system-health/state")
      .then((response) => response.json())
      .then((data) => setHealth(data))
      .catch(() => setHealth(null));
  }, []);

  const metrics = useMemo(() => {
    if (!health) {
      return {
        health: "—",
        latency: "—",
        uptime: "—",
        load: "—",
      };
    }

    const components = Object.values(health.components);
    const averageLatency =
      components.reduce((sum, item) => sum + item.latency_ms, 0) /
      components.length;

    const totalUptime =
      components.reduce((sum, item) => sum + item.uptime_seconds, 0) /
      components.length;

    const totalErrors = components.reduce(
      (sum, item) => sum + item.errors,
      0
    );

    const totalFailures = components.reduce(
      (sum, item) => sum + item.failures,
      0
    );

    const totalIssues = totalErrors + totalFailures;

    return {
      health: health.status === "HEALTHY" ? "100%" : "DEGRADED",
      latency: `${averageLatency.toFixed(0)}ms`,
      uptime: `${totalUptime > 0 ? "100%" : "0%"}`,
      load: `${Math.min(totalIssues, 100)}%`,
    };
  }, [health]);

  return (
    <div className="health-page">
      <header className="topbar">
        <div>
          <span className="page-kicker">MUSHAF / CONTROL PLANE</span>
          <h1>System Health</h1>
          <p className="page-description">
            Infrastructure and runtime health across the Mushaf platform.
          </p>
        </div>

        <div className="topbar-right">
          <div className="live-indicator">
            <span />
            {health?.status === "HEALTHY"
              ? "ALL SYSTEMS OPERATIONAL"
              : "SYSTEM DEGRADED"}
          </div>
        </div>
      </header>

      <section className="health-command-grid">
        <div className="health-command-card">
          <div className="health-card-icon">
            <Activity size={20} />
          </div>
          <span>SYSTEM HEALTH</span>
          <strong>{metrics.health}</strong>
          <p>Overall platform health</p>
        </div>

        <div className="health-command-card">
          <div className="health-card-icon">
            <Gauge size={20} />
          </div>
          <span>AVG LATENCY</span>
          <strong>{metrics.latency}</strong>
          <p>Platform response time</p>
        </div>

        <div className="health-command-card">
          <div className="health-card-icon">
            <Cloud size={20} />
          </div>
          <span>UPTIME</span>
          <strong>{metrics.uptime}</strong>
          <p>30-day availability</p>
        </div>

        <div className="health-command-card">
          <div className="health-card-icon">
            <Cpu size={20} />
          </div>
          <span>COMPUTE LOAD</span>
          <strong>{metrics.load}</strong>
          <p>Current runtime load</p>
        </div>
      </section>

      <section className="health-section">
        <div className="health-section-header">
          <div>
            <span className="section-kicker">INFRASTRUCTURE</span>
            <h2>System Components</h2>
          </div>

          <span className="health-live">
            <span />
            LIVE MONITORING
          </span>
        </div>

        <div className="health-grid">
          {systems.map((system) => {
            const Icon = system.icon;
            const component = health?.components?.[system.source];

            return (
              <article className="health-system-card" key={system.name}>
                <div className="health-system-header">
                  <div className="health-system-icon">
                    <Icon size={20} />
                  </div>

                  <span className="health-operational">
                    <span />
                    {component?.status === "HEALTHY"
                      ? "Operational"
                      : "Degraded"}
                  </span>
                </div>

                <h3>{system.name}</h3>

                <div className="health-system-stats">
                  <div>
                    <span>UPTIME</span>
                    <strong>
                      {component?.uptime_seconds
                        ? `${Math.round(component.uptime_seconds / 3600)}h`
                        : "—"}
                    </strong>
                  </div>

                  <div>
                    <span>LATENCY</span>
                    <strong>
                      {component ? `${component.latency_ms}ms` : "—"}
                    </strong>
                  </div>
                </div>

                <div className="health-status-line">
                  <CheckCircle2 size={14} />
                  {component?.status === "HEALTHY"
                    ? "System operating normally"
                    : "System requires attention"}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default SystemHealth;
