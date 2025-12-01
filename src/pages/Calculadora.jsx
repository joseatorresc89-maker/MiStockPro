import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { formatNumber } from "../utils/formatters.js";

function Calculadora() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    pricePerKg: "",
    amount: "",
  });

  const price = Number(form.pricePerKg) || 0;
  const amount = Number(form.amount) || 0;
  const quantity = price > 0 && amount > 0 ? amount / price : 0;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const reset = () => setForm({ pricePerKg: "", amount: "" });

  if (!user) return <div className="card">Debes iniciar sesion.</div>;

  return (
    <div className="card calc-shell">
      <div className="calc-header">
        <div>
          <p className="eyebrow">Calculadora</p>
          <h2 className="calc-title">Calcula la entrega segun el monto</h2>
          <p className="hero-sub" style={{ margin: 0 }}>
            Convierte un monto en CLP al peso equivalente segun el valor por kilo.
          </p>
        </div>
        <div className="calc-badge">
          <span className="calc-chip">Kg ↔ CLP</span>
        </div>
      </div>

      <div className="calc-grid">
        <div className="calc-card calc-single">
          <div className="calc-step">
            <div className="step-number">1</div>
            <div>
              <div className="calc-label">Valor por kilo (CLP)</div>
              <p className="muted small">Precio total del producto o costo por kilo.</p>
            </div>
          </div>
          <input
            name="pricePerKg"
            type="number"
            min="0"
            step="100"
            value={form.pricePerKg}
            onChange={handleChange}
            placeholder="Ej: 5000"
            className="calc-input"
          />

          <div className="calc-step" style={{ marginTop: "0.65rem" }}>
            <div className="step-number">2</div>
            <div>
              <div className="calc-label">Monto que paga el cliente (CLP)</div>
              <p className="muted small">¿Cuanto CLP quiere comprar?</p>
            </div>
          </div>
          <input
            name="amount"
            type="number"
            min="0"
            step="100"
            value={form.amount}
            onChange={handleChange}
            placeholder="Ej: 25000"
            className="calc-input"
          />

          <div className="calc-result">
            <div>
              <p className="muted small" style={{ margin: 0 }}>
                Cantidad a entregar
              </p>
              <h3 className="calc-result-value">{formatNumber(quantity, 2)} kg</h3>
            </div>
            <button className="btn-ghost" type="button" onClick={reset}>
              Limpiar
            </button>
          </div>
        </div>

        <div className="calc-side">
          <div className="calc-tip">
            <div className="calc-tip-title">Tips rapidos</div>
            <ul>
              <li>Si cambias el valor por kilo, la cantidad se ajusta automaticamente.</li>
              <li>Usa montos enteros (CLP) para evitar redondeos al entregar.</li>
              <li>Redondea la entrega segun tu politica (ej. 2 decimales).</li>
            </ul>
          </div>
          <div className="calc-summary">
            <div className="calc-summary-row">
              <span>Valor por kilo</span>
              <strong>{form.pricePerKg ? `${formatNumber(price)} CLP` : "—"}</strong>
            </div>
            <div className="calc-summary-row">
              <span>Monto recibido</span>
              <strong>{form.amount ? `${formatNumber(amount)} CLP` : "—"}</strong>
            </div>
            <div className="calc-summary-row total">
              <span>Entrega estimada</span>
              <strong>{formatNumber(quantity, 2)} kg</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Calculadora;
