import React, { createContext, useContext, useState, useEffect } from "react";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "warning" | "info";

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

interface ToastItemProps {
  key?: string;
  toast: Toast;
  onRemove: (id: string) => void;
}

function ToastItem({ toast, onRemove }: ToastItemProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(toast.id);
    }, 4000); // Auto close after 4 seconds
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  let bgClass = "bg-slate-900 border-slate-800 text-white";
  let Icon = Info;
  let iconColor = "text-sky-400";

  if (toast.type === "success") {
    bgClass = "bg-emerald-950/90 border-emerald-500/30 text-emerald-100 backdrop-blur-md";
    Icon = CheckCircle2;
    iconColor = "text-emerald-400";
  } else if (toast.type === "error") {
    bgClass = "bg-rose-950/90 border-rose-500/30 text-rose-100 backdrop-blur-md";
    Icon = XCircle;
    iconColor = "text-rose-400";
  } else if (toast.type === "warning") {
    bgClass = "bg-amber-955/90 border-amber-500/30 text-amber-100 backdrop-blur-md";
    Icon = AlertTriangle;
    iconColor = "text-amber-400";
  }

  return (
    <div
      className={`flex items-start gap-3 p-4 rounded-xl border shadow-xl transition-all duration-300 pointer-events-auto transform translate-y-0 animate-fade-in ${bgClass}`}
    >
      <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${iconColor}`} />
      <div className="flex-1 text-sm font-medium leading-relaxed leading-snug">
        {toast.message}
      </div>
      <button
        onClick={() => onRemove(toast.id)}
        className="text-gray-400 hover:text-white transition-colors duration-150 rounded p-0.5 hover:bg-white/10"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = React.useCallback((message: string, type: ToastType = "success") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const removeToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const contextValue = React.useMemo(() => ({ showToast, removeToast }), [showToast, removeToast]);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {/* Toast Render Portal Container */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-3 pointer-events-none max-w-sm w-full">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
