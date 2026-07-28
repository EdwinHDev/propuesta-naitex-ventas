'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  title?: string;
  message: string;
  type: ToastType;
  duration?: number;
}

interface ToastContextValue {
  toast: (toast: Omit<Toast, 'id'>) => void;
  toasts: Toast[];
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const toast = useCallback(({ title, message, type = 'success', duration = 3000 }: Omit<Toast, 'id'>) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, title, message, type, duration }]);

    setTimeout(() => {
      removeToast(id);
    }, duration);
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ toast, toasts, removeToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 max-w-md w-full pointer-events-none">
        {toasts.map(t => (
          <div
            key={t.id}
            className="flex items-start gap-3 p-4 rounded-lg border bg-neutral-950/90 backdrop-blur-md shadow-lg pointer-events-auto transition-all animate-in slide-in-from-bottom-5 duration-200 border-neutral-800"
            style={{
              borderColor:
                t.type === 'success'
                  ? 'hsl(158 64% 52% / 0.2)'
                  : t.type === 'error'
                  ? 'rgba(239, 68, 68, 0.2)'
                  : 'rgba(59, 130, 246, 0.2)',
            }}
          >
            {t.type === 'success' && <CheckCircle2 className="size-5 text-emerald-400 shrink-0 mt-0.5" />}
            {t.type === 'error' && <AlertCircle className="size-5 text-red-400 shrink-0 mt-0.5" />}
            {t.type === 'info' && <Info className="size-5 text-blue-400 shrink-0 mt-0.5" />}

            <div className="flex-1">
              {t.title && <h4 className="text-sm font-semibold text-neutral-200">{t.title}</h4>}
              <p className="text-sm text-neutral-300">{t.message}</p>
            </div>

            <button
              onClick={() => removeToast(t.id)}
              className="text-neutral-500 hover:text-neutral-300 cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
