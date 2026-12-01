import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

interface Toast {
  id: number;
  message: string;
  tone: ToastTone;
  action?: ToastAction;
}

interface ToastState {
  toasts: Toast[];
  push: (message: string, tone?: ToastTone, action?: ToastAction) => void;
  dismiss: (id: number) => void;
}

let n = 0;
export const useToast = create<ToastState>()((set) => ({
  toasts: [],
  push: (message, tone = 'success', action) => {
    const id = ++n;
    set((s) => ({ toasts: [...s.toasts, { id, message, tone, action }] }));
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const toast = (message: string, tone?: ToastTone, action?: ToastAction) =>
  useToast.getState().push(message, tone, action);

function ToastItem({ item, onDismiss }: { item: Toast; onDismiss: (id: number) => void }) {
  const [pausado, setPausado] = useState(false);
  const timerRef = useRef<number | null>(null);
  const duracaoMs = item.action ? 6000 : 4000;

  useEffect(() => {
    if (pausado) return;
    timerRef.current = window.setTimeout(() => onDismiss(item.id), duracaoMs);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [item.id, onDismiss, pausado, duracaoMs]);

  return (
    <div
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
      className={cn(
        'pointer-events-auto flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg max-w-md',
        'border-line bg-surface text-fg',
      )}
    >
      {item.tone === 'success' ? (
        <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
      ) : item.tone === 'info' ? (
        <Info className="size-4 text-brand shrink-0" />
      ) : (
        <AlertTriangle className="size-4 text-red-500 shrink-0" />
      )}
      <span className="flex-1 leading-snug">{item.message}</span>
      {item.action && (
        <button
          type="button"
          onClick={() => {
            item.action?.onClick();
            onDismiss(item.id);
          }}
          className="rounded-lg bg-brand/10 px-2.5 py-1 text-xs font-bold text-brand hover:bg-brand/20 transition-colors cursor-pointer shrink-0"
        >
          {item.action.label}
        </button>
      )}
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label="Fechar aviso"
        className="rounded-md p-1 text-muted hover:text-fg hover:bg-surface-2 transition-colors cursor-pointer shrink-0"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}

export function Toaster() {
  const toasts = useToast((s) => s.toasts);
  const dismiss = useToast((s) => s.dismiss);
  const hostRef = useRef<HTMLDivElement>(null);

  // Promove o Toaster ao topo absoluto da Top Layer (acima de qualquer <dialog>.showModal() já aberto)
  useEffect(() => {
    const el = hostRef.current as (HTMLDivElement & { showPopover?: () => void; hidePopover?: () => void }) | null;
    if (!el || typeof el.showPopover !== 'function') return;
    try {
      if (toasts.length > 0) {
        if (el.matches(':popover-open')) el.hidePopover();
        el.showPopover();
      } else if (el.matches(':popover-open')) {
        el.hidePopover();
      }
    } catch {}
  }, [toasts]);

  return (
    <div
      ref={hostRef}
      {...({ popover: 'manual' } as Record<string, string>)}
      className="cx-toaster-popover pointer-events-none fixed inset-x-0 top-auto bottom-4 sm:bottom-6 z-[999] flex flex-col items-center gap-2 px-4 md:items-end md:pr-6"
      role="status"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} item={t} onDismiss={dismiss} />
      ))}
    </div>
  );
}
