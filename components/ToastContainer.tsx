"use client";

import { useEffect, useState } from "react";

interface Toast {
  id: number;
  tableName: string;
  hours: number;
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    function handler(e: Event) {
      const { tableName, hours } = (
        e as CustomEvent<{ tableName: string; hours: number }>
      ).detail;
      const id = Date.now();
      setToasts((prev) => [...prev, { id, tableName, hours }]);
    }
    window.addEventListener("table-hour-alert", handler);
    return () => window.removeEventListener("table-hour-alert", handler);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-center gap-4 px-6 py-5 rounded-2xl shadow-2xl pointer-events-auto"
          style={{
            backgroundColor: "#0B5B55",
            color: "#F6F1E8",
            border: "1px solid rgba(255,255,255,0.15)",
            minWidth: "340px",
            animation: "tb-slide-in 0.3s ease-out",
          }}
        >
          <span className="text-4xl leading-none">⏰</span>
          <div className="flex-1">
            <div className="font-bold text-base">{toast.tableName}</div>
            <div style={{ opacity: 0.75, fontSize: "0.875rem", marginTop: "2px" }}>
              {toast.hours} hour{toast.hours > 1 ? "s" : ""} elapsed
            </div>
          </div>
          <button
            onClick={() =>
              setToasts((prev) => prev.filter((t) => t.id !== toast.id))
            }
            className="opacity-50 hover:opacity-100 transition-opacity text-2xl leading-none"
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
