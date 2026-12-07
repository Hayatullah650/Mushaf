import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  Flag,
  Sparkles,
  Target,
  X,
  Zap,
} from "lucide-react";

function CreateMissionModal({ onClose, onCreate }) {
  const [title, setTitle] = useState("");
  const [objective, setObjective] = useState("");
  const [priority, setPriority] = useState("High");
  const [deadline, setDeadline] = useState("");

  useEffect(() => {
    document.body.classList.add("mission-modal-open");

    return () => {
      document.body.classList.remove("mission-modal-open");
    };
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!title.trim() || !objective.trim()) {
      return;
    }

    onCreate({
      title,
      objective,
      priority,
      deadline,
    });
  };

  return (
    <div className="mission-modal-backdrop" onClick={onClose}>
      <div
        className="mission-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mission-modal-glow" />

        <div className="mission-command-line">
          <div className="command-line-left">
            <span className="command-dot" />
            MUSHAF / MISSION CONTROL
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close mission window"
          >
            <X size={19} />
          </button>
        </div>

        <div className="mission-modal-header">
          <div>
            <span className="modal-kicker">
              <Sparkles size={14} />
              AUTONOMOUS WORKFLOW
            </span>

            <h2>Define a Mission</h2>

            <p>
              Describe the business outcome. Mushaf will determine the
              execution strategy and workforce required.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mission-objective-block">
            <div className="objective-label">
              <Target size={15} />
              BUSINESS OBJECTIVE
            </div>

            <input
              className="mission-title-input"
              type="text"
              placeholder="Mission name..."
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />

            <textarea
              className="mission-objective-input"
              placeholder="What should Mushaf accomplish?"
              value={objective}
              onChange={(event) => setObjective(event.target.value)}
            />
          </div>

          <div className="mission-controls">
            <div className="mission-control">
              <div className="control-icon">
                <Flag size={16} />
              </div>

              <div>
                <span>PRIORITY</span>

                <select
                  value={priority}
                  onChange={(event) => setPriority(event.target.value)}
                >
                  <option>Critical</option>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>
            </div>

            <div className="mission-control">
              <div className="control-icon">
                <Calendar size={16} />
              </div>

              <div>
                <span>DEADLINE</span>

                <input
                  type="date"
                  value={deadline}
                  onChange={(event) => setDeadline(event.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="mission-execution">
            <div className="execution-icon">
              <Zap size={18} />
            </div>

            <div className="execution-info">
              <strong>Autonomous execution</strong>

              <span>
                Plan → Delegate → Execute → Verify
              </span>
            </div>

            <div className="execution-state">
              <span />
              READY
            </div>
          </div>

          <div className="mission-modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={onClose}
            >
              Cancel
            </button>

            <button type="submit" className="primary-button mission-launch-button">
              <span>Launch Mission</span>
              <ArrowUpRight size={17} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateMissionModal;
