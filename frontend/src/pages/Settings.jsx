import { useEffect, useState } from "react";
import "./mushaf_glass_upgrade.css";
import {
  Bell,
  Building2,
  ChevronRight,
  Globe2,
  LockKeyhole,
  Palette,
  Settings as SettingsIcon,
  SlidersHorizontal,
  UserRound,
  X,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

const settingsGroups = [
  {
    title: "Company",
    items: [
      {
        key: "company",
        title: "Company Profile",
        description: "Company identity, workspace, and organization details.",
        icon: Building2,
      },
      {
        key: "workspace",
        title: "Workspace",
        description: "Configure the Mushaf operating environment.",
        icon: SlidersHorizontal,
      },
    ],
  },
  {
    title: "Operations",
    items: [
      {
        key: "notifications",
        title: "Notifications",
        description: "Configure operational alerts and approval notifications.",
        icon: Bell,
      },
      {
        key: "regional",
        title: "Regional Settings",
        description: "Timezone, language, and regional preferences.",
        icon: Globe2,
      },
    ],
  },
  {
    title: "Security",
    items: [
      {
        key: "access",
        title: "Access & Permissions",
        description: "Manage workforce access and authorization policies.",
        icon: LockKeyhole,
      },
      {
        key: "preferences",
        title: "User Preferences",
        description: "Personal account and interface preferences.",
        icon: UserRound,
      },
    ],
  },
];

const sectionTitles = {
  company: "Company Profile",
  workspace: "Workspace",
  notifications: "Notifications",
  regional: "Regional Settings",
  access: "Access & Permissions",
  preferences: "User Preferences",
};

function Settings() {
  const [settings, setSettings] = useState({});
  const [selectedSection, setSelectedSection] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const response = await fetch(`${API_URL}/settings`);

      if (!response.ok) {
        throw new Error("Failed to load settings.");
      }

      setSettings(await response.json());
    } catch (error) {
      console.error(error);
    }
  }

  function openSection(section) {
    setSelectedSection(section);
    setForm({ ...(settings[section] || {}) });
    setSaved(false);
  }

  function closeEditor() {
    if (!saving) {
      setSelectedSection(null);
      setSaved(false);
    }
  }

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
    setSaved(false);
  }

  async function saveSettings() {
    try {
      setSaving(true);

      const response = await fetch(
        `${API_URL}/settings/${selectedSection}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ data: form }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to save settings.");
      }

      const result = await response.json();

      setSettings((previous) => ({
        ...previous,
        [selectedSection]: result.settings,
      }));

      setSaved(true);
    } catch (error) {
      window.alert(error.message);
    } finally {
      setSaving(false);
    }
  }

  function renderField(label, field, type = "text") {
    return (
      <label className="settings-editor-field">
        <span>{label}</span>
        <input
          type={type}
          value={form[field] ?? ""}
          onChange={(event) => updateField(field, event.target.value)}
        />
      </label>
    );
  }

  function renderSelect(label, field, options) {
    return (
      <label className="settings-editor-field">
        <span>{label}</span>
        <select
          value={form[field] ?? ""}
          onChange={(event) => updateField(field, event.target.value)}
        >
          {options.map((option) => (
            <option value={option} key={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
    );
  }

  function renderToggle(label, field) {
    return (
      <div className="settings-toggle-row">
        <span>{label}</span>
        <button
          type="button"
          className={`settings-toggle ${form[field] ? "active" : ""}`}
          onClick={() => updateField(field, !form[field])}
          aria-label={`Toggle ${label}`}
        >
          <span />
        </button>
      </div>
    );
  }

  function renderEditor() {
    if (!selectedSection) {
      return null;
    }

    let content;

    if (selectedSection === "company") {
      content = (
        <>
          {renderField("Company Name", "company_name")}
          {renderField("Description", "description")}
          {renderField("Industry", "industry")}
        </>
      );
    }

    if (selectedSection === "workspace") {
      content = (
        <>
          {renderField("Workspace Name", "workspace_name")}
          {renderSelect("Operating Mode", "mode", [
            "Autonomous",
            "Supervised",
            "Manual",
          ])}
          {renderField("Default Department", "default_department")}
        </>
      );
    }

    if (selectedSection === "notifications") {
      content = (
        <div className="settings-toggle-list">
          {renderToggle("Approval Notifications", "approvals")}
          {renderToggle("System Alerts", "system_alerts")}
          {renderToggle("Mission Updates", "mission_updates")}
        </div>
      );
    }

    if (selectedSection === "regional") {
      content = (
        <>
          {renderField("Timezone", "timezone")}
          {renderField("Language", "language")}
          {renderField("Date Format", "date_format")}
        </>
      );
    }

    if (selectedSection === "access") {
      content = (
        <>
          {renderField("Default Role", "default_role")}
          {renderSelect("Access Mode", "access_mode", [
            "Role Based",
            "Department Based",
            "Restricted",
          ])}
          <div className="settings-toggle-list">
            {renderToggle("Approval Required", "approval_required")}
          </div>
        </>
      );
    }

    if (selectedSection === "preferences") {
      content = (
        <>
          {renderSelect("Theme", "theme", [
            "System",
            "Light",
            "Dark",
          ])}
          <div className="settings-toggle-list">
            {renderToggle("Compact Mode", "compact_mode")}
            {renderToggle("Email Notifications", "email_notifications")}
          </div>
        </>
      );
    }

    return (
      <div className="settings-modal-backdrop" onMouseDown={closeEditor}>
        <div
          className="settings-modal"
          onMouseDown={(event) => event.stopPropagation()}
        >
          <div className="settings-modal-header">
            <div className="settings-modal-heading">
              <div className="settings-modal-icon">
                <SettingsIcon size={19} />
              </div>
              <div>
                <span>CONFIGURATION</span>
                <h2>{sectionTitles[selectedSection]}</h2>
              </div>
            </div>

            <button
              type="button"
              className="settings-close-button"
              onClick={closeEditor}
            >
              <X size={19} />
            </button>
          </div>

          <div className="settings-modal-body">{content}</div>

          <div className="settings-modal-footer">
            <div className="settings-save-status">
              {saved ? "Changes saved" : ""}
            </div>

            <div className="settings-modal-actions">
              <button
                type="button"
                className="settings-cancel-button"
                onClick={closeEditor}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="button"
                className="settings-save-button"
                onClick={saveSettings}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <header className="topbar">
        <div>
          <span className="page-kicker">Mushaf / SYSTEM</span>
          <h1>Settings</h1>
          <p className="page-description">
            Configure the Mushaf company operating environment.
          </p>
        </div>

        <div className="topbar-right">
          <div className="live-indicator">
            <span />
            SYSTEM CONFIGURATION
          </div>
        </div>
      </header>

      <section className="settings-overview">
        <div className="settings-overview-icon">
          <SettingsIcon size={27} />
        </div>

        <div>
          <span className="section-kicker">Mushaf CONFIGURATION</span>
          <h2>Company Operating Environment</h2>
          <p>
            Manage the configuration of your autonomous company workspace.
          </p>
        </div>
      </section>

      <section className="settings-groups">
        {settingsGroups.map((group) => (
          <div className="settings-group" key={group.title}>
            <div className="settings-group-header">
              <span>{group.title}</span>
            </div>

            <div className="settings-list">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    type="button"
                    className="settings-item"
                    key={item.key}
                    onClick={() => openSection(item.key)}
                  >
                    <div className="settings-item-icon">
                      <Icon size={19} />
                    </div>

                    <div className="settings-item-content">
                      <strong>{item.title}</strong>
                      <span>{item.description}</span>
                    </div>

                    <ChevronRight size={18} />
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      <div className="settings-footer">
        <Palette size={15} />
        Mushaf WORKFORCE OS · CONFIGURATION MODULE
      </div>

      {renderEditor()}
    </div>
  );
}

export default Settings;

