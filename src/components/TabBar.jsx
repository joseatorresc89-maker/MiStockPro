import { Link, useLocation } from "react-router-dom";
import { Haptics } from "../utils/haptics";
import "../styles/tabbar-ios.css";

const tabs = [
  { to: "/", icon: "🏠", label: "Inicio" },
  { to: "/inventario", icon: "📦", label: "Stock" },
  { to: "/ventas", icon: "💸", label: "Ventas" },
  { to: "/cxc", icon: "📄", label: "CxC" },
  { to: "/balance", icon: "📊", label: "Balance" },
];

export default function TabBar() {
  const location = useLocation();

  return (
    <div className="tabbar-container">
      <nav className="tabbar">
        {tabs.map((tab) => {
          const active = location.pathname === tab.to;

          return (
            <Link
              key={tab.to}
              to={tab.to}
              onClick={() => Haptics.medium()}
              className={`tab-item ${active ? "active" : ""}`}
            >
              {/* Burbuja animada */}
              {active && <div className="active-bubble"></div>}

              <div className="tab-icon">{tab.icon}</div>
              <span className="tab-label">{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
