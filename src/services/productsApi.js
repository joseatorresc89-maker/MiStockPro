import {
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase.js";
import { createTransaction } from "./transactionsApi.js";

// Escuchar inventario del usuario en tiempo real
export function listenProducts(uid, callback) {
  const q = query(collection(db, "products"), where("owner", "==", uid));
  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(list);
  });
}

// Crear producto (se registra también una transacción de tipo "stock_in")
export async function createProduct(uid, data) {
  const productsCol = collection(db, "products");
  const stock = Number(data.stock);

  const docRef = await addDoc(productsCol, {
    ...data,
    stock,
    owner: uid,
    createdAt: serverTimestamp(),
  });

  // Registro de transacción (no bloquea la creación del producto si falla)
  try {
    await createTransaction(uid, {
      type: "stock_in",
      productId: docRef.id,
      productName: data.name,
      qtyChange: stock,
      previousStock: 0,
      newStock: stock,
      notes: data.observation || "Ingreso inicial de stock",
    });
  } catch (err) {
    console.error("No se pudo registrar la transacción de stock_in:", err);
  }

  return docRef;
}

// Editar producto (registra transacción de ajuste de stock si se entrega prevStock)
export async function updateProduct(id, data, options = {}) {
  const { prevStock, observation } = options;
  const ref = doc(db, "products", id);
  await updateDoc(ref, data);

  if (typeof prevStock === "number" && data.stock !== undefined) {
    const newStock = Number(data.stock);
    const qtyChange = newStock - prevStock;
    try {
      await createTransaction(data.owner || options.uid, {
        type: "stock_update",
        productId: id,
        productName: data.name,
        qtyChange,
        previousStock: prevStock,
        newStock,
        notes: observation || "Ajuste de stock",
      });
    } catch (err) {
      console.error("No se pudo registrar transacción de stock_update:", err);
    }
  }
}

// Eliminar producto
export async function deleteProduct(id) {
  const ref = doc(db, "products", id);
  return await deleteDoc(ref);
}
