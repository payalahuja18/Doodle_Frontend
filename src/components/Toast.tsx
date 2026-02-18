import { memo } from 'react';
import { useToast } from '../contexts/ToastContext';

function ToastListInner() {
  const ctx = useToast();
  if (!ctx) return null;
  const { toasts, dismiss } = ctx;

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 max-w-sm"
      role="region"
      aria-label="Notifications"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="alert"
          className={`animate-fade-in px-4 py-3 rounded-xl shadow-lg border backdrop-blur-sm ${
            t.type === 'error'
              ? 'bg-red-50/95 border-red-200 text-red-800'
              : t.type === 'success'
              ? 'bg-emerald-50/95 border-emerald-200 text-emerald-800'
              : 'bg-white/95 border-stone-200 text-stone-800'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-medium">{t.message}</p>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="text-stone-400 hover:text-stone-600 shrink-0"
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export const Toast = memo(ToastListInner);
