import { createContext, useContext, useMemo, useState } from "react";

const UiContext = createContext(null);

export function UiProvider({ children }) {
  const [islandEvent, setIslandEvent] = useState(null);

  const showIsland = (event) => setIslandEvent({ ...event, _ts: Date.now() });

  const value = useMemo(() => ({ islandEvent, showIsland }), [islandEvent]);
  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export const useUi = () => {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error("UiProvider missing");
  return ctx;
};
