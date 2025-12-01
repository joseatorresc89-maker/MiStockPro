import {
  collection,
  addDoc,
  doc,
  getDoc,
  updateDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase.js";
import { createTransaction } from "./transactionsApi.js";

// Crear una venta + transacción de tipo "sale"
export async function createSale(uid, sale) {
  const salesCol = collection(db, "sales");

  const safeTotal = Math.max(0, Number(sale.totalAmount) || 0);
  const safeNet = Math.max(0, Number(sale.netProfit) || 0);
  const safeReinv = Math.max(0, Number(sale.reinvestmentFund) || 0);

  const docRef = await addDoc(salesCol, {
    ...sale,
    totalAmount: safeTotal,
    total: safeTotal, // compat con vistas antiguas
    netProfit: safeNet,
    reinvestmentFund: safeReinv,
    owner: uid,
    createdAt: serverTimestamp(),
  });

  await createTransaction(uid, {
    type: "sale",
    productId: sale.productId,
    productName: sale.productName,
    qtyChange: -Number(sale.qty),
    previousStock: sale.previousStock ?? null,
    newStock: sale.newStock ?? null,
    totalAmount: safeTotal,
    netProfit: safeNet,
    reinvestmentFund: safeReinv,
    saleId: docRef.id,
    notes: sale.notes || "",
  });

  return docRef;
}

// Marcar venta como devuelta y reponer stock
export async function refundSale(uid, sale) {
  if (!sale?.productId || !sale?.id) {
    throw new Error("Faltan datos de la venta para devolver.");
  }

  const productRef = doc(db, "products", sale.productId);
  const productSnap = await getDoc(productRef);
  const currentStock = Number(productSnap.data()?.stock) || 0;
  const qty = Number(sale.qty) || 0;
  const newStock = currentStock + qty;

  await updateDoc(productRef, { stock: newStock });

  const saleRef = doc(db, "sales", sale.id);
  await updateDoc(saleRef, {
    refunded: true,
    refundAt: serverTimestamp(),
  });

  await createTransaction(uid, {
    type: "sale_refund",
    productId: sale.productId,
    productName: sale.productName,
    qtyChange: qty,
    previousStock: currentStock,
    newStock,
    totalAmount: sale.totalAmount,
    netProfit: sale.netProfit,
    reinvestmentFund: sale.reinvestmentFund,
    saleId: sale.id,
    notes: sale.notes || "Devolución de venta",
  });
}

// Escuchar ventas del usuario en tiempo real
export function listenSales(uid, callback) {
  const q = query(
    collection(db, "sales"),
    where("owner", "==", uid),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));
    callback(list);
  });
}
