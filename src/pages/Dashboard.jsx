import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../firebase.js";
import { useAuth } from "../context/AuthContext.jsx";
import "../styles/Dashboard.css";
import { formatCurrencyCLP } from "../utils/formatters.js";

const formatCLP = (value) => {
  const num = Number(value || 0);
  if (!Number.isFinite(num)) return "$0";
  return `$${num.toLocaleString("es-CL")}`;
};

const toDate = (ts) => {
  if (!ts) return null;
  if (typeof ts.toDate === "function") return ts.toDate();
  const d = new Date(ts);
  return Number.isNaN(d.getTime()) ? null : d;
};

const isToday = (date) => {
  if (!date) return false;
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
};

export default function Dashboard() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [pendientes, setPendientes] = useState([]);
  const [goal, setGoal] = useState(0);
  const [goalDays, setGoalDays] = useState(0);
  const [sign, setSign] = useState("");
  const { user } = useAuth();
  const [updatedAt, setUpdatedAt] = useState(null);
  const [showSignPicker, setShowSignPicker] = useState(false);
  const [hideSignButton, setHideSignButton] = useState(false);
  const [showGoalButton, setShowGoalButton] = useState(true);
  const [motivationSeed, setMotivationSeed] = useState(() => Date.now());

  useEffect(() => {
    const unsubSales = onSnapshot(query(collection(db, "sales"), orderBy("fecha", "desc")), (snap) => {
      setSales(
        snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          fecha: toDate(d.data().fecha || d.data().timestamp || d.data().creado),
        })),
      );
    });

    const unsubProducts = onSnapshot(collection(db, "products"), (snap) => {
      setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubPend = onSnapshot(collection(db, "cxcPendientes"), (snap) => {
      setPendientes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubSales();
      unsubProducts();
      unsubPend();
    };
  }, []);

  useEffect(() => {
    const readPrefs = () => {
      setGoal(Number(localStorage.getItem("mistock_goal")) || 0);
      setGoalDays(Number(localStorage.getItem("mistock_goal_days")) || 0);
      setSign(localStorage.getItem("mistock_sign") || "");
    };
    readPrefs();
    window.addEventListener("storage", readPrefs);
    return () => window.removeEventListener("storage", readPrefs);
  }, []);

  const clamp = (v) => Math.max(0, Number(v) || 0);
  const totalSalesAmount = useMemo(
    () => sales.reduce((acc, s) => acc + clamp(s.totalAmount ?? s.total), 0),
    [sales],
  );
  const roundToHundred = (v) => Math.round(v / 100) * 100;
  const goalProgress = goal > 0 ? Math.min(100, (totalSalesAmount / goal) * 100) : 0;
  const dailyProjection = goal > 0 && goalDays > 0 ? roundToHundred(goal / goalDays) : 0;

  const ventasHoy = useMemo(() => {
    return sales
      .filter((s) => isToday(s.fecha))
      .reduce((acc, s) => acc + Number(s.total || 0), 0);
  }, [sales]);

  const cxcPendientes = pendientes.length;

  const stockBajo = useMemo(() => {
    return products.filter((p) => {
      const st = Number(p.stock || 0);
      const min = Number(p.minimo || 0);
      return min > 0 && st <= min;
    }).length;
  }, [products]);

  const ultimoMovimiento = useMemo(() => {
    const withFecha = sales
      .filter((s) => s.fecha)
      .sort((a, b) => (b.fecha?.getTime() || 0) - (a.fecha?.getTime() || 0));
    if (!withFecha.length) return "Sin movimientos";
    const s = withFecha[0];
    const label = s.nombre || "Venta";
    const qty = s.cantidad || 0;
    return `${label} - ${qty} u.`;
  }, [sales]);

  const nombreUsuario = user?.displayName || user?.email || "Usuario";
  const signSymbols = {
    aries: "\u2648",
    tauro: "\u2649",
    geminis: "\u264a",
    cancer: "\u264b",
    leo: "\u264c",
    virgo: "\u264d",
    libra: "\u264e",
    escorpio: "\u264f",
    sagitario: "\u2650",
    capricornio: "\u2651",
    acuario: "\u2652",
    piscis: "\u2653",
    default: "\u2728",
  };
  const displaySign = (s) => {
    if (!s) return "Signo pendiente";
    return s.charAt(0).toUpperCase() + s.slice(1);
  };
  const hashString = (text) =>
    text.split("").reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 0);
  const motivaPorSigno = (s) => {
    const base = {
      aries: [
        "Confia en tu impulso, pero mide tus pasos.",
        "Lidera con valentia, pero escucha a tu equipo.",
        "Hoy ganaras si avanzas sin prisa y sin pausa.",
        "Tu energia abre puertas si ordenas prioridades.",
      ],
      tauro: [
        "Constancia y calma te acercan a la meta.",
        "Cuida tus recursos; la paciencia paga.",
        "Pequenos ajustes te daran grandes frutos.",
        "Tu estabilidad inspira confianza a otros.",
      ],
      geminis: [
        "Comunica tus ideas, hoy te escuchan.",
        "Escucha el doble, habla con claridad.",
        "Una nueva conexion trae oportunidades.",
        "Tu curiosidad hoy es tu mejor aliado.",
      ],
      cancer: [
        "Protege tu energia y celebra los pequenos logros.",
        "Tu intuicion te guia, sigue tu corazon.",
        "Rodeate de quienes te suman paz.",
        "El cuidado que das vuelve en buenas noticias.",
      ],
      leo: [
        "Lidera con generosidad, brillas mas cuando sumas.",
        "Tu confianza inspira, usa ese poder para crear.",
        "El reconocimiento llega si compartes el foco.",
        "Tu audacia abre camino; manten la calma al decidir.",
      ],
      virgo: [
        "Organiza tu plan, el detalle marcara la diferencia.",
        "Cada mejora suma, manten el orden y fluye.",
        "Tu precision hoy es tu superpoder.",
        "Simplifica y gana velocidad; confia en tu metodo.",
      ],
      libra: [
        "Equilibra esfuerzo y descanso para avanzar.",
        "Negocia con calma, todos ganan con tu tacto.",
        "Un ajuste de balance te acerca al objetivo.",
        "Tu diplomacia hoy resuelve un pendiente.",
      ],
      escorpio: [
        "Tu enfoque es tu fuerza, usalo con estrategia.",
        "Profundiza, ahi esta la respuesta.",
        "Transforma un reto en impulso renovado.",
        "Tu intuicion detecta riesgos; escucha esa alerta.",
      ],
      sagitario: [
        "Expande tus horizontes, prueba algo nuevo.",
        "Tu optimismo contagia, comparte tu vision.",
        "Planifica el viaje y disfruta el trayecto.",
        "Una idea audaz necesita un primer paso hoy.",
      ],
      capricornio: [
        "Disciplina y paciencia, la recompensa llega.",
        "Tu constancia hoy rinde dividendos.",
        "Paso firme: tu meta se acerca.",
        "Estructura y claridad te hacen avanzar mas rapido.",
      ],
      acuario: [
        "Innovar te favorece, piensa distinto.",
        "Una idea original puede simplificar tu dia.",
        "Comparte tu vision, alguien la potenciara.",
        "Rompe la rutina con un enfoque mas simple.",
      ],
      piscis: [
        "Escucha tu intuicion, hoy esta afinada.",
        "Tu sensibilidad es guia, no la minimices.",
        "Suenas en grande, lleva uno de esos suenos a accion.",
        "Empatia y foco te abren un nuevo camino.",
      ],
      default: [
        "Hoy es buen dia para avanzar con claridad y calma.",
        "Respira, prioriza y avanza un paso a la vez.",
        "Enfocate en lo esencial, lo demas puede esperar.",
        "Un ajuste simple hoy evita problemas manana.",
      ],
    };
    const key = s || "default";
    const list = base[key] || base.default;
    if (!list.length) return [];
    const idx = hashString(key) % list.length;
    return [list[idx], ...list.filter((_, i) => i !== idx)];
  };
  const motivationList = motivaPorSigno(sign);
  const motivationMessage = useMemo(() => {
    if (!motivationList.length) return "";
    const idx = motivationSeed % motivationList.length;
    return motivationList[idx];
  }, [motivationList, motivationSeed]);

  const handleSetGoal = () => {
    const input = prompt("Ingresa meta de ingresos (CLP)", goal || "");
    if (input === null) return;
    const daysInput = prompt("Ingresa numero de dias para cumplir la meta", goalDays || "");
    if (daysInput === null) return;
    const val = Number(input);
    const daysVal = Number(daysInput);
    if (!Number.isFinite(val) || val <= 0) return alert("Meta invalida");
    if (!Number.isFinite(daysVal) || daysVal <= 0) return alert("Dias invalidos");
    localStorage.setItem("mistock_goal", String(val));
    localStorage.setItem("mistock_goal_days", String(daysVal));
    setGoal(val);
    setGoalDays(daysVal);
    setUpdatedAt(new Date());
    setShowGoalButton(false);
  };

  const handleSignChange = (e) => {
    const val = e.target.value;
    localStorage.setItem("mistock_sign", val);
    setSign(val);
    setUpdatedAt(new Date());
    setHideSignButton(true);
    setShowSignPicker(false);
    setMotivationSeed(Date.now()); // refresca el mensaje por inicio de sesion
  };

  return (
    <div className="dash-container">
      <h2 className="dash-title">Hola {nombreUsuario} ??</h2>
      <p className="dash-subtitle">Resumen de tu dia</p>

      <div className="goal-card-light" style={{ marginTop: "12px", position: "relative" }}>
        <div className="goal-head">
          <div>
            <h4 className="goal-title">Meta de ingresos</h4>
            <p className="muted" style={{ fontSize: "12px" }}>
              Tu avance: {goalProgress.toFixed(1)}%
            </p>
          </div>
          {showGoalButton && (
            <button
              className="pill-primary"
              type="button"
              onClick={handleSetGoal}
              style={{
                padding: "0.15rem 0.25rem",
                fontSize: "10px",
                minWidth: "auto",
                background: "transparent",
                color: "#e67b5b",
                border: "1px solid #e5eaf5",
                boxShadow: "none",
                position: "absolute",
                top: "6px",
                right: "6px",
              }}
            >
              {goal > 0 ? "✏️" : "+"}
            </button>
          )}
        </div>
        <div
          style={{
            display: "flex",
            gap: "1rem",
            alignItems: "flex-start",
            justifyContent: "space-between",
          }}
        >
          <div
            className="goal-stats-lite"
            onClick={() => {
              if (!showGoalButton) setShowGoalButton(true);
            }}
            style={{ cursor: showGoalButton ? "default" : "pointer" }}
          >
            <div>Meta: {goal > 0 ? formatCurrencyCLP(goal) : "No definida"}</div>
            <div>Logrado: {formatCurrencyCLP(totalSalesAmount)}</div>
            {goal > 0 && goalDays > 0 && (
              <div>Proyeccion diaria: {formatCurrencyCLP(dailyProjection)} / dia</div>
            )}
            {updatedAt && <div className="muted">Actualizado</div>}
          </div>

          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "50%",
              background: `conic-gradient(#1e8bff ${goalProgress * 3.6}deg, #e5eaf5 0)`,
              display: "grid",
              placeItems: "center",
              fontWeight: 800,
              color: "#1f2a44",
              fontSize: "12px",
              border: "1px solid #e5eaf5",
              flexShrink: 0,
            }}
            aria-label={`Avance ${goalProgress.toFixed(1)}%`}
          >
            {goalProgress.toFixed(0)}%
          </div>
        </div>
      </div>

      <div className="sign-card" style={{ marginTop: "12px", position: "relative" }}>
        <div className="sign-head">
          <div
            className="sign-symbol"
            role="button"
            tabIndex={0}
            onClick={() => setShowSignPicker((v) => !v)}
            onKeyDown={(e) => {
              if (e.key === "Enter") setShowSignPicker((v) => !v);
            }}
            style={{ cursor: "pointer" }}
          >
            {signSymbols[sign] || signSymbols.default}
          </div>
          <div style={{ flex: 1 }}>
            <div className="sign-title">{displaySign(sign)}</div>
            <div className="muted">{motivationMessage}</div>
          </div>
          {(!hideSignButton || showSignPicker) && (
            <button
              type="button"
              className="btn-ghost btn-small"
              onClick={() => setShowSignPicker((v) => !v)}
              style={{
                padding: "0.12rem 0.2rem",
                fontSize: "10px",
                minWidth: "auto",
                background: "transparent",
                border: "1px solid #e5eaf5",
                position: "absolute",
                top: "6px",
                right: "6px",
              }}
            >
              ✏️
            </button>
          )}
        </div>
        {showSignPicker && (
          <div className="sign-actions" style={{ justifyContent: "flex-start", gap: "8px" }}>
            <select
              value={sign}
              onChange={handleSignChange}
              className="btn-ghost"
              style={{ padding: "0.35rem 0.45rem", borderRadius: "10px", border: "1px solid #e5eaf5" }}
            >
              <option value="">Selecciona tu signo</option>
              <option value="aries">Aries</option>
              <option value="tauro">Tauro</option>
              <option value="geminis">Geminis</option>
              <option value="cancer">Cancer</option>
              <option value="leo">Leo</option>
              <option value="virgo">Virgo</option>
              <option value="libra">Libra</option>
              <option value="escorpio">Escorpio</option>
              <option value="sagitario">Sagitario</option>
              <option value="capricornio">Capricornio</option>
              <option value="acuario">Acuario</option>
              <option value="piscis">Piscis</option>
            </select>
          </div>
        )}
      </div>

      {/* TARJETAS */}
      <div className="dash-grid">
        <div className="dash-card">
          <span className="dash-label">Ventas hoy</span>
          <h3 className="dash-value">{formatCLP(ventasHoy)}</h3>
        </div>

        <div className="dash-card">
          <span className="dash-label">CXC pendientes</span>
          <h3 className="dash-value">{cxcPendientes} clientes</h3>
        </div>

        <div className="dash-card dash-warning">
          <span className="dash-label">Stock bajo</span>
          <h3 className="dash-value">{stockBajo} productos</h3>
        </div>

        <div className="dash-card">
          <span className="dash-label">Ultimo movimiento</span>
          <h3 className="dash-value">{ultimoMovimiento}</h3>
        </div>
      </div>
    </div>
  );
}
