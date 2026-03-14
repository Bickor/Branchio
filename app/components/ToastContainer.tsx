'use client';

import React from 'react';
import { X, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { useToast, type ToastType } from '@/app/hooks/useToast';

const ICON: Record<ToastType, React.ReactNode> = {
  error: <AlertCircle size={18} className="shrink-0" />,
  success: <CheckCircle size={18} className="shrink-0" />,
  info: <Info size={18} className="shrink-0" />,
};

const STYLE: Record<ToastType, string> = {
  error: 'bg-red-600 text-white',
  success: 'bg-green-600 text-white',
  info: 'bg-blue-600 text-white',
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map(t => (
        <div
          key={t.id}
          className={`flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm animate-slide-in ${STYLE[t.type]}`}
        >
          {ICON[t.type]}
          <span className="flex-1">{t.message}</span>
          <button
            onClick={() => removeToast(t.id)}
            className="shrink-0 opacity-80 hover:opacity-100 transition"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
