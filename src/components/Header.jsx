import { Link, useLocation } from "react-router-dom";
import "./../styles/mistock.css";
import { Haptics } from "../utils/haptics";

const links = [
  { to: "/", label: "Inicio" },
  { to: "/inventario", label: "Inventario" },
  { to: "/ventas", label: "Ventas" },
  { to: "/cxc", label: "CxC" },
  { to: "/balance", label: "Balance" },
  { to: "/calculadora", label: "Calculadora" },
];

export default function Header({ onLogout }) {
  const { pathname } = useLocation();

  return (
    <header className="header-ios">
      {/* Logo (solo visible en móvil) */}
      <div className="header-mobile-logo">
        <img src="/icons/mistock-64.png" className="header-logo-img" />
        <span className="header-mobile-title">MiStock</span>
      </div>

      {/* Navegación (solo visible en desktop) */}
      <nav className="header-desktop-nav">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            onClick={() => Haptics.light()}
            className={pathname === link.to ? "nav-item active" : "nav-item"}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      {/* Botón logout (desktop) */}
      <div className="header-desktop-right">
        <button
          className="btn-neutral"
          onClick={() => {
            Haptics.medium();
            onLogout?.();
          }}
        >
          Cerrar sesión
        </button>
      </div>
    </header>
  );
}
