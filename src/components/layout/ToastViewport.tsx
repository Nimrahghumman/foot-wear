import React from 'react';
import { Check, Info, AlertCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function ToastViewport() {
  const { toasts } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-20 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto bg-[#141413] text-[#FAF7F2] border border-[#3A362E] px-4 py-3 shadow-xl flex items-center gap-3 text-xs font-medium"
        >
          {toast.type === 'success' && <Check className="w-4 h-4 text-[#C69C53] shrink-0" />}
          {toast.type === 'info' && <Info className="w-4 h-4 text-[#C69C53] shrink-0" />}
          {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-[#E06C75] shrink-0" />}
          <span className="leading-snug">{toast.title}</span>
        </div>
      ))}
    </div>
  );
}
