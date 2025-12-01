import { createContext, useCallback, useContext, useMemo, useState } from "react";

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState({
    open: false,
    title: "",
    message: "",
    confirmText: "OK",
    cancelText: "Cancelar",
    resolve: null,
  });

  const close = useCallback((value) => {
    setDialog((prev) => {
      if (prev.resolve) {
        prev.resolve(value);
      }
      return { ...prev, open: false, resolve: null };
    });
  }, []);

  const confirm = useCallback(
    ({ title = "Confirmar", message = "", confirmText = "OK", cancelText = "Cancelar" }) =>
      new Promise((resolve) => {
        setDialog({
          open: true,
          title,
          message,
          confirmText,
          cancelText,
          resolve,
        });
      }),
    [],
  );

  const value = useMemo(() => ({ confirm }), [confirm]);

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      {dialog.open && (
        <div className="confirm-overlay">
          <div className="confirm-modal" role="dialog" aria-modal="true" aria-label={dialog.title}>
            <header className="confirm-header">
              <div className="confirm-dot" />
              <span>{dialog.title}</span>
            </header>
            <div className="confirm-body">
              {dialog.message.split("\n").map((line, idx) => (
                <p key={idx} className="confirm-line">
                  {line.trim() === "" ? "\u00a0" : line}
                </p>
              ))}
            </div>
            <div className="confirm-actions">
              <button className="confirm-btn ghost" type="button" onClick={() => close(false)}>
                {dialog.cancelText}
              </button>
              <button className="confirm-btn solid" type="button" onClick={() => close(true)}>
                {dialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error("useConfirm debe usarse dentro de ConfirmProvider");
  }
  return ctx.confirm;
}
