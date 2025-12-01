import { useEffect, useState } from "react";
import { db } from "../firebase.js";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";

// =====================================
//   FORMATEADOR CLP GLOBAL DEL INVENTARIO
// =====================================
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

export default function Inventario() {
  const [products, setProducts] = useState([]);

  const [nombre, setNombre] = useState("");
  const [compra, setCompra] = useState("");
  const [venta, setVenta] = useState("");
  const [stock, setStock] = useState("");
  const [minimo, setMinimo] = useState("");

  // Cargar productos realtime
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "products"), (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setProducts(data);
    });

    return () => unsub();
  }, []);

  const crearProducto = async () => {
    if (!nombre || !compra || !venta || !stock)
      return alert("Completa todos los campos.");

    await addDoc(collection(db, "products"), {
      nombre,
      precioCompra: parseNumber(compra),
      precioVenta: parseNumber(venta),
      stock: parseInt(stock.replace(/\D/g, "")),
      minimo: parseInt(minimo.replace(/\D/g, "")) || 0,
      creado: serverTimestamp(),
      owner: window.currentUser?.uid || "",
    });

    setNombre("");
    setCompra("");
    setVenta("");
    setStock("");
    setMinimo("");
  };

  const actualizar = async (item, campo, valor) => {
    const ref = doc(db, "products", item.id);
    let updateValue = valor;

    if (["precioCompra", "precioVenta"].includes(campo)) {
      updateValue = parseNumber(valor);
    }

    if (["stock", "minimo"].includes(campo)) {
      updateValue = parseInt(valor.replace(/\D/g, "")) || 0;
    }

    await updateDoc(ref, { [campo]: updateValue });
  };

  const borrar = async (id) => {
    await deleteDoc(doc(db, "products", id));
  };

  return (
    <div className="page-shell">

      <div className="card">
        <h2>Inventario</h2>
        <p>Administra los productos, precios y stock. Todo se actualiza en tiempo real.</p>
      </div>

      {/* =====================
          FORMULARIO NUEVO PRODUCTO
      ===================== */}
      <div className="card inventory-main">
        <h3>Agregar producto</h3>

        <div className="form-group-row">
          <div className="form-field">
            <label>Nombre del producto</label>
            <input
              type="text"
              placeholder="Ej. Coca-Cola 1.5L"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label>Precio compra</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={compra}
              onChange={(e) => setCompra(formatCLP(e.target.value))}
            />
          </div>

          <div className="form-field">
            <label>Precio venta</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={venta}
              onChange={(e) => setVenta(formatCLP(e.target.value))}
            />
          </div>

          <div className="form-field">
            <label>Stock inicial</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={stock}
              onChange={(e) => setStock(formatCLP(e.target.value))}
            />
          </div>

          <div className="form-field">
            <label>Mínimo permitido</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={minimo}
              onChange={(e) => setMinimo(formatCLP(e.target.value))}
            />
          </div>
        </div>

        <div className="submit-container" style={{ marginTop: "0.8rem" }}>
          <button className="btn-primary" onClick={crearProducto}>
            Guardar producto
          </button>
        </div>
      </div>

      {/* =====================
          LISTA DE PRODUCTOS
      ===================== */}
      <div className="card">
        <h3>Productos registrados</h3>

        {products.length === 0 && (
          <p className="empty-text">Aún no agregas productos.</p>
        )}

        <div className="table-wrapper">
          <table className="styled-table">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Compra</th>
                <th>Venta</th>
                <th>Stock</th>
                <th>Mínimo</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {products.map((item) => (
                <tr key={item.id}>
                  {/* NOMBRE */}
                  <td>{item.nombre}</td>

                  {/* COMPRA */}
                  <td>
                    <input
                      type="text"
                      value={formatCLP(String(item.precioCompra))}
                      onChange={(e) =>
                        actualizar(item, "precioCompra", formatCLP(e.target.value))
                      }
                      inputMode="numeric"
                    />
                  </td>

                  {/* VENTA */}
                  <td>
                    <input
                      type="text"
                      value={formatCLP(String(item.precioVenta))}
                      onChange={(e) =>
                        actualizar(item, "precioVenta", formatCLP(e.target.value))
                      }
                      inputMode="numeric"
                    />
                  </td>

                  {/* STOCK */}
                  <td>
                    <input
                      type="text"
                      value={formatCLP(String(item.stock))}
                      onChange={(e) =>
                        actualizar(item, "stock", formatCLP(e.target.value))
                      }
                      inputMode="numeric"
                    />
                  </td>

                  {/* MINIMO */}
                  <td>
                    <input
                      type="text"
                      value={formatCLP(String(item.minimo))}
                      onChange={(e) =>
                        actualizar(item, "minimo", formatCLP(e.target.value))
                      }
                      inputMode="numeric"
                    />
                  </td>

                  <td>
                    <button
                      className="btn-danger"
                      onClick={() => borrar(item.id)}
                    >
                      Borrar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
