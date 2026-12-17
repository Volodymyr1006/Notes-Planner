import { createContext, useContext } from "react";
import type { AppState } from "@/lib/dashboard/types";

type Store = {
  state: AppState;
  /** Merges the changed parts into the state. */
  update: (change: (state: AppState) => Partial<AppState>) => void;
  toast: (message: string) => void;
};

export const AppContext = createContext<Store | null>(null);

export function useApp() {
  const store = useContext(AppContext);
  if (!store) throw new Error("useApp must be used inside the dashboard");
  return store;
}
