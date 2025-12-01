const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY || "";
const recaptchaVerifyUrl = import.meta.env.VITE_RECAPTCHA_VERIFY_URL || "";

let loaderPromise = null;

function getGreInstance() {
  if (typeof window === "undefined") return null;
  return window.grecaptcha?.enterprise || window.grecaptcha || null;
}

function waitForGrecaptcha() {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      resolve(null);
      return;
    }

    const handleReady = () => {
      const gre = getGreInstance();
      if (!gre) {
        reject(new Error("reCAPTCHA no disponible"));
        return;
      }
      gre.ready(() => resolve(gre));
    };

    const gre = getGreInstance();
    if (gre?.execute) {
      handleReady();
      return;
    }

    const existing = document.getElementById("google-recaptcha-script");
    if (existing) {
      existing.addEventListener("load", handleReady, { once: true });
      existing.addEventListener("error", () => reject(new Error("No se pudo cargar reCAPTCHA")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.id = "google-recaptcha-script";
    script.src = `https://www.google.com/recaptcha/enterprise.js?render=${recaptchaSiteKey}`;
    script.async = true;
    script.defer = true;
    script.onload = handleReady;
    script.onerror = () => reject(new Error("No se pudo cargar reCAPTCHA"));
    document.head.appendChild(script);
  });
}

export function loadRecaptchaScript() {
  if (!recaptchaSiteKey) return Promise.resolve(null);
  if (loaderPromise) return loaderPromise;
  loaderPromise = waitForGrecaptcha().catch((err) => {
    loaderPromise = null;
    throw err;
  });
  return loaderPromise;
}

export async function executeRecaptcha(action = "submit") {
  const grecaptcha = await loadRecaptchaScript();
  if (!grecaptcha) return null;
  return grecaptcha.execute(recaptchaSiteKey, { action });
}

export async function sendRecaptchaToken(token, action = "submit") {
  if (!token) throw new Error("Token reCAPTCHA vacio");
  if (!recaptchaVerifyUrl) return { skipped: true, reason: "Sin endpoint de verificacion" };

  const response = await fetch(recaptchaVerifyUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, action }),
  });

  let data = null;
  try {
    data = await response.json();
  } catch (e) {
    // Ignorar errores de parseo para no ocultar respuesta del backend.
  }

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo verificar reCAPTCHA");
  }
  if (data?.success === false) {
    throw new Error(data?.error || "Verificacion reCAPTCHA rechazada");
  }

  return data || { success: true };
}

export const recaptchaConfigured = Boolean(recaptchaSiteKey);
export const recaptchaConfig = { siteKey: recaptchaSiteKey, verifyUrl: recaptchaVerifyUrl };
