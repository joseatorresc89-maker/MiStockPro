import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { updateProfile } from "firebase/auth";
import { auth } from "../firebase.js";
import "../styles/Auth.css";

export default function UserProfile() {
  const navigate = useNavigate();
  const user = auth.currentUser;

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState("");
  const [error, setError] = useState("");

  // Cargar datos del usuario al abrir la pantalla
  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || "");
      setEmail(user.email || "");
    }
  }, [user]);

  const handleSave = async () => {
    setError("");
    setOk("");
    setSaving(true);

    try {
      if (!user) throw new Error("No hay usuario activo");
      await updateProfile(user, {
        displayName: displayName,
      });

      setOk("Cambios guardados correctamente ✔");
    } catch (err) {
      setError(err?.message || "No se pudieron guardar los cambios");
    }

    setSaving(false);
  };

  const handleLogout = async () => {
    await auth.signOut();
    navigate("/login");
  };

  return (
    <div className="auth-container">
      <h2 className="auth-title">Mi perfil</h2>

      {/* NOMBRE */}
      <input
        type="text"
        className="auth-input"
        placeholder="Nombre de usuario"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
      />

      {/* EMAIL (no editable) */}
      <input type="email" className="auth-input" value={email} readOnly disabled />

      {ok && <p className="auth-ok">{ok}</p>}
      {error && <p className="auth-error">{error}</p>}

      {/* GUARDAR */}
      <button className="btn-primary" type="button" onClick={handleSave} disabled={saving}>
        {saving ? "Guardando..." : "Guardar cambios"}
      </button>

      {/* CERRAR SESIÓN */}
      <button className="btn-secondary" type="button" onClick={handleLogout}>
        Cerrar sesión
      </button>
    </div>
  );
}
