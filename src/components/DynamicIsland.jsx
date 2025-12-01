import { useEffect, useState } from "react";

export default function DynamicIsland({ event }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!event) return;

    const showTimer = setTimeout(() => setShow(true), 0);
    const hideTimer = setTimeout(() => setShow(false), 3200);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [event]);

  return (
    <div className={`dynamic-island ${show ? "show" : ""}`}>
      <div className="island-content">
        <div className="island-icon">{event?.icon}</div>
        <div className="island-text">
          <strong>{event?.title}</strong>
          <span>{event?.message}</span>
        </div>
      </div>

      {/* Glow animado detrás */}
      <div className="island-glow"></div>
    </div>
  );
}
