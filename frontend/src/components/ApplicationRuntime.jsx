import { useEffect, useState } from "react";
const API_URL = "http://127.0.0.1:8000";

function ApplicationRuntime({ projectId }) {
  const [status, setStatus] = useState("stopped");
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadStatus() {
    try {
      const response = await fetch(
        `${API_URL}/projects/${projectId}/runtime`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to load status.");
      }

      setStatus(data.status);
      setPreviewUrl(data.preview_url || "");
    } catch (error) {
      setError(error.message);
    }
  }

  async function startApplication() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/projects/${projectId}/start`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Application failed to start.");
      }

      setStatus(data.status);
      setPreviewUrl(data.preview_url || "");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function stopApplication() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/projects/${projectId}/stop`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Application failed to stop.");
      }

      setStatus("stopped");
      setPreviewUrl("");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function restartApplication() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/projects/${projectId}/restart`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Application failed to restart.");
      }

      setStatus(data.status);
      setPreviewUrl(data.preview_url || "");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStatus();
  }, [projectId]);

  return (
    <section className="application-runtime">
      <div className="application-runtime-header">
        <div>
          <div className="application-label">
            APPLICATION
          </div>

          <div className="application-status">
            <span
              className={
                status === "running"
                  ? "application-status-dot running"
                  : "application-status-dot"
              }
            />

            {status === "running" ? "Running" : "Stopped"}
          </div>
        </div>

        {status === "running" && previewUrl && (
          <a
            href={previewUrl}
            target="_blank"
            rel="noreferrer"
            className="application-open-button"
          >
            Open Application
          </a>
        )}
      </div>

      <div className="application-actions">
        {status !== "running" && (
          <button
            onClick={startApplication}
            disabled={loading}
          >
            {loading ? "Starting..." : "Start"}
          </button>
        )}

        {status === "running" && (
          <>
            <button
              onClick={stopApplication}
              disabled={loading}
            >
              Stop
            </button>

            <button
              onClick={restartApplication}
              disabled={loading}
            >
              {loading ? "Restarting..." : "Restart"}
            </button>
          </>
        )}
      </div>

      {status === "running" && previewUrl && (
        <div className="application-preview">
          <span>Preview URL</span>

          <a
            href={previewUrl}
            target="_blank"
            rel="noreferrer"
          >
            {previewUrl}
          </a>
        </div>
      )}

      {error && (
        <div className="application-error">
          {error}
        </div>
      )}
    </section>
  );
}

export default ApplicationRuntime;
