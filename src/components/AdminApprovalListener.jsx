import { useEffect, useRef } from "react";
import { collection, limit, onSnapshot, query, updateDoc, where } from "firebase/firestore";
import { useAuth } from "../context/AuthContext";
import { useUi } from "../context/UiContext";
import { db } from "../firebase/firebase";

export default function AdminApprovalListener() {
  const { approveUser, rejectUser } = useAuth();
  const { showIsland } = useUi();
  const handled = useRef(new Set());
  const showIslandRef = useRef(showIsland);

  useEffect(() => {
    showIslandRef.current = showIsland;
  }, [showIsland]);

  useEffect(() => {
    const q = query(
      collection(db, "admin_notifications"),
      where("status", "==", "unread"),
      limit(10)
    );

    const unsub = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        const doc = change.doc;
        const data = doc.data();
        if (!data || data.type !== "new_user") return;
        if (handled.current.has(doc.id)) return;
        handled.current.add(doc.id);

        const email = data.email || "Nuevo usuario";
        const uid = data.uid;

        updateDoc(doc.ref, { status: "read" }).catch((err) => {
          console.error("No se pudo marcar como leida la notificacion", err);
        });

        const notify = (payload) => showIslandRef.current?.(payload);

        const approve = async (userId) => {
          try {
            await approveUser({ uid: userId });
            await updateDoc(doc.ref, { status: "approved" }).catch(() => {});
            notify({
              emoji: "OK",
              title: "Usuario aprobado",
              body: email,
              duration: 3200,
            });
          } catch (err) {
            console.error("Error aprobando usuario", err);
            notify({
              emoji: "!!",
              title: "Error al aprobar",
              body: err?.message || "",
              autoExpand: true,
              duration: 5200,
            });
          }
        };

        const reject = async (userId) => {
          try {
            await rejectUser({ uid: userId });
            await updateDoc(doc.ref, { status: "rejected" }).catch(() => {});
            notify({
              emoji: "!!",
              title: "Usuario rechazado",
              body: email,
              duration: 3200,
            });
          } catch (err) {
            console.error("Error rechazando usuario", err);
            notify({
              emoji: "!!",
              title: "Error al rechazar",
              body: err?.message || "",
              autoExpand: true,
              duration: 5200,
            });
          }
        };

        notify({
          type: "approve-user",
          title: "Nuevo usuario",
          email,
          uid,
          autoExpand: true,
          duration: 15000,
          onApprove: approve,
          onReject: reject,
        });
      });
    });

    return () => unsub();
  }, [approveUser, rejectUser]);

  return null;
}
