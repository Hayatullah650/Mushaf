import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock3,
  RefreshCw,
  ShieldCheck,
  X,
  XCircle,
  Zap,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

const riskStyles = {
  critical: {
    background: "rgba(239, 68, 68, 0.12)",
    color: "#f87171",
    border: "rgba(239, 68, 68, 0.25)",
  },
  high: {
    background: "rgba(245, 158, 11, 0.12)",
    color: "#fbbf24",
    border: "rgba(245, 158, 11, 0.25)",
  },
  medium: {
    background: "rgba(59, 130, 246, 0.12)",
    color: "#60a5fa",
    border: "rgba(59, 130, 246, 0.25)",
  },
  low: {
    background: "rgba(34, 197, 94, 0.12)",
    color: "#4ade80",
    border: "rgba(34, 197, 94, 0.25)",
  },
};

const statusStyles = {
  pending: {
    background: "rgba(245, 158, 11, 0.12)",
    color: "#fbbf24",
    border: "rgba(245, 158, 11, 0.25)",
  },
  approved: {
    background: "rgba(59, 130, 246, 0.12)",
    color: "#60a5fa",
    border: "rgba(59, 130, 246, 0.25)",
  },
  rejected: {
    background: "rgba(239, 68, 68, 0.12)",
    color: "#f87171",
    border: "rgba(239, 68, 68, 0.25)",
  },
  executed: {
    background: "rgba(34, 197, 94, 0.12)",
    color: "#4ade80",
    border: "rgba(34, 197, 94, 0.25)",
  },
};

function formatTime(value) {
  if (!value) return "Unknown";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
}

function RiskBadge({ risk }) {
  const style = riskStyles[risk] || riskStyles.low;

  return (
    <span
      style={{
        ...styles.badge,
        background: style.background,
        color: style.color,
        borderColor: style.border,
      }}
    >
      {risk?.toUpperCase() || "LOW"}
    </span>
  );
}

function StatusBadge({ status }) {
  const style = statusStyles[status] || statusStyles.pending;

  return (
    <span
      style={{
        ...styles.badge,
        background: style.background,
        color: style.color,
        borderColor: style.border,
      }}
    >
      {status?.toUpperCase() || "UNKNOWN"}
    </span>
  );
}

export default function Approvals() {
  const [data, setData] = useState({
    metrics: {
      pending: 0,
      high_risk: 0,
      approved: 0,
      rejected: 0,
      executed: 0,
    },
    requests: [],
    activity: [],
    permissions: {},
    system: {},
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  const load = async (showRefresh = false) => {
    try {
      setError("");

      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await fetch(`${API_URL}/approvals/state`);

      if (!response.ok) {
        throw new Error(`Failed to load approvals: ${response.status}`);
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message || "Failed to load approval state.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();

    const interval = setInterval(() => {
      load();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const decide = async (approvalId, decision) => {
    try {
      setError("");
      setBusyId(approvalId);

      const response = await fetch(`${API_URL}/approvals/decision`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          approval_id: approvalId,
          decision,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.detail || `Failed to ${decision} approval.`);
      }

      await load();
    } catch (err) {
      setError(err.message || `Failed to ${decision} approval.`);
    } finally {
      setBusyId(null);
    }
  };

  const execute = async (approvalId) => {
    try {
      setError("");
      setBusyId(approvalId);

      const response = await fetch(
        `${API_URL}/approvals/${approvalId}/execute`,
        {
          method: "POST",
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.detail || "Execution failed.");
      }

      await load();
    } catch (err) {
      setError(err.message || "Execution failed.");
    } finally {
      setBusyId(null);
    }
  };

  const pendingRequests = data.requests || [];

  return (
    <div style={styles.page}>
      <div style={styles.topBar}>
        <div>
          <div style={styles.eyebrow}>MUSHAF / CONTROL PLANE</div>
          <h1 style={styles.title}>Approvals & Human Control</h1>
          <p style={styles.subtitle}>
            AI actions are controlled by permissions, risk checks, and human
            approval.
          </p>
        </div>

        <button
          type="button"
          onClick={() => load(true)}
          disabled={refreshing}
          style={styles.refreshButton}
        >
          <RefreshCw
            size={15}
            style={{
              transform: refreshing ? "rotate(180deg)" : "none",
              transition: "transform 0.4s ease",
            }}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div style={styles.controlBanner}>
        <div style={styles.bannerIcon}>
          <ShieldCheck size={20} />
        </div>

        <div>
          <div style={styles.bannerTitle}>
            Human approval controls are active
          </div>
          <div style={styles.bannerText}>
            High-risk and administrative actions cannot execute until a human
            approves them.
          </div>
        </div>

        <div style={styles.bannerStatus}>
          <span style={styles.statusDot} />
          {data.system?.status || "HEALTHY"}
        </div>
      </div>

      {error && (
        <div style={styles.errorBox}>
          <AlertTriangle size={17} />
          <span>{error}</span>
        </div>
      )}

      <div style={styles.metricsGrid}>
        <MetricCard
          icon={<Clock3 size={18} />}
          label="Pending"
          value={data.metrics?.pending ?? 0}
          description="Awaiting human decision"
        />

        <MetricCard
          icon={<AlertTriangle size={18} />}
          label="High Risk"
          value={data.metrics?.high_risk ?? 0}
          description="High or critical requests"
        />

        <MetricCard
          icon={<CheckCircle2 size={18} />}
          label="Approved"
          value={data.metrics?.approved ?? 0}
          description="Human-approved actions"
        />

        <MetricCard
          icon={<Zap size={18} />}
          label="Executed"
          value={data.metrics?.executed ?? 0}
          description="Actions completed"
        />

        <MetricCard
          icon={<XCircle size={18} />}
          label="Rejected"
          value={data.metrics?.rejected ?? 0}
          description="Actions stopped"
        />
      </div>

      <div style={styles.mainGrid}>
        <section style={styles.panel}>
          <div style={styles.panelHeader}>
            <div>
              <div style={styles.panelEyebrow}>HUMAN GATE</div>
              <h2 style={styles.panelTitle}>Pending Approvals</h2>
            </div>

            <div style={styles.countBadge}>
              {pendingRequests.length}
            </div>
          </div>

          {loading ? (
            <div style={styles.emptyState}>
              <RefreshCw size={22} style={styles.spin} />
              <div>Loading approvals...</div>
            </div>
          ) : pendingRequests.length === 0 ? (
            <div style={styles.emptyState}>
              <CheckCircle2 size={28} />
              <div style={styles.emptyTitle}>No pending approvals</div>
              <div style={styles.emptyText}>
                Mushaf has no actions waiting for human control.
              </div>
            </div>
          ) : (
            <div style={styles.requestList}>
              {pendingRequests.map((item) => {
                const busy = busyId === item.id;

                return (
                  <div key={item.id} style={styles.requestCard}>
                    <div style={styles.requestTop}>
                      <div style={styles.requestIdentity}>
                        <div style={styles.actionIcon}>
                          <ShieldCheck size={18} />
                        </div>

                        <div>
                          <div style={styles.actionTitle}>
                            {item.action}
                          </div>

                          <div style={styles.approvalId}>
                            {item.id}
                          </div>
                        </div>
                      </div>

                      <RiskBadge risk={item.risk} />
                    </div>

                    <div style={styles.description}>
                      {item.description}
                    </div>

                    <div style={styles.metaGrid}>
                      <Meta label="Worker" value={item.worker} />
                      <Meta
                        label="Department"
                        value={item.department}
                      />
                      <Meta
                        label="Permission"
                        value={item.permission}
                      />
                      <Meta
                        label="Created"
                        value={formatTime(item.created_at)}
                      />
                    </div>

                    <div style={styles.requestFooter}>
                      <StatusBadge status={item.status} />

                      <div style={styles.actions}>
                        <button
                          type="button"
                          onClick={() => decide(item.id, "reject")}
                          disabled={busy}
                          style={styles.rejectButton}
                        >
                          <X size={15} />
                          Reject
                        </button>

                        <button
                          type="button"
                          onClick={() => decide(item.id, "approve")}
                          disabled={busy}
                          style={styles.approveButton}
                        >
                          <Check size={15} />
                          Approve
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section style={styles.panel}>
          <div style={styles.panelHeader}>
            <div>
              <div style={styles.panelEyebrow}>EXECUTION CONTROL</div>
              <h2 style={styles.panelTitle}>Permission Model</h2>
            </div>
          </div>

          <div style={styles.permissionList}>
            <PermissionRow
              name="Read"
              description="Read company information"
              level="1"
              approval="Automatic"
            />

            <PermissionRow
              name="Write"
              description="Create or modify internal content"
              level="2"
              approval="Automatic"
            />

            <PermissionRow
              name="Execute"
              description="Run approved operational actions"
              level="3"
              approval="Conditional"
            />

            <PermissionRow
              name="Admin"
              description="Production, security, and destructive actions"
              level="4"
              approval="Human required"
              critical
            />
          </div>

          <div style={styles.controlFlow}>
            <div style={styles.flowTitle}>CONTROL FLOW</div>

            <FlowStep number="01" text="AI requests action" />
            <FlowStep number="02" text="Permission and risk check" />
            <FlowStep number="03" text="Human approval when required" />
            <FlowStep number="04" text="Action execution" />
          </div>
        </section>
      </div>

      <section style={styles.panel}>
        <div style={styles.panelHeader}>
          <div>
            <div style={styles.panelEyebrow}>AUDIT TRAIL</div>
            <h2 style={styles.panelTitle}>Recent Activity</h2>
          </div>

          <Activity size={18} />
        </div>

        {(data.activity || []).length === 0 ? (
          <div style={styles.activityEmpty}>
            No approval activity recorded yet.
          </div>
        ) : (
          <div style={styles.activityList}>
            {data.activity.slice(0, 10).map((item) => (
              <div key={item.id} style={styles.activityRow}>
                <div style={styles.activityIcon}>
                  {item.type === "warning" ? (
                    <AlertTriangle size={16} />
                  ) : item.type === "success" ? (
                    <CheckCircle2 size={16} />
                  ) : (
                    <ShieldCheck size={16} />
                  )}
                </div>

                <div style={styles.activityContent}>
                  <div style={styles.activityTitle}>
                    {item.title}
                  </div>

                  <div style={styles.activityMessage}>
                    {item.message}
                  </div>

                  <div style={styles.activityMeta}>
                    {item.worker} · {item.department} · {item.time}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function MetricCard({ icon, label, value, description }) {
  return (
    <div style={styles.metricCard}>
      <div style={styles.metricIcon}>{icon}</div>

      <div style={styles.metricLabel}>{label}</div>

      <div style={styles.metricValue}>{value}</div>

      <div style={styles.metricDescription}>{description}</div>
    </div>
  );
}

function Meta({ label, value }) {
  return (
    <div>
      <div style={styles.metaLabel}>{label}</div>
      <div style={styles.metaValue}>{value || "—"}</div>
    </div>
  );
}

function PermissionRow({
  name,
  description,
  level,
  approval,
  critical = false,
}) {
  return (
    <div
      style={{
        ...styles.permissionRow,
        borderColor: critical
          ? "rgba(239, 68, 68, 0.24)"
          : "rgba(255, 255, 255, 0.07)",
      }}
    >
      <div style={styles.permissionLevel}>{level}</div>

      <div style={styles.permissionContent}>
        <div style={styles.permissionName}>{name}</div>
        <div style={styles.permissionDescription}>
          {description}
        </div>
      </div>

      <div
        style={{
          ...styles.permissionApproval,
          color: critical ? "#f87171" : "#9ca3af",
        }}
      >
        {approval}
      </div>
    </div>
  );
}

function FlowStep({ number, text }) {
  return (
    <div style={styles.flowStep}>
      <div style={styles.flowNumber}>{number}</div>
      <div style={styles.flowText}>{text}</div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100%",
    background: "#080a0d",
    color: "#f4f4f5",
    padding: "28px",
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },

  topBar: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "24px",
    marginBottom: "24px",
  },

  eyebrow: {
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.14em",
    color: "#71717a",
    marginBottom: "8px",
  },

  title: {
    margin: 0,
    fontSize: "30px",
    lineHeight: 1.15,
    letterSpacing: "-0.03em",
  },

  subtitle: {
    margin: "10px 0 0",
    color: "#8f939b",
    fontSize: "14px",
    lineHeight: 1.6,
  },

  refreshButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    border: "1px solid rgba(255,255,255,0.09)",
    background: "#111318",
    color: "#d4d4d8",
    padding: "10px 14px",
    borderRadius: "9px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: 600,
  },

  controlBanner: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "16px 18px",
    border: "1px solid rgba(34,197,94,0.18)",
    background: "rgba(34,197,94,0.06)",
    borderRadius: "12px",
    marginBottom: "20px",
  },

  bannerIcon: {
    width: "38px",
    height: "38px",
    borderRadius: "9px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "rgba(34,197,94,0.12)",
    color: "#4ade80",
    flexShrink: 0,
  },

  bannerTitle: {
    fontSize: "14px",
    fontWeight: 700,
    marginBottom: "3px",
  },

  bannerText: {
    fontSize: "12px",
    color: "#92979f",
  },

  bannerStatus: {
    marginLeft: "auto",
    display: "flex",
    alignItems: "center",
    gap: "7px",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.08em",
    color: "#4ade80",
  },

  statusDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: "#4ade80",
    boxShadow: "0 0 10px rgba(74,222,128,0.55)",
  },

  errorBox: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    padding: "12px 14px",
    background: "rgba(239,68,68,0.08)",
    border: "1px solid rgba(239,68,68,0.18)",
    color: "#fca5a5",
    borderRadius: "10px",
    marginBottom: "20px",
    fontSize: "13px",
  },

  metricsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
    gap: "12px",
    marginBottom: "20px",
  },

  metricCard: {
    background: "#0e1014",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "12px",
    padding: "17px",
    minHeight: "125px",
  },

  metricIcon: {
    width: "34px",
    height: "34px",
    borderRadius: "8px",
    background: "#14171d",
    color: "#a1a1aa",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "14px",
  },

  metricLabel: {
    fontSize: "12px",
    color: "#9ca3af",
    marginBottom: "4px",
  },

  metricValue: {
    fontSize: "28px",
    fontWeight: 750,
    letterSpacing: "-0.04em",
    marginBottom: "2px",
  },

  metricDescription: {
    fontSize: "11px",
    color: "#666a73",
  },

  mainGrid: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1.5fr) minmax(320px, 1fr)",
    gap: "20px",
    marginBottom: "20px",
  },

  panel: {
    background: "#0e1014",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "13px",
    overflow: "hidden",
  },

  panelHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "18px 20px",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
  },

  panelEyebrow: {
    fontSize: "10px",
    fontWeight: 750,
    letterSpacing: "0.13em",
    color: "#666a73",
    marginBottom: "5px",
  },

  panelTitle: {
    margin: 0,
    fontSize: "17px",
    fontWeight: 700,
    letterSpacing: "-0.015em",
  },

  countBadge: {
    minWidth: "30px",
    height: "30px",
    padding: "0 9px",
    borderRadius: "8px",
    background: "#15181e",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#d4d4d8",
    fontSize: "12px",
    fontWeight: 700,
  },

  requestList: {
    padding: "14px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },

  requestCard: {
    border: "1px solid rgba(255,255,255,0.07)",
    background: "#111318",
    borderRadius: "11px",
    padding: "16px",
  },

  requestTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "15px",
  },

  requestIdentity: {
    display: "flex",
    gap: "12px",
    alignItems: "flex-start",
  },

  actionIcon: {
    width: "36px",
    height: "36px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "rgba(245,158,11,0.08)",
    color: "#fbbf24",
    flexShrink: 0,
  },

  actionTitle: {
    fontSize: "14px",
    fontWeight: 700,
    lineHeight: 1.4,
  },

  approvalId: {
    marginTop: "4px",
    fontSize: "10px",
    color: "#666a73",
    letterSpacing: "0.08em",
  },

  badge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "5px 8px",
    border: "1px solid",
    borderRadius: "6px",
    fontSize: "9px",
    lineHeight: 1,
    fontWeight: 800,
    letterSpacing: "0.06em",
    whiteSpace: "nowrap",
  },

  description: {
    marginTop: "14px",
    padding: "11px 12px",
    background: "#0b0d11",
    borderRadius: "8px",
    color: "#a1a1aa",
    fontSize: "12px",
    lineHeight: 1.55,
  },

  metaGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "14px",
    marginTop: "15px",
  },

  metaLabel: {
    fontSize: "9px",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "#555960",
    marginBottom: "4px",
  },

  metaValue: {
    fontSize: "11px",
    color: "#c4c7cc",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  requestFooter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    marginTop: "16px",
    paddingTop: "14px",
    borderTop: "1px solid rgba(255,255,255,0.06)",
  },

  actions: {
    display: "flex",
    gap: "8px",
  },

  approveButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    border: "1px solid rgba(34,197,94,0.2)",
    background: "rgba(34,197,94,0.1)",
    color: "#4ade80",
    padding: "8px 11px",
    borderRadius: "7px",
    fontSize: "11px",
    fontWeight: 700,
    cursor: "pointer",
  },

  rejectButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    border: "1px solid rgba(239,68,68,0.18)",
    background: "rgba(239,68,68,0.08)",
    color: "#f87171",
    padding: "8px 11px",
    borderRadius: "7px",
    fontSize: "11px",
    fontWeight: 700,
    cursor: "pointer",
  },

  emptyState: {
    minHeight: "260px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "9px",
    color: "#71717a",
    textAlign: "center",
    padding: "30px",
  },

  emptyTitle: {
    color: "#d4d4d8",
    fontSize: "14px",
    fontWeight: 700,
  },

  emptyText: {
    maxWidth: "300px",
    fontSize: "12px",
    lineHeight: 1.5,
    color: "#666a73",
  },

  permissionList: {
    padding: "14px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  permissionRow: {
    display: "flex",
    alignItems: "center",
    gap: "11px",
    padding: "12px",
    border: "1px solid",
    borderRadius: "9px",
    background: "#111318",
  },

  permissionLevel: {
    width: "29px",
    height: "29px",
    borderRadius: "7px",
    background: "#171a20",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "10px",
    color: "#a1a1aa",
    fontWeight: 800,
    flexShrink: 0,
  },

  permissionContent: {
    minWidth: 0,
    flex: 1,
  },

  permissionName: {
    fontSize: "12px",
    fontWeight: 700,
    marginBottom: "3px",
  },

  permissionDescription: {
    fontSize: "10px",
    color: "#666a73",
    lineHeight: 1.4,
  },

  permissionApproval: {
    fontSize: "9px",
    fontWeight: 700,
    textAlign: "right",
    whiteSpace: "nowrap",
  },

  controlFlow: {
    margin: "4px 14px 16px",
    padding: "15px",
    borderRadius: "10px",
    background: "#0b0d11",
    border: "1px solid rgba(255,255,255,0.05)",
  },

  flowTitle: {
    fontSize: "9px",
    fontWeight: 800,
    letterSpacing: "0.11em",
    color: "#555960",
    marginBottom: "11px",
  },

  flowStep: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "7px 0",
  },

  flowNumber: {
    width: "26px",
    height: "26px",
    borderRadius: "6px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#15181e",
    color: "#71717a",
    fontSize: "9px",
    fontWeight: 800,
  },

  flowText: {
    fontSize: "11px",
    color: "#a1a1aa",
  },

  activityList: {
    padding: "7px 20px 16px",
  },

  activityRow: {
    display: "flex",
    gap: "12px",
    padding: "14px 0",
    borderBottom: "1px solid rgba(255,255,255,0.05)",
  },

  activityIcon: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    background: "#14171d",
    color: "#a1a1aa",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  activityContent: {
    minWidth: 0,
  },

  activityTitle: {
    fontSize: "12px",
    fontWeight: 700,
    marginBottom: "3px",
  },

  activityMessage: {
    fontSize: "11px",
    color: "#8f939b",
    lineHeight: 1.5,
  },

  activityMeta: {
    marginTop: "5px",
    fontSize: "9px",
    color: "#555960",
  },

  activityEmpty: {
    padding: "25px 20px",
    fontSize: "12px",
    color: "#666a73",
  },

  spin: {
    animation: "spin 1s linear infinite",
  },
};
