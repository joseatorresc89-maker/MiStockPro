import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { collection, deleteDoc, doc, onSnapshot, updateDoc } from "firebase/firestore";
import { useAuth } from "../context/AuthContext.jsx";
import { db } from "../firebase.js";
import { listenSales } from "../services/salesApi.js";
import { getUserDoc } from "../services/usersApi.js";
import { formatCurrencyCLP } from "../utils/formatters.js";
import { showToast } from "../utils/toast.js";
import { useConfirm } from "../context/ConfirmContext.jsx";

function Admin() {
  const { user } = useAuth();
  const confirmDialog = useConfirm();
  const [sales, setSales] = useState([]);
  const [profile, setProfile] = useState(null);
  const [users, setUsers] = useState([]);
  const [openActions, setOpenActions] = useState(null);
  const [showUsers, setShowUsers] = useState(false);
  const [goal, setGoal] = useState(() => {
    const stored = localStorage.getItem("mistock_goal");
    return stored ? Number(stored) || 0 : 0;
  });
  const [goalDays, setGoalDays] = useState(() => {
    const stored = localStorage.getItem("mistock_goal_days");
    return stored ? Number(stored) || 0 : 0;
  });
  const [sign, setSign] = useState(() => localStorage.getItem("mistock_sign") || "");
  const [now, setNow] = useState(new Date());
  const [showSignPicker, setShowSignPicker] = useState(false);
  const ownerEmail = "joseatorresc89@gmail.com";

  useEffect(() => {
    if (!user) return;
    getUserDoc(user.uid)
      .then((doc) => setProfile(doc))
      .catch((err) => console.error("Error obteniendo userDoc:", err));
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const unsub = listenSales(user.uid, setSales);
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(collection(db, "users"), (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      setUsers(list);
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(id);
  }, []);

  const clamp = (v) => Math.max(0, Number(v) || 0);
  const totalSalesAmount = useMemo(
    () => sales.reduce((acc, s) => acc + clamp(s.totalAmount ?? s.total), 0),
    [sales],
  );
  const roundToHundred = (v) => Math.round(v / 100) * 100;
  const goalProgress = goal > 0 ? Math.min(100, (totalSalesAmount / goal) * 100) : 0;
  const dailyProjection = goal > 0 && goalDays > 0 ? roundToHundred(goal / goalDays) : 0;

  const isOwner = user?.email === ownerEmail || profile?.role === "admin";
  const userLabel = (uid) => {
    const u = users.find((x) => x.id === uid);
    return u?.displayName || u?.email || uid;
  };

  const updateStatus = async (uid, newStatus) => {
    const nombre = userLabel(uid);
    const ok = await confirmDialog({
      title: "Cambiar estado",
      message: `Cambiar estado de ${nombre} a ${newStatus}.\n\n¿Confirmas?`,
      confirmText: "Confirmar",
    });
    if (!ok) return;
    const ref = doc(db, "users", uid);
    await updateDoc(ref, { status: newStatus });
    showToast(`Estado: ${newStatus}`);
  };

  const makeAdmin = async (uid) => {
    const nombre = userLabel(uid);
    const ok = await confirmDialog({
      title: "Dar rol admin",
      message: `Dar rol admin a ${nombre}.\n\n¿Confirmas?`,
      confirmText: "Dar admin",
    });
    if (!ok) return;
    const ref = doc(db, "users", uid);
    await updateDoc(ref, { role: "admin" });
    showToast("Rol actualizado a admin");
  };

  const deleteUser = async (uid) => {
    const nombre = userLabel(uid);
    const ok = await confirmDialog({
      title: "Eliminar usuario",
      message: `Eliminar usuario ${nombre}.\n\n¿Confirmas eliminar?`,
      confirmText: "Eliminar",
    });
    if (!ok) return;
    const ref = doc(db, "users", uid);
    await deleteDoc(ref);
    showToast("Usuario eliminado");
  };

  const handleSetGoal = () => {
    const input = prompt("Ingresa meta de ingresos (CLP)", goal || "");
    if (input === null) return;
    const daysInput = prompt("Ingresa numero de dias para cumplir la meta", goalDays || "");
    if (daysInput === null) return;
    const val = Number(input);
    const daysVal = Number(daysInput);
    if (!Number.isFinite(val) || val < 0) return;
    if (!Number.isFinite(daysVal) || daysVal <= 0) return;
    setGoal(val);
    setGoalDays(daysVal);
    localStorage.setItem("mistock_goal", String(val));
    localStorage.setItem("mistock_goal_days", String(daysVal));
    showToast("Meta guardada");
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
    const ordered = [list[idx], ...list.filter((_, i) => i !== idx)];
    return ordered;
  };

  const handleSignChange = (e) => {
    const val = e.target.value;
    setSign(val);
    localStorage.setItem("mistock_sign", val);
  };

  const motivation = motivaPorSigno(sign);

  const signSymbols = {
    aries: "♈",
    tauro: "♉",
    geminis: "♊",
    cancer: "♋",
    leo: "♌",
    virgo: "♍",
    libra: "♎",
    escorpio: "♏",
    sagitario: "♐",
    capricornio: "♑",
    acuario: "♒",
    piscis: "♓",
    default: "♍",
  };

  const displaySign = (s) => {
    if (!s) return "Sin signo";
    const label = s.charAt(0).toUpperCase() + s.slice(1);
    return label;
  };

  const buildCalendar = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const first = new Date(year, month, 1);
    const start = first.getDay(); // domingo = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = Array.from({ length: start }, () => null).concat(
      Array.from({ length: daysInMonth }, (_, i) => i + 1),
    );
    return cells;
  };

  const calendarDays = buildCalendar(now);
  const monthName = now.toLocaleDateString("es-ES", { month: "long", year: "numeric" });
  const dateStr = now.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const dayStr = now.toLocaleDateString("es-ES", { weekday: "long" });
  const today = now.getDate();

  if (!user) {
    return <div style={{ padding: "1rem" }}>Debes iniciar sesion.</div>;
  }

  return (
    <div className="home-shell">
      <div className="home-grid">
        <section className="card home-left">
          <div className="home-left-head">
            <h3 className="animated-title">⚡ Accesos directos</h3>
            {isOwner && (
              <button
                className="nav-bubble"
                type="button"
                onClick={() => setShowUsers((v) => !v)}
                style={{ minWidth: "120px", padding: "0.5rem 0.85rem" }}
              >
                Panel admin
              </button>
            )}
          </div>
          <div className="quick-links">
            <Link to="/inventario" className="quick-bubble">
              🧺 Inventario
            </Link>
            <Link to="/ventas" className="quick-bubble">
              💰 Ventas
            </Link>
            <Link to="/calculadora" className="quick-bubble">
              🧮 Calculadora
            </Link>
          </div>

          <div className="goal-card-light">
            <div className="goal-head">
              <div>
                <h4 className="goal-title">Meta de ingresos</h4>
                <p className="muted">Define y monitorea tu objetivo de ventas</p>
              </div>
              <button className="pill-primary" onClick={handleSetGoal}>
                {goal > 0 ? "Editar meta" : "Definir meta"}
              </button>
            </div>
            <div className="goal-stats-lite">
              <div>Meta: {goal > 0 ? formatCurrencyCLP(goal) : "No definida"}</div>
              <div>
                Cumplimiento: {formatCurrencyCLP(totalSalesAmount)} ({goalProgress.toFixed(1)}%)
              </div>
              {goal > 0 && goalDays > 0 && (
                <div>Proyeccion diaria: {formatCurrencyCLP(dailyProjection)} / dia</div>
              )}
            </div>
            <div className="progress-shell colorful" style={{ marginTop: "0.45rem" }}>
              <div className="progress-bar" style={{ width: `${goalProgress}%` }} />
            </div>
          </div>

          {isOwner && showUsers && (
            <div className="goal-card-light">
              <h4 className="goal-title">Panel de usuarios</h4>
              {users.length === 0 && <p style={{ margin: 0 }}>No hay usuarios registrados aun.</p>}
              {users.length > 0 && (
                <div className="user-list">
                  {users.map((u) => (
                    <div key={u.id} className="user-row">
                      <div>
                        <strong>{u.displayName || "Sin nombre"}</strong>
                        <div className="user-email">{u.email}</div>
                        <div className="user-meta">
                          Rol: {u.role || "user"} · Estado: {u.status || "pending"}
                        </div>
                      </div>
                      <div className="user-actions">
                        {u.id === user.uid ? (
                          <span className="badge badge-compact">Es tu cuenta</span>
                        ) : u.status !== "approved" ? (
                          <>
                            <button className="btn-small" onClick={() => updateStatus(u.id, "approved")}>
                              Aprobar
                            </button>
                            <button
                              className="btn-ghost btn-small"
                              onClick={() => updateStatus(u.id, "rejected")}
                            >
                              Rechazar
                            </button>
                            {u.role !== "admin" && (
                              <button className="btn-small" onClick={() => makeAdmin(u.id)}>
                                Hacer admin
                              </button>
                            )}
                            <button className="btn-danger btn-small" onClick={() => deleteUser(u.id)}>
                              Eliminar
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              className="btn-ghost btn-small"
                              onClick={() => setOpenActions((prev) => (prev === u.id ? null : u.id))}
                              aria-label="Mas acciones"
                            >
                              •••
                            </button>
                            {openActions === u.id && (
                              <div className="user-actions-menu">
                                {u.role !== "admin" && (
                                  <button className="btn-small" onClick={() => makeAdmin(u.id)}>
                                    Hacer admin
                                  </button>
                                )}
                                <button
                                  className="btn-ghost btn-small"
                                  onClick={() => updateStatus(u.id, "rejected")}
                                >
                                  Rechazar
                                </button>
                                <button
                                  className="btn-danger btn-small"
                                  onClick={() => deleteUser(u.id)}
                                >
                                  Eliminar
                                </button>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        <section className="card home-right">
          <div className="sign-card">
            <div className="sign-head">
              <div className="sign-symbol">{signSymbols[sign] || signSymbols.default}</div>
              <div>
                <div className="sign-title">{displaySign(sign)}</div>
                <div className="muted">{motivation[0]}</div>
              </div>
            </div>
            <p className="sign-message">{motivation[1] || motivation[0]}</p>
            {showSignPicker && (
              <select
                value={sign}
                onChange={(e) => {
                  handleSignChange(e);
                  setShowSignPicker(false);
                }}
                className="btn-ghost"
                style={{ padding: "0.5rem 0.7rem", borderRadius: "12px", marginTop: "0.4rem" }}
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
            )}
            <div className="sign-actions">
              <button
                className="btn-ghost btn-small ellipsis-btn"
                type="button"
                onClick={() => setShowSignPicker((v) => !v)}
                aria-label="Elegir signo"
              >
                ...
              </button>
            </div>
          </div>

          <div className="calendar-lite">
            <div className="calendar-lite-head">
              <div>
                <div className="muted">Hoy</div>
                <strong>
                  {dayStr}, {dateStr}
                </strong>
              </div>
              <div className="muted" style={{ textTransform: "capitalize" }}>
                {monthName}
              </div>
            </div>
            <div className="calendar-grid">
              {["D", "L", "M", "X", "J", "V", "S"].map((d) => (
                <span key={d} className="cal-head">
                  {d}
                </span>
              ))}
              {calendarDays.map((d, idx) => (
                <span
                  key={idx}
                  className={`cal-cell ${d === today ? "today" : ""} ${!d ? "empty" : ""}`}
                >
                  {d || ""}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>

    </div>
  );
}

export default Admin;
