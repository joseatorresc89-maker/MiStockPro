import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function GlobalHero({ onLogout }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const name = user?.displayName || user?.email || "usuario";

  const navLinks = [
    { to: "/", label: "Inicio" },
    { to: "/inventario", label: "Inventario" },
    { to: "/ventas", label: "Ventas" },
    { to: "/cxc", label: "CxC" },
    { to: "/balance", label: "Balance" },
    { to: "/calculadora", label: "Calculadora" },
    { label: "Cerrar sesion", action: onLogout },
  ];

  return (
    <div className="global-hero-container">
      <header className="header header-compact">
        <div className="header-logo">
          <img src="/icons/mistock-64.png" alt="Mi Stock" width="40" height="40" />
          <span className="app-name">MiStock</span>
        </div>
        <nav className="header-nav header-nav-compact">
          {navLinks.slice(0, 6).map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={pathname === link.to ? "nav-item active" : "nav-item"}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="header-right">
          <button className="btn btn-neutral btn-compact" onClick={onLogout}>
            Cerrar sesión
          </button>
        </div>
      </header>

      <section className="card card-compact welcome-card">
        <h1 className="welcome-title">
          Hola, <span className="hero-username">{name}</span> <span className="wave">👋</span>
        </h1>
        <p className="welcome-sub">Gestiona tu inventario y ventas sin complicaciones.</p>
      </section>
    </div>
  );
}

export default GlobalHero;
