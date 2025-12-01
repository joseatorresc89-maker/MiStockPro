import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { useConfirm } from "../context/ConfirmContext.jsx";
import "./../styles/mistock.css";

export default function RegistrarCxc({ owner, onClose, onSaved }) {
  const [nombre, setNombre] = useState("");
  const [monto, setMonto] = useState("");
  const [comentario, setComentario] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const confirmDialog = useConfirm();

  const guardar = async () => {
    setError("");
    if (saving) return;
    if (!owner) {
      setError("Debe iniciar sesion para registrar CxC.");
      return;
    }
    if (!nombre || !monto) {
      setError("Ingresa nombre y monto.");
      return;
    }
    const montoNum = Number(monto);
    if (!Number.isFinite(montoNum) || montoNum <= 0) {
      setError("El monto debe ser mayor a 0.");
      return;
    }
    const resumen = `Registrar CxC\nNombre: ${nombre}\nMonto: ${montoNum}\nComentario: ${comentario || "Sin comentario"}\n\n¿Confirmas guardar?`;
    const ok = await confirmDialog({
      title: "Registrar CxC",
      message: resumen,
      confirmText: "Guardar",
    });
    if (!ok) return;
    try {
      setSaving(true);
      await addDoc(collection(db, "cxcPendientes"), {
        nombre: nombre.trim(),
        monto: montoNum,
        comentario: comentario.trim(),
        fecha: new Date().toLocaleDateString(),
        createdAt: serverTimestamp(),
        pagado: false,
        owner,
      });
      setNombre("");
      setMonto("");
      setComentario("");
      if (onSaved) onSaved();
      if (onClose) onClose();
    } catch (err) {
      console.error("Error guardando CxC:", err);
      setError("No se pudo guardar. Revisa permisos de Firestore.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card cxc-card">
      <div className="cxc-section-head">
        <h2 className="card-title">Registrar CxC</h2>
        {onClose && (
          <button className="btn-ghost btn-small" type="button" onClick={onClose}>
            Cerrar
          </button>
        )}
      </div>

      <input
        className="input"
        placeholder="Nombre"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
      />

      <input
        className="input"
        placeholder="Monto"
        type="number"
        min="1"
        value={monto}
        onChange={(e) => setMonto(e.target.value)}
      />

      <textarea
        className="input"
        placeholder="Comentario"
        value={comentario}
        onChange={(e) => setComentario(e.target.value)}
      />

      {error && <p style={{ color: "#c0392b", margin: 0 }}>{error}</p>}

      <button className="primary-btn" onClick={guardar} disabled={saving}>
        {saving ? "Guardando..." : "Guardar"}
      </button>
    </section>
  );
}
