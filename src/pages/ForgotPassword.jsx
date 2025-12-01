import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../firebase.js";
import "../styles/Auth.css";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const handleReset = async () => {
    setError("");
    setOk("");

    if (!email) return setError("Ingresa tu correo electrónico");

    try {
      await sendPasswordResetEmail(auth, email);
      setOk("Te envié un enlace para restablecer tu contraseña ✔");
    } catch (err) {
      setError(err?.message || "No se pudo enviar el correo. Revisa el email.");
    }
  };

  return (
    <div className="auth-container">
      <h2 className="auth-title">Recuperar contraseña</h2>

      <input
        type="email"
        placeholder="Correo electrónico"
        className="auth-input"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      {error && <p className="auth-error">{error}</p>}
      {ok && <p className="auth-ok">{ok}</p>}

      <button className="btn-primary" type="button" onClick={handleReset}>
        Enviar enlace
      </button>

      <button className="btn-secondary" type="button" onClick={() => navigate("/login")}>
        Volver al inicio de sesión
      </button>
    </div>
  );
}
