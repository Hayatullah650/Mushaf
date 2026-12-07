import { useState } from "react";
import {
  ArrowLeft,
  Brain,
  Building2,
  CheckCircle2,
  Network,
  Settings,
  Shield,
  Target,
} from "lucide-react";

import AppLayout from "./layouts/AppLayout";
import Dashboard from "./pages/Dashboard";
import Missions from "./pages/Missions";
import Workforce from "./pages/Workforce";
import Operations from "./pages/Operations";
import Approvals from "./pages/Approvals";
import Departments from "./pages/Departments";
import Product from "./pages/Product";
import Engineering from "./pages/Engineering";
import DataAI from "./pages/DataAI";
import Quality from "./pages/Quality";
import Knowledge from "./pages/Knowledge";
import Security from "./pages/Security";
import SystemHealth from "./pages/SystemHealth";
import SettingsPage from "./pages/Settings";
import Strategy from "./pages/Strategy";
import Research from "./pages/Research";
import DevOps from "./pages/DevOps";
import Marketing from "./pages/Marketing";

const pageConfig = {
  dashboard: {
    label: "COMMAND CENTER",
    title: "Dashboard",
    description: "Company-wide intelligence and operational overview.",
    icon: Brain,
  },
  missions: {
    label: "EXECUTION",
    title: "Missions",
    description: "Company missions, objectives, and active execution.",
    icon: Target,
  },
  workforce: {
    label: "WORKFORCE",
    title: "Workforce",
    description: "AI workers, capabilities, and current assignments.",
    icon: Network,
  },
  operations: {
    label: "OPERATIONS",
    title: "Operations",
    description: "Operational activity across the company.",
    icon: Building2,
  },
  approvals: {
    label: "CONTROL",
    title: "Approvals",
    description: "Human approvals and controlled actions.",
    icon: CheckCircle2,
  },
  departments: {
    label: "ORGANIZATION",
    title: "Departments",
    description: "Company departments and their capabilities.",
    icon: Building2,
  },
  security: {
    label: "CONTROL PLANE",
    title: "Security",
    description:
      "Security controls, permissions, policies, and workforce protection.",
    icon: Shield,
  },
  settings: {
    label: "SYSTEM",
    title: "Settings",
    description: "Mushaf system configuration.",
    icon: Settings,
  },
};

function ComingSoonPage({ title, description, onBack }) {
  return (
    <div className="workspace-page">
      <header className="topbar">
        <div>
          <span className="page-kicker">
            MUSHAF / {title.toUpperCase()}
          </span>
          <h1>{title}</h1>
          <p className="page-description">{description}</p>
        </div>
      </header>

      <section className="workspace-section">
        <div className="panel">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">WORKSPACE</span>
              <h3>{title}</h3>
            </div>
          </div>

          <div className="empty-state">
            <span>This workspace is coming soon.</span>
          </div>
        </div>

        <button
          className="secondary-button workspace-back-button"
          onClick={onBack}
        >
          <ArrowLeft size={15} />
          Back
        </button>
      </section>
    </div>
  );
}

function App() {
  const [activePage, setActivePage] = useState("dashboard");

  function renderPage() {
    if (activePage === "dashboard") return <Dashboard />;
    if (activePage === "missions") return <Missions />;
    if (activePage === "workforce") return <Workforce />;
    if (activePage === "operations") return <Operations />;
    if (activePage === "approvals") return <Approvals />;

    if (activePage === "departments") {
      return <Departments onOpenDepartment={setActivePage} />;
    }

    if (activePage === "product") {
      return <Product onBack={() => setActivePage("departments")} />;
    }

    if (activePage === "engineering") {
      return <Engineering onBack={() => setActivePage("departments")} />;
    }

    if (activePage === "data-ai") {
      return <DataAI onBack={() => setActivePage("departments")} />;
    }

    if (activePage === "quality") {
      return <Quality onBack={() => setActivePage("departments")} />;
    }

    if (activePage === "security") {
      return <Security />;
    }

    if (activePage === "devops") {
      return <DevOps onBack={() => setActivePage("departments")} />;
    }

    if (activePage === "marketing") {
      return <Marketing onBack={() => setActivePage("departments")} />;
    }

    if (activePage === "knowledge") {
      return <Knowledge />;
    }

    if (activePage === "system-health") {
      return <SystemHealth />;
    }

    if (activePage === "settings") {
      return <SettingsPage />;
    }

    if (activePage === "strategy") {
      return <Strategy />;
    }

    if (activePage === "research") {
      return <Research />;
    }

    return (
      <ComingSoonPage
        title={pageConfig[activePage]?.title || "Workspace"}
        description={
          pageConfig[activePage]?.description || "Mushaf workspace."
        }
        onBack={() => setActivePage("dashboard")}
      />
    );
  }

  return (
    <AppLayout
      activePage={activePage}
      setActivePage={setActivePage}
    >
      {() => renderPage()}
    </AppLayout>
  );
}

export default App;

