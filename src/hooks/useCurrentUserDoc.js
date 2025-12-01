import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext.jsx";

export function useCurrentUserDoc() {
  const { user } = useAuth();
  const [userDoc, setUserDoc] = useState(null);

  useEffect(() => {
    if (!user) return;

    const ref = doc(db, "users", user.uid);
    const unsub = onSnapshot(ref, (snap) => {
      setUserDoc(snap.exists() ? { id: snap.id, ...snap.data() } : null);
    });

    return () => unsub();
  }, [user]);

  return userDoc;
}
