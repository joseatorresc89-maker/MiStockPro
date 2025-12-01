import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { db } from "../firebase";
import { formatCurrencyCLP } from "../utils/formatters.js";
import { useConfirm } from "../context/ConfirmContext.jsx";
import "./../styles/mistock.css";

export default function CxcPendientes({ owner }) {
  const [items, setItems] = useState([]);
  const [processingId, setProcessingId] = useState("");
  const [loading, setLoading] = useState(true);
  const confirmDialog = useConfirm();

  useEffect(() => {
    const base = collection(db, "cxcPendientes");
    const q = owner
      ? query(base, where("owner", "==", owner), orderBy("createdAt", "desc"))
      : query(base, orderBy("createdAt", "desc"));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const mapped = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setItems(mapped);
        setLoading(false);
      },
      (err) => {
        console.error("Error cargando CxC pendientes:", err);
        setLoading(false);
      },
    );

    return () => unsub();
  }, [owner]);

  const marcarPagado = async (item) => {
    if (processingId) return;
    const resumen = `Marcar como pagado\nCliente: ${item.nombre}\nMonto: ${formatCurrencyCLP(
      item.monto,
    )}\nFecha: ${item.fecha || "Automatica"}\n\n¿Confirmas que se pago?`;
    const ok = await confirmDialog({
      title: "Pago realizado",
      message: resumen,
      confirmText: "Mover a pagado",
    });
    if (!ok) return;
    setProcessingId(item.id);
    try {
      await addDoc(collection(db, "cxcPagados"), {
        nombre: item.nombre,
        monto: item.monto,
        comentario: item.comentario || "",
        fecha: item.fecha || "",
        fechaPago: new Date().toLocaleString(),
        pagoAt: serverTimestamp(),
        pagado: true,
        owner: item.owner || owner || null,
      });
      await deleteDoc(doc(db, "cxcPendientes", item.id));
    } catch (err) {
      console.error("Error marcando pagado:", err);
    } finally {
      setProcessingId("");
    }
  };

  const eliminar = async (id) => {
    if (processingId) return;
    const ok = await confirmDialog({
      title: "Eliminar pendiente",
      message: "Eliminar este pendiente?\n\n¿Confirmas eliminar?",
      confirmText: "Eliminar",
    });
    if (!ok) return;
    setProcessingId(id);
    try {
      await deleteDoc(doc(db, "cxcPendientes", id));
    } catch (err) {
      console.error("Error eliminando CxC:", err);
    } finally {
      setProcessingId("");
    }
  };

  return (
    <div className="cxc-list">
      {loading && <p style={{ margin: 0 }}>Cargando...</p>}
      {!loading && items.length === 0 && <p style={{ margin: 0 }}>No hay CxC pendientes.</p>}
      {items.map((item) => (
        <div className="cxc-item" key={item.id}>
          <label className="cxc-check">
            <input
              type="checkbox"
              onChange={() => marcarPagado(item)}
              disabled={processingId === item.id}
            />
            <span>Marcar pagado</span>
          </label>
          <div className="info">
            <div className="cxc-row">
              <h3>{item.nombre}</h3>
              <span className="cxc-amount">{formatCurrencyCLP(item.monto)}</span>
            </div>
            <div className="cxc-meta">
              <span>Fecha: {item.fecha || "Automatica"}</span>
            </div>
            <small className={item.comentario ? "" : "muted"}>
              {item.comentario || "Sin comentario"}
            </small>
          </div>
          <div className="cxc-actions">
            <button
              className="delete-btn btn-small"
              onClick={() => eliminar(item.id)}
              disabled={processingId === item.id}
            >
              Eliminar
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
