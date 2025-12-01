import { useEffect, useState } from "react";
import { db } from "../firebase.js";
import {
  collection,
  addDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
  doc,
} from "firebase/firestore";

// ===============================
//     FORMATEADORES CLP
// ===============================
const formatCLP = (value) => {
  if (!value) return "";
  const cleaned = value.replace(/\D/g, "");
  if (!cleaned) return "";
  return parseInt(cleaned, 10).toLocaleString("es-CL");
};

const parseNumber = (value) => {
  if (!value) return 0;
  return Number(value.replace(/\./g, ""));
};

export default function Ventas() {
  const [products, setProducts] = useState([]);
  const [productoId, setProductoId] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [precioUnitario, setPrecioUnitario] = useState("");
  const [total, setTotal] = useState("");

  // Cargar productos realtime
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "products"), (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setProducts(data);
    });

    return () => unsub();
  }, []);

  // Autocalcula total cuando cambian cantidad o precio
  useEffect(() => {
    const q = parseNumber(cantidad);
    const pu = parseNumber(precioUnitario);
    const nextTotal = !q || !pu ? "" : formatCLP(String(q * pu));
    const timer = setTimeout(() => setTotal(nextTotal), 0);
    return () => clearTimeout(timer);
  }, [cantidad, precioUnitario]);

  // Registrar venta
  const registrarVenta = async () => {
    if (!productoId || !cantidad || !precioUnitario)
      return alert("Completa todos los campos.");

    const product = products.find((p) => p.id === productoId);
    if (!product) return alert("Producto inválido.");

    const q = parseNumber(cantidad);
    const pu = parseNumber(precioUnitario);

    if (q > product.stock) return alert("No hay suficiente stock.");

    // Registrar venta
    await addDoc(collection(db, "sales"), {
      productoId,
      nombre: product.nombre,
      cantidad: q,
      precioUnitario: pu,
      total: q * pu,
      fecha: serverTimestamp(),
      owner: product.owner || "",
    });

    // Descontar stock
    const ref = doc(db, "products", product.id);
    await updateDoc(ref, {
      stock: product.stock - q,
    });

    // Notificación Dynamic Island (si existe)
    if (window.notifySale) {
      window.notifySale(product.nombre, q);
    }

    setCantidad("");
    setPrecioUnitario("");
    setTotal("");
  };

  return (
    <div className="page-shell">
      <div className="card">
        <h2>Registrar venta</h2>
        <p>Descuenta stock automáticamente y queda registrado en historial.</p>
      </div>

      <div className="card sales-single">
        <div className="sales-compact">
          <div className="sales-compact-row">
            <div className="sale-card">
              <label>Producto</label>
              <select
                value={productoId}
                onChange={(e) => {
                  setProductoId(e.target.value);
                  const p = products.find((x) => x.id === e.target.value);
                  if (p) {
                    setPrecioUnitario(formatCLP(String(p.precioVenta || 0)));
                  }
                }}
              >
                <option value="">Selecciona un producto</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} — Stock {p.stock}
                  </option>
                ))}
              </select>
            </div>

            <div className="sale-card">
              <label>Cantidad</label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={cantidad}
                onChange={(e) => setCantidad(formatCLP(e.target.value))}
              />
            </div>
          </div>

          <div className="sales-compact-row">
            <div className="sale-card">
              <label>Precio unitario</label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={precioUnitario}
                onChange={(e) => setPrecioUnitario(formatCLP(e.target.value))}
              />
            </div>

            <div className="sale-card">
              <label>Total</label>
              <input type="text" value={total} readOnly />
            </div>
          </div>

          <div className="sale-actions">
            <button className="btn-primary" onClick={registrarVenta}>
              Registrar venta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
