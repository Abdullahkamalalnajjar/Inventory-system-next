"use client";

import { useEffect, type ComponentType, type ReactNode } from "react";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Inbox,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { MovementType } from "@/lib/types";
import { num } from "@/lib/format";

export type Icon = ComponentType<{ className?: string }>;

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] leading-tight font-extrabold tracking-tight text-fg">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-fg-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-2xl bg-surface shadow-[0_1px_2px_rgb(28_25_23/0.04),0_8px_24px_-12px_rgb(28_25_23/0.08)] ring-1 ring-line dark:shadow-none", className)}>
      {children}
    </div>
  );
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md";
  icon?: Icon;
};

export function Button({ children, variant = "primary", size = "md", icon: IconC, className, ...rest }: ButtonProps) {
  const variants = {
    primary:
      "bg-gradient-to-b from-brand-500 to-brand-600 text-white shadow-sm shadow-brand-700/25 ring-1 ring-inset ring-white/15 hover:from-brand-400 hover:to-brand-500",
    secondary: "bg-surface text-fg-soft shadow-sm ring-1 ring-inset ring-line hover:bg-surface-muted hover:text-fg",
    danger: "bg-red-600 text-white shadow-sm hover:bg-red-500",
    ghost: "text-fg-soft hover:bg-surface-muted hover:text-fg",
  };
  const sizes = { sm: "h-8 px-3 text-xs", md: "h-10 px-4 text-sm" };
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all active:scale-[0.98]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500",
        "disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...rest}
    >
      {IconC && <IconC className="size-4 shrink-0" />}
      {children}
    </button>
  );
}

export function IconButton({
  icon: IconC,
  label,
  tone = "default",
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { icon: Icon; label: string; tone?: "default" | "danger" }) {
  return (
    <button
      title={label}
      aria-label={label}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-xl text-fg-subtle transition-colors disabled:pointer-events-none disabled:opacity-40",
        tone === "danger" ? "hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10" : "hover:bg-surface-muted hover:text-fg",
        className,
      )}
      {...rest}
    >
      <IconC className="size-4" />
    </button>
  );
}

const fieldClass =
  "w-full rounded-xl border-0 bg-surface text-sm text-fg ring-1 ring-inset ring-line " +
  "placeholder:text-fg-subtle hover:ring-fg-subtle/60 focus:ring-2 focus:ring-brand-500 focus:outline-none transition-shadow";

export function Input({ icon: IconC, className, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { icon?: Icon }) {
  if (!IconC) return <input {...props} className={cn(fieldClass, "h-10 px-3.5", className)} />;
  return (
    <div className={cn("relative", className)}>
      <IconC className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" />
      <input {...props} className={cn(fieldClass, "h-10 ps-10 pe-3.5")} />
    </div>
  );
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={3} {...props} className={cn(fieldClass, "px-3 py-2", className)} />;
}

export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(fieldClass, "h-10 px-3", className)} />;
}

export function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-xs font-semibold text-fg-soft">{label}</span>
      {children}
    </label>
  );
}

export function Checkbox({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-fg-soft select-none">
      <input type="checkbox" className="size-4 rounded accent-brand-600" {...props} />
      {label}
    </label>
  );
}

export function Modal({
  title,
  open,
  onClose,
  children,
  footer,
  size = "md",
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  size?: "md" | "lg" | "xl";
}) {
  const { t } = useLocale();
  useEscape(open, onClose);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print:hidden">
      <div className="animate-fade-in absolute inset-0 bg-stone-950/50 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "animate-pop-in relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-3xl bg-surface shadow-2xl ring-1 ring-line",
          size === "xl" ? "max-w-4xl" : size === "lg" ? "max-w-2xl" : "max-w-lg",
        )}
      >
        <div className="flex items-center justify-between border-b border-line-soft px-6 py-4">
          <h2 className="text-lg font-bold text-fg">{title}</h2>
          <IconButton icon={X} label={t("close")} onClick={onClose} />
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line-soft bg-surface-muted px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

function useEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
}

export function Drawer({
  title,
  subtitle,
  open,
  onClose,
  children,
  footer,
}: {
  title: string;
  subtitle?: ReactNode;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { t } = useLocale();
  useEscape(open, onClose);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="animate-fade-in absolute inset-0 bg-stone-950/50 backdrop-blur-sm" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        className="animate-slide-in absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-surface shadow-2xl ring-1 ring-black/5 dark:ring-white/10"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line-soft px-6 py-5">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-fg">{title}</h2>
            {subtitle && <div className="mt-0.5 text-sm text-fg-muted">{subtitle}</div>}
          </div>
          <IconButton icon={X} label={t("close")} onClick={onClose} />
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line-soft bg-surface-muted px-6 py-4">{footer}</div>}
      </aside>
    </div>
  );
}

export function Alert({ message, onDismiss }: { message: string | null; onDismiss?: () => void }) {
  const { t } = useLocale();
  if (!message) return null;
  return (
    <div className="animate-fade-in mb-6 flex items-start gap-3 rounded-2xl bg-red-50 dark:bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300 ring-1 ring-red-200 dark:ring-red-500/30">
      <AlertCircle className="mt-0.5 size-4 shrink-0" />
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button onClick={onDismiss} aria-label={t("close")} className="text-red-400 hover:text-red-700 dark:text-red-300">
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}

export function Table({ headers, children }: { headers: string[]; children: ReactNode }) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="border-b border-line">
            <tr>
              {headers.map((h, i) => (
                <th key={i} className="px-5 py-3.5 text-start text-xs font-semibold whitespace-nowrap text-fg-muted">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft [&>tr]:transition-colors [&>tr:hover]:bg-brand-50/50 dark:[&>tr:hover]:bg-white/[0.03]">{children}</tbody>
        </table>
      </div>
    </Card>
  );
}

export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return <td className={cn("px-5 py-3.5 text-fg-soft", className)}>{children}</td>;
}

type BadgeColor = "zinc" | "green" | "red" | "amber" | "indigo";

export function Badge({ children, color = "zinc", icon: IconC }: { children: ReactNode; color?: BadgeColor; icon?: Icon }) {
  const styles: Record<BadgeColor, string> = {
    zinc: "bg-surface-muted text-fg-soft ring-stone-500/20",
    green: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 ring-emerald-600/20",
    red: "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 ring-red-600/20",
    amber: "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 ring-amber-600/20",
    indigo: "bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-300 ring-brand-600/20",
  };
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset", styles[color])}>
      {IconC ? <IconC className="size-3" /> : <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export function MovementTypeBadge({ type }: { type: MovementType }) {
  const { t } = useLocale();
  const map = {
    In: { color: "green" as const, icon: ArrowDownLeft },
    Out: { color: "red" as const, icon: ArrowUpRight },
    Adjustment: { color: "amber" as const, icon: SlidersHorizontal },
  }[type];
  return (
    <Badge color={map.color} icon={map.icon}>
      {t(`type_${type}`)}
    </Badge>
  );
}

export function Loading({ rows = 5 }: { rows?: number }) {
  const { t } = useLocale();
  return (
    <Card className="p-4">
      <span className="sr-only">{t("loading")}</span>
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex animate-pulse items-center gap-4">
            <div className="h-4 w-1/4 rounded bg-line" />
            <div className="h-4 w-1/3 rounded bg-surface-muted" />
            <div className="h-4 flex-1 rounded bg-surface-muted" />
          </div>
        ))}
      </div>
    </Card>
  );
}

export function Empty({ text, icon: IconC = Inbox }: { text?: string; icon?: Icon }) {
  const { t } = useLocale();
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line bg-surface/60 px-6 py-16 text-center">
      <div className="mb-3 flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
        <IconC className="size-6" />
      </div>
      <p className="text-sm text-fg-muted">{text ?? t("empty")}</p>
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  summary,
  onChange,
}: {
  page: number;
  totalPages: number;
  summary: string;
  onChange: (page: number) => void;
}) {
  const { t, locale } = useLocale();
  const last = Math.max(1, totalPages);
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-fg-muted">
      <span>
        {summary} · {t("page")} {num(page, locale)} {t("of")} {num(last, locale)}
      </span>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          <ChevronLeft className="size-4 rtl:rotate-180" />
          {t("previous")}
        </Button>
        <Button variant="secondary" size="sm" disabled={page >= last} onClick={() => onChange(page + 1)}>
          {t("next")}
          <ChevronRight className="size-4 rtl:rotate-180" />
        </Button>
      </div>
    </div>
  );
}
