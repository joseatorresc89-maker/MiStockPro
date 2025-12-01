import { useAuth } from "../context/AuthContext.jsx";
import Header from "./Header.jsx";

function Layout({ children }) {
  const { user, logout } = useAuth();
  const name = user?.displayName || user?.email || "Antonio";

  return (
    <div className="layout-shell">
      <Header onLogout={logout} />
      <main className="layout-main">
        <section className="card card-compact welcome-card">
          <h1 className="welcome-title">
            Hola, <span className="hero-username">{name}</span> <span className="wave">👋</span>
          </h1>
          <p className="welcome-sub">Gestiona tu inventario y ventas sin complicaciones.</p>
        </section>
        <div className="content-shell">{children}</div>
      </main>
    </div>
  );
}

export default Layout;
