import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useUi } from "../context/UiContext";
import {
  executeRecaptcha,
  loadRecaptchaScript,
  recaptchaConfig,
  recaptchaConfigured,
  sendRecaptchaToken,
} from "../services/recaptcha";

export default function Login() {
  const { loginWithEmail, registerWithEmail, loginWithGoogle } = useAuth();
  const { showIsland } = useUi();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const cleanEmail = useMemo(() => email.trim().toLowerCase(), [email]);

  useEffect(() => {
    if (!recaptchaConfigured) return;

    loadRecaptchaScript().catch((err) => {
      console.error("No se pudo inicializar reCAPTCHA", err);
    });

    window.onSubmitRecaptcha = (token) => {
      sendRecaptchaToken(token, "submit").catch((err) => {
        console.error("No se pudo enviar token reCAPTCHA", err);
      });
    };

    return () => {
      delete window.onSubmitRecaptcha;
    };
  }, []);

  const requestRecaptchaToken = async (action) => {
    if (!recaptchaConfigured) return null;

    try {
      const token = await executeRecaptcha(action);
      if (!token) throw new Error("No se obtuvo token reCAPTCHA");
      await sendRecaptchaToken(token, action);
      return token;
    } catch (err) {
      console.error("Error reCAPTCHA", err);
      showIsland({
        emoji: "!!",
        title: "reCAPTCHA requerido",
        body: err?.message || "No pudimos validar el captcha",
        autoExpand: true,
        duration: 5200,
      });
      return null;
    }
  };

  const handleLogin = async () => {
    if (busy) return;
    if (!cleanEmail) return showIsland({ emoji: "??", title: "Falta correo", duration: 2200 });
    if (!password) return showIsland({ emoji: "??", title: "Falta contrasena", duration: 2200 });

    setBusy(true);
    try {
      const recaptchaToken = await requestRecaptchaToken("login");
      if (recaptchaConfigured && !recaptchaToken) return;

      await loginWithEmail(cleanEmail, password);
      showIsland({ emoji: "?", title: "Sesion iniciada", duration: 2200 });
    } catch (e) {
      showIsland({ emoji: "??", title: "Login fallo", body: e?.message || "", autoExpand: true, duration: 6000 });
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async () => {
    if (busy) return;
    if (!cleanEmail) return showIsland({ emoji: "??", title: "Falta correo", duration: 2200 });
    if (!password) return showIsland({ emoji: "??", title: "Falta contrasena", duration: 2200 });

    setBusy(true);
    try {
      const recaptchaToken = await requestRecaptchaToken("register");
      if (recaptchaConfigured && !recaptchaToken) return;

      await registerWithEmail(cleanEmail, password);
      showIsland({
        emoji: "?",
        title: "Registro enviado",
        body: "Quedaste pendiente de aprobacion",
        autoExpand: true,
        duration: 6000,
      });
    } catch (e) {
      showIsland({ emoji: "??", title: "Registro fallo", body: e?.message || "", autoExpand: true, duration: 6000 });
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await loginWithGoogle();
      showIsland({ emoji: "?", title: "Sesion iniciada con Google", duration: 2200 });
    } catch (e) {
      showIsland({ emoji: "??", title: "Google fallo", body: e?.message || "", autoExpand: true, duration: 6000 });
    } finally {
      setBusy(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter") handleLogin();
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2 style={{ margin: 0, marginBottom: 16 }}>MiStock</h2>

        <input
          className="login-input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Correo"
          type="email"
          inputMode="email"
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="username"
          onKeyDown={onKeyDown}
          disabled={busy}
        />

        <input
          className="login-input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Contrasena"
          type="password"
          autoComplete="current-password"
          onKeyDown={onKeyDown}
          disabled={busy}
        />

        <button
          className="btn-primary g-recaptcha"
          type="button"
          onClick={handleLogin}
          data-sitekey={recaptchaConfig.siteKey || undefined}
          data-callback="onSubmitRecaptcha"
          data-action="submit"
          disabled={busy}
        >
          {busy ? "Procesando..." : "Iniciar con correo"}
        </button>

        <button
          className="btn-secondary g-recaptcha"
          type="button"
          onClick={handleRegister}
          data-sitekey={recaptchaConfig.siteKey || undefined}
          data-callback="onSubmitRecaptcha"
          data-action="submit"
          disabled={busy}
        >
          Crear cuenta
        </button>

        <button className="btn-secondary" type="button" onClick={handleGoogle} disabled={busy}>
          Continuar con Google
        </button>
      </div>
    </div>
  );
}
