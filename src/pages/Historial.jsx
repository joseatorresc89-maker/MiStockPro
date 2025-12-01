import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { listenSales, refundSale } from "../services/salesApi.js";
import { formatCurrencyCLP } from "../utils/formatters.js";
import { useConfirm } from "../context/ConfirmContext.jsx";

function Historial() {
  const { user } = useAuth();
  const confirmDialog = useConfirm();
  const [sales, setSales] = useState([]);
  const [processing, setProcessing] = useState(null);

  useEffect(() => {
    if (!user) return;
    const unsub = listenSales(user.uid, setSales);
    return () => unsub();
  }, [user]);

  const totals = useMemo(() => {
    const clamp = (v) => Math.max(0, Number(v) || 0);
    const totalVentas = sales.reduce((acc, s) => acc + clamp(s.totalAmount ?? s.total), 0);
    return { totalVentas, count: sales.length };
  }, [sales]);

  if (!user) {
    return <div style={{ padding: "1rem" }}>Debes iniciar sesión.</div>;
  }

    const handleRefund = async (sale) => {
    if (sale.refunded) return;
    const resumen = `Devolver venta
Producto: ${sale.productName || "Sin nombre"}
Cantidad: ${sale.qty ?? "-"}
Total: ${formatCurrencyCLP(Math.max(0, Number(sale.totalAmount ?? sale.total) || 0))}

Esto repondra el stock y marcara la venta como devuelta.
Confirmas?`;
    const ok = await confirmDialog({
      title: "Devolver venta",
      message: resumen,
      confirmText: "Devolver",
    });
    if (!ok) return;
    setProcessing(sale.id);
    try {
      await refundSale(user.uid, sale);
    } catch (err) {
      console.error("Error devolviendo venta:", err);
      alert("No se pudo devolver la venta");
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div className="card">
      <h2>Historial de transacciones</h2>
      <p>Consulta todas tus ventas.</p>

      <div className="stats-row" style={{ marginTop: "0.75rem" }}>
        <div className="stat-pill">
          <span className="stat-label">Ventas</span>
          <strong className="stat-value">{totals.count}</strong>
        </div>
        <div className="stat-pill">
          <span className="stat-label">Total vendido</span>
          <strong className="stat-value">{formatCurrencyCLP(totals.totalVentas)}</strong>
        </div>
      </div>

      <div className="card" style={{ marginTop: "1rem" }}>
        <h3>Ventas recientes</h3>
        {sales.length === 0 && <p>No hay ventas registradas aún.</p>}
        {sales.length > 0 && (
          <div className="sales-history">
            {sales.map((s) => (
              <div key={s.id} className="sales-history-item">
                <strong>Total:</strong>{" "}
                {formatCurrencyCLP(Math.max(0, Number(s.totalAmount ?? s.total) || 0))}
                {s.refunded && (
                  <span style={{ marginLeft: "8px", color: "#b0403d", fontWeight: 700 }}>
                    (Devuelta)
                  </span>
                )}
                {s.productName && (
                  <div style={{ marginTop: "0.15rem", fontWeight: 700 }}>
                    Producto: {s.productName}
                  </div>
                )}
                <div style={{ color: "#aeb4c7", fontSize: "0.9rem" }}>
                  {s.createdAt?.toDate ? s.createdAt.toDate().toLocaleString() : ""}
                </div>
                {s.discount > 0 && (
                  <div style={{ marginTop: "0.15rem", color: "#5a6473" }}>
                    Descuento: {formatCurrencyCLP(Math.max(0, Number(s.discount) || 0))}
                  </div>
                )}
                {s.notes && (
                  <div style={{ marginTop: "0.25rem", fontStyle: "italic", color: "#5a6473" }}>
                    Observación: {s.notes}
                  </div>
                )}
                <div style={{ marginTop: "0.25rem" }}>
                  {(s.items || []).map((it, idx) => (
                    <span key={idx} style={{ marginRight: "6px" }}>
                      {it.name} (x{it.quantity})
                    </span>
                  ))}
                </div>
                {!s.refunded && (
                  <div style={{ marginTop: "0.35rem" }}>
                    <button
                      className="btn-check btn-small"
                      onClick={() => handleRefund(s)}
                      disabled={processing === s.id}
                    >
                      {processing === s.id ? "Procesando..." : "Realizar devolución"}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Historial;
