import { useEffect, useState } from "react";
import { db } from "../firebase.js";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";

// ===============================
//     FORMAT CLP GLOBAL
// ===============================
const formatCLP = (value) => {
  if (!value) return "0";
  const cleaned = value.toString().replace(/\D/g, "");
  if (!cleaned) return "0";
  return parseInt(cleaned, 10).toLocaleString("es-CL");
};

const parseNumber = (value) => {
  if (!value) return 0;
  return Number(value.toString().replace(/\./g, ""));
};

// ===============================
//        FILTROS DE FECHAS
// ===============================
const isToday = (date) => {
  const d = new Date(date);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
};

const isThisWeek = (date) => {
  const d = new Date(date);
  const now = new Date();
  const firstDay = now.getDate() - now.getDay();
  const weekStart = new Date(now.setDate(firstDay));
  const weekEnd = new Date(now.setDate(firstDay + 6));
  return d >= weekStart && d <= weekEnd;
};

const isThisMonth = (date) => {
  const d = new Date(date);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
};

// ===============================
//        COMPONENTE PRINCIPAL
// ===============================
export default function Balance() {
  const [sales, setSales] = useState([]);
  const [filter, setFilter] = useState("mes");

  // ===============================
  //   CARGAR VENTAS EN TIEMPO REAL
  // ===============================
  useEffect(() => {
    const q = query(collection(db, "sales"), orderBy("timestamp", "desc"));

    const uns = onSnapshot(q, (snap) => {
      const data = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        fecha: d.data().timestamp?.toDate() || null,
      }));
      setSales(data);
    });

    return () => uns();
  }, []);

  // ===============================
  //       FILTRAR POR FECHA
  // ===============================
  const filtered = sales.filter((s) => {
    if (!s.fecha) return false;

    switch (filter) {
      case "dia":
        return isToday(s.fecha);
      case "semana":
        return isThisWeek(s.fecha);
      case "mes":
        return isThisMonth(s.fecha);
      default:
        return true;
    }
  });

  // ===============================
  //     CALCULAR TOTALES
  // ===============================
  const totalVentas = filtered.reduce((acc, s) => acc + parseNumber(s.total), 0);
  const totalCostos = filtered.reduce(
    (acc, s) => acc + parseNumber(s.cantidad) * parseNumber(s.precioUnitario),
    0
  );
  const ganancia = totalVentas - totalCostos;

  return (
    <div className="page-shell">
      {/* ============================== */}
      {/* TITULO PRINCIPAL */}
      {/* ============================== */}
      <div className="card">
        <h2>Balance general</h2>
        <p style={{ color: "#6b7280" }}>
          Resumen de ventas, costos y ganancias de tu negocio.
        </p>
      </div>

      {/* ============================== */}
      {/*  FILTROS DE TIEMPO */}
      {/* ============================== */}
      <div className="card" style={{ display: "flex", gap: "0.5rem" }}>
        <button
          className={`btn-ghost ${filter === "dia" ? "active" : ""}`}
          onClick={() => setFilter("dia")}
        >
          Hoy
        </button>
        <button
          className={`btn-ghost ${filter === "semana" ? "active" : ""}`}
          onClick={() => setFilter("semana")}
        >
          Semana
        </button>
        <button
          className={`btn-ghost ${filter === "mes" ? "active" : ""}`}
          onClick={() => setFilter("mes")}
        >
          Mes
        </button>
        <button
          className={`btn-ghost ${filter === "todo" ? "active" : ""}`}
          onClick={() => setFilter("todo")}
        >
          Todo
        </button>
      </div>

      {/* ============================== */}
      {/*      MÉTRICAS PRINCIPALES */}
      {/* ============================== */}
      <div className="stats-grid">
        {/* Total Ventas */}
        <div className="stat-pill">
          <div className="stat-label">Ventas</div>
          <span className="stat-value">${formatCLP(totalVentas)}</span>
        </div>

        {/* Costos */}
        <div className="stat-pill">
          <div className="stat-label">Costos</div>
          <span className="stat-value">${formatCLP(totalCostos)}</span>
        </div>

        {/* Ganancia */}
        <div className="stat-pill">
          <div className="stat-label">Ganancia</div>
          <span
            className="stat-value"
            style={{
              color: ganancia >= 0 ? "#089f6d" : "#dc2626",
              fontWeight: 900,
            }}
          >
            ${formatCLP(ganancia)}
          </span>
        </div>
      </div>

      {/* ============================== */}
      {/*     HISTORIAL DE VENTAS */}
      {/* ============================== */}
      <div className="card">
        <h3>Ventas registradas</h3>

        {filtered.length === 0 ? (
          <p style={{ color: "#6b7280" }}>No hay ventas en este periodo.</p>
        ) : (
          <div className="table-scroll">
            <table className="styled-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Unidades</th>
                  <th>Total</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id}>
                    <td>{s.nombre}</td>
                    <td>{s.cantidad}</td>
                    <td>${formatCLP(s.total)}</td>
                    <td>{s.fecha ? s.fecha.toLocaleString("es-CL") : "Sin fecha"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
