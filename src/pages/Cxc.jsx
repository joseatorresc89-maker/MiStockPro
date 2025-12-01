import { useEffect, useState } from "react";
import { db } from "../firebase.js";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

// ===============
// FORMATEADORES CLP
// ===============
const formatCLP = (value) => {
  if (!value) return "";
  const cleaned = value.replace(/\D/g, "");
  if (!cleaned) return "";
  return parseInt(cleaned, 10).toLocaleString("es-CL");
};

const parseFormattedNumber = (value) => {
  if (!value) return 0;
  return Number(value.replace(/\./g, ""));
};

export default function Cxc() {
  const [nombre, setNombre] = useState("");
  const [monto, setMonto] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [pendientes, setPendientes] = useState([]);
  const [pagados, setPagados] = useState([]);

  // =====================
  // Cargar datos
  // =====================
  useEffect(() => {
    const unsubPend = onSnapshot(collection(db, "cxcPendientes"), (snap) => {
      setPendientes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubPag = onSnapshot(collection(db, "cxcPagados"), (snap) => {
      setPagados(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubPend();
      unsubPag();
    };
  }, []);

  // =====================
  // Crear registro
  // =====================
  const crearPendiente = async () => {
    if (!nombre || !monto) return alert("Completa nombre y monto.");

    await addDoc(collection(db, "cxcPendientes"), {
      nombre,
      descripcion,
      monto: parseFormattedNumber(monto),
      creado: serverTimestamp(),
      owner: window.currentUser?.uid || "", // Respetar tus reglas
    });

    setNombre("");
    setMonto("");
    setDescripcion("");
  };

  // =====================
  // Marcar como pagado
  // =====================
  const marcarPagado = async (item) => {
    const refPend = doc(db, "cxcPendientes", item.id);
    const refPag = collection(db, "cxcPagados");

    await deleteDoc(refPend);
    await addDoc(refPag, {
      ...item,
      pagado: true,
      owner: item.owner,
      timestamp: serverTimestamp(),
    });
  };

  // =====================
  // Eliminar pagado
  // =====================
  const borrarPagado = async (id) => {
    await deleteDoc(doc(db, "cxcPagados", id));
  };

  // =====================
  // Actualizar monto pendiente (editable)
  // =====================
  const actualizarMonto = async (item, nuevoValor) => {
    const ref = doc(db, "cxcPendientes", item.id);
    await updateDoc(ref, {
      monto: parseFormattedNumber(nuevoValor),
    });
  };

  return (
    <div className="page-shell">
      <div className="card">
        <h2>Cuentas por Cobrar</h2>
        <p>Registra deudas pendientes y márcalas como pagadas.</p>
      </div>

      {/* FORMULARIO */}
      <div className="card">
        <h3>Nuevo registro</h3>

        <label>Nombre</label>
        <input
          type="text"
          placeholder="Cliente / Persona"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />

        <label>Monto</label>
        <input
          type="text"
          inputMode="numeric"
          placeholder="0"
          value={monto}
          onChange={(e) => setMonto(formatCLP(e.target.value))}
        />

        <label>Descripción</label>
        <textarea
          placeholder="Opcional..."
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
        />

        <button className="btn-primary" style={{ marginTop: "0.8rem" }} onClick={crearPendiente}>
          Guardar deuda
        </button>
      </div>

      {/* LISTADO PENDIENTES */}
      <div className="card">
        <h3>Pendientes</h3>

        {pendientes.length === 0 && <p className="empty-text">No hay deudas pendientes.</p>}

        {pendientes.map((item) => (
          <div key={item.id} className="user-row">
            <div>
              <div className="user-email">{item.nombre}</div>
              <div className="user-meta">
                {item.descripcion || "Sin descripción"}
                <br />
                <strong>${item.monto.toLocaleString("es-CL")}</strong>
              </div>

              {/* Editar Monto */}
              <input
                className="login-input"
                style={{ marginTop: "6px" }}
                value={formatCLP(String(item.monto))}
                onChange={(e) => {
                  const formatted = formatCLP(e.target.value);
                  actualizarMonto(item, formatted);
                }}
              />
            </div>

            <div className="user-actions">
              <button className="btn-success" onClick={() => marcarPagado(item)}>
                Pagado
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* LISTADO PAGADOS */}
      <div className="card">
        <h3>Pagados</h3>

        {pagados.length === 0 && <p className="empty-text">No hay pagos registrados.</p>}

        {pagados.map((item) => (
          <div key={item.id} className="user-row">
            <div>
              <div className="user-email">{item.nombre}</div>
              <div className="user-meta">
                {item.descripcion || "Sin descripción"}
                <br />
                <strong>${item.monto.toLocaleString("es-CL")}</strong>
              </div>
            </div>

            <div className="user-actions">
              <button className="btn-danger" onClick={() => borrarPagado(item.id)}>
                Borrar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
