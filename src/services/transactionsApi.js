// src/services/transactionsApi.js
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase.js";

const transactionsCol = collection(db, "transactions");

export async function createTransaction(uid, data) {
  return await addDoc(transactionsCol, {
    ...data,
    owner: uid,
    createdAt: serverTimestamp(),
  });
}

// Escuchar todas las transacciones del usuario (ordenadas por fecha)
export function listenTransactions(uid, callback) {
  const q = query(
    transactionsCol,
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
