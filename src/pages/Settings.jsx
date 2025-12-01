import { useNavigate } from "react-router-dom";
import { auth } from "../firebase.js";
import "../styles/Settings.css";

export default function Settings() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await auth.signOut();
    navigate("/login");
  };

  return (
    <div className="settings-container">
      <h2 className="settings-title">Ajustes</h2>

      <div className="settings-section">
        {/* PERFIL */}
        <div className="settings-item" onClick={() => navigate("/perfil")}>
          <span>Mi perfil</span>
          <span className="arrow">›</span>
        </div>

        {/* TEMA */}
        <div className="settings-item" onClick={() => navigate("/tema")}>
          <span>Tema de la app</span>
          <span className="arrow">›</span>
        </div>

        {/* NOTIFICACIONES */}
        <div className="settings-item" onClick={() => navigate("/notificaciones")}>
          <span>Notificaciones</span>
          <span className="arrow">›</span>
        </div>
      </div>

      {/* CERRAR SESIÓN */}
      <button className="btn-secondary logout-btn" onClick={handleLogout}>
        Cerrar sesión
      </button>
    </div>
  );
}
