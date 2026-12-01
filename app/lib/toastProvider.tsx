"use client";

import React, { ReactNode, useContext, useMemo } from "react";
import { Toast, useToastProvider } from "@/app/lib/toast";

type ToastActions = {
  addToast: (message: string, type?: "success" | "error" | "info") => void;
  removeToast: (id: string) => void;
};

// Full state, read only by the toast container
export const ToastContext = React.createContext<({ toasts: Toast[] } & ToastActions) | undefined>(undefined);

// Stable actions only: components that just show toasts (product grids, forms) don't
// re-render every time a toast appears or disappears
const ToastActionsContext = React.createContext<ToastActions | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const { toasts, addToast, removeToast } = useToastProvider();
  const actions = useMemo(() => ({ addToast, removeToast }), [addToast, removeToast]);
  const value = useMemo(() => ({ toasts, ...actions }), [toasts, actions]);

  return (
    <ToastActionsContext.Provider value={actions}>
      <ToastContext.Provider value={value}>{children}</ToastContext.Provider>
    </ToastActionsContext.Provider>
  );
}

// Export useToast hook for use in client components
export function useToast() {
  const context = useContext(ToastActionsContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
