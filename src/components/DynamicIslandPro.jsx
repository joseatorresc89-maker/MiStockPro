import { useEffect, useState } from "react";
import "./dynamicIslandPro.css";

export default function DynamicIslandPro({ event }) {
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!event) return;

    setVisible(true);
    setExpanded(!!event.autoExpand);

    const timer = setTimeout(() => {
      setExpanded(false);
      setTimeout(() => setVisible(false), 220);
    }, event.duration || 5500);

    return () => clearTimeout(timer);
  }, [event?._ts]);

  if (!event) return null;

  return (
    <div className={`island-wrapper ${visible ? "show" : ""}`}>
      <div className={`island-pro ${expanded ? "expanded" : ""}`} onClick={() => setExpanded((v) => !v)}>
        <div className="small-view">
          {event.emoji && <span className="icon">{event.emoji}</span>}
          <span className="title">{event.title}</span>
        </div>

        {expanded && (
          <div className="expanded-view">
            {event.type === "approve-user" && (
              <div className="approve-widget" onClick={(e) => e.stopPropagation()}>
                <div className="approve-title">Nuevo registro</div>
                <div className="approve-email">{event.email}</div>

                <div className="approve-buttons">
                  <button className="reject-btn" onClick={() => event.onReject?.(event.uid)}>
                    Rechazar
                  </button>
                  <button className="approve-btn" onClick={() => event.onApprove?.(event.uid)}>
                    Aprobar
                  </button>
                </div>
              </div>
            )}

            {event.body && <div className="body">{event.body}</div>}
          </div>
        )}
      </div>
    </div>
  );
}
