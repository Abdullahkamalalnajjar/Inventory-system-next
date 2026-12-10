"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, X, XCircle } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Button, cn, Modal } from "@/components/ui";

type Tone = "success" | "error";
interface Toast {
  id: number;
  message: string;
  tone: Tone;
}
interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
}

interface FeedbackContextValue {
  toast: (message: string, tone?: Tone) => void;
  confirm: (opts: ConfirmOptions) => Promise<boolean>;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const { t } = useLocale();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [pending, setPending] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => setToasts((ts) => ts.filter((x) => x.id !== id)), []);

  const toast = useCallback(
    (message: string, tone: Tone = "success") => {
      const id = ++nextId.current;
      setToasts((ts) => [...ts, { id, message, tone }]);
      setTimeout(() => dismiss(id), 3500);
    },
    [dismiss],
  );

  const confirm = useCallback((opts: ConfirmOptions) => {
    setPending(opts);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const settle = (ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setPending(null);
  };

  return (
    <FeedbackContext.Provider value={{ toast, confirm }}>
      {children}

      <Modal
        title={pending?.title ?? ""}
        open={pending !== null}
        onClose={() => settle(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => settle(false)}>
              {t("cancel")}
            </Button>
            <Button variant="danger" onClick={() => settle(true)} autoFocus>
              {pending?.confirmLabel ?? t("delete")}
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-500/10">
            <AlertTriangle className="size-5" />
          </div>
          <p className="pt-2 text-sm text-fg-soft">{pending?.message}</p>
        </div>
      </Modal>

      <div className="pointer-events-none fixed end-4 bottom-4 z-[60] flex w-full max-w-sm flex-col gap-2" aria-live="polite">
        {toasts.map((x) => (
          <div
            key={x.id}
            className="animate-toast-in pointer-events-auto flex items-center gap-3 rounded-xl bg-surface px-4 py-3 text-sm text-fg shadow-lg ring-1 ring-black/5 dark:ring-white/10"
          >
            {x.tone === "success" ? (
              <CheckCircle2 className="size-5 shrink-0 text-emerald-500" />
            ) : (
              <XCircle className="size-5 shrink-0 text-red-500" />
            )}
            <span className="flex-1">{x.message}</span>
            <button onClick={() => dismiss(x.id)} aria-label={t("close")} className={cn("text-fg-subtle hover:text-fg")}>
              <X className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) throw new Error("useFeedback must be used inside FeedbackProvider");
  return ctx;
}
