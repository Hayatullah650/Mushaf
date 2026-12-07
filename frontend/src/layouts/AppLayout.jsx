import Sidebar from "../components/Sidebar";

function AppLayout({ children, activePage, setActivePage }) {
  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="main-content">
        {children(activePage, setActivePage)}
      </main>
    </div>
  );
}

export default AppLayout;