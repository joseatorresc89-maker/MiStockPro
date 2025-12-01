import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerWithEmail } from "../firebase/auth.js";
import "../styles/Auth.css";

export default function Register() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  const handleRegister = async () => {
    setError("");

    if (!email || !password || !confirm) {
      return setError("Todos los campos son obligatorios");
    }

    if (password !== confirm) {
      return setError("Las contraseñas no coinciden");
    }

    try {
      await registerWithEmail(email, password);
      navigate("/"); // redirige al inicio de la app
    } catch (err) {
      setError(err.message || "Error al crear la cuenta");
    }
  };

  return (
    <div className="auth-container">
      <h2 className="auth-title">Crear cuenta</h2>

      <input
        type="email"
        placeholder="Correo electrónico"
        className="auth-input"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        type="password"
        placeholder="Contraseña"
        className="auth-input"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <input
        type="password"
        placeholder="Confirmar contraseña"
        className="auth-input"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
      />

      {error && <p className="auth-error">{error}</p>}

      <button className="btn-primary" type="button" onClick={handleRegister}>
        Crear cuenta
      </button>

      <button className="btn-secondary" type="button" onClick={() => navigate("/login")}>
        Volver al inicio de sesión
      </button>
    </div>
  );
}
