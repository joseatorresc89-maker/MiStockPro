import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, getIdTokenResult } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, functions } from "../firebase/firebase";
import { httpsCallable } from "firebase/functions";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [claims, setClaims] = useState(null);

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u || null);
      setClaims(null);
      if (!u) return;
      const token = await getIdTokenResult(u, true);
      setClaims(token?.claims || null);
      const email = u.email || token?.claims?.username || "";

      await setDoc(
        doc(db, "users", u.uid),
        { email, lastLoginAt: serverTimestamp() },
        { merge: true }
      );
    });
  }, []);

  const loginWithEmail = (email, password) => signInWithEmailAndPassword(auth, email, password);

  const registerWithEmail = async (email, password) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);

    // users + cola de aprobación
    await setDoc(doc(db, "users", cred.user.uid), {
      email,
      role: "pending",
      status: "pending",
      createdAt: serverTimestamp()
    }, { merge: true });

    await setDoc(doc(db, "pending_users", cred.user.uid), {
      email,
      status: "pending",
      createdAt: serverTimestamp()
    }, { merge: true });

    // notificación al admin
    await setDoc(doc(db, "admin_notifications", `${cred.user.uid}_${Date.now()}`), {
      type: "new_user",
      uid: cred.user.uid,
      email,
      createdAt: serverTimestamp(),
      status: "unread"
    });

    return cred;
  };

  const logout = () => signOut(auth);

  // Passkeys (FaceID/TouchID) con FirebaseWebAuthn
  const signInPasskey = () => signInWithPasskey(auth, functions);
  const registerPasskey = (name) => createUserWithPasskey(auth, functions, name);
  const linkPasskey = (name) => linkWithPasskey(auth, functions, name);

  const isAdmin = !!claims?.admin || claims?.role === "admin";
  const role = claims?.role || "unknown";

  const approveUser = httpsCallable(functions, "approveUser");
  const rejectUser = httpsCallable(functions, "rejectUser");

  const value = useMemo(() => ({
    user,
    claims,
    role,
    isAdmin,
    loginWithEmail,
    registerWithEmail,
    logout,
    signInPasskey,
    registerPasskey,
    linkPasskey,
    approveUser,
    rejectUser
  }), [user, claims, role, isAdmin]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("AuthProvider missing");
  return ctx;
};
