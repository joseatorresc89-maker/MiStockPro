import { useEffect, useState } from "react";
import { collection, deleteDoc, doc, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { formatCurrencyCLP } from "../utils/formatters.js";
import { useConfirm } from "../context/ConfirmContext.jsx";
import "./../styles/mistock.css";

export default function CxcHistorial({ owner }) {
  const [pagados, setPagados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState("");
  const confirmDialog = useConfirm();

  useEffect(() => {
    const base = collection(db, "cxcPagados");
    const q = owner
      ? query(base, where("owner", "==", owner), orderBy("pagoAt", "desc"))
      : query(base, orderBy("pagoAt", "desc"));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setPagados(data);
        setLoading(false);
      },
      (err) => {
        console.error("Error cargando historial CxC:", err);
        setLoading(false);
      },
    );

    return () => unsub();
  }, [owner]);

  const eliminar = async (id) => {
    if (processingId) return;
    const ok = await confirmDialog({
      title: "Eliminar pagado",
      message: "Eliminar este registro pagado?\n\n¿Confirmas eliminar?",
      confirmText: "Eliminar",
    });
    if (!ok) return;
    setProcessingId(id);
    try {
      await deleteDoc(doc(db, "cxcPagados", id));
    } catch (err) {
      console.error("Error eliminando historial CxC:", err);
    } finally {
      setProcessingId("");
    }
  };

  return (
    <div className="cxc-list">
      {loading && <p style={{ margin: 0 }}>Cargando...</p>}
      {!loading && pagados.length === 0 && <p style={{ margin: 0 }}>No hay registros pagados.</p>}
      {pagados.map((item) => (
        <div className="cxc-item paid" key={item.id}>
          <div className="icon-circle">✓</div>
          <div className="info">
            <div className="cxc-row">
              <h3>{item.nombre}</h3>
              <span className="cxc-amount">{formatCurrencyCLP(item.monto)}</span>
            </div>
            <div className="cxc-meta">
              <span>Pago: {item.fechaPago || "Sin fecha"}</span>
              {item.fecha && <span>Creado: {item.fecha}</span>}
            </div>
            <small className={item.comentario ? "" : "muted"}>
              {item.comentario || "Sin comentario"}
            </small>
          </div>
          <button
            className="delete-btn btn-small"
            onClick={() => eliminar(item.id)}
            disabled={processingId === item.id}
          >
            Eliminar
          </button>
        </div>
      ))}
    </div>
  );
}
