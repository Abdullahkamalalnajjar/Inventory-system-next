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
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-xl bg-white shadow-sm ring-1 ring-slate-900/5", className)}>{children}</div>;
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md";
  icon?: Icon;
};

export function Button({ children, variant = "primary", size = "md", icon: IconC, className, ...rest }: ButtonProps) {
  const variants = {
    primary: "bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-500",
    secondary: "bg-white text-slate-700 shadow-sm ring-1 ring-inset ring-slate-200 hover:bg-slate-50",
    danger: "bg-red-600 text-white shadow-sm hover:bg-red-500",
    ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
  };
  const sizes = { sm: "h-8 px-3 text-xs", md: "h-9 px-4 text-sm" };
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors",
        "focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:outline-none",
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
        "inline-flex size-8 items-center justify-center rounded-lg text-slate-400 transition-colors",
        tone === "danger" ? "hover:bg-red-50 hover:text-red-600" : "hover:bg-slate-100 hover:text-slate-900",
        className,
      )}
      {...rest}
    >
      <IconC className="size-4" />
    </button>
  );
}

const fieldClass =
  "w-full rounded-lg border-0 bg-white text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-200 " +
  "placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-shadow";

export function Input({ icon: IconC, className, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { icon?: Icon }) {
  if (!IconC) return <input {...props} className={cn(fieldClass, "h-9 px-3", className)} />;
  return (
    <div className={cn("relative", className)}>
      <IconC className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
      <input {...props} className={cn(fieldClass, "h-9 ps-9 pe-3")} />
    </div>
  );
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={3} {...props} className={cn(fieldClass, "px-3 py-2", className)} />;
}

export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(fieldClass, "h-9 px-3", className)} />;
}

export function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-xs font-medium text-slate-600">{label}</span>
      {children}
    </label>
  );
}

export function Checkbox({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700 select-none">
      <input type="checkbox" className="size-4 rounded accent-indigo-600" {...props} />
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
  size?: "md" | "lg";
}) {
  const { t } = useLocale();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="animate-fade-in absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "animate-pop-in relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/5",
          size === "lg" ? "max-w-2xl" : "max-w-lg",
        )}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <IconButton icon={X} label={t("close")} onClick={onClose} />
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function Alert({ message, onDismiss }: { message: string | null; onDismiss?: () => void }) {
  const { t } = useLocale();
  if (!message) return null;
  return (
    <div className="animate-fade-in mb-6 flex items-start gap-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
      <AlertCircle className="mt-0.5 size-4 shrink-0" />
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button onClick={onDismiss} aria-label={t("close")} className="text-red-400 hover:text-red-700">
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
          <thead className="border-b border-slate-200 bg-slate-50/80">
            <tr>
              {headers.map((h, i) => (
                <th key={i} className="px-4 py-3 text-start text-xs font-semibold tracking-wide whitespace-nowrap text-slate-500 uppercase">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 [&>tr]:transition-colors [&>tr:hover]:bg-slate-50/70">{children}</tbody>
        </table>
      </div>
    </Card>
  );
}

export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return <td className={cn("px-4 py-3 text-slate-700", className)}>{children}</td>;
}

type BadgeColor = "zinc" | "green" | "red" | "amber" | "indigo";

export function Badge({ children, color = "zinc", icon: IconC }: { children: ReactNode; color?: BadgeColor; icon?: Icon }) {
  const styles: Record<BadgeColor, string> = {
    zinc: "bg-slate-100 text-slate-600 ring-slate-500/20",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    red: "bg-red-50 text-red-700 ring-red-600/20",
    amber: "bg-amber-50 text-amber-700 ring-amber-600/20",
    indigo: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  };
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset", styles[color])}>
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
            <div className="h-4 w-1/4 rounded bg-slate-200" />
            <div className="h-4 w-1/3 rounded bg-slate-100" />
            <div className="h-4 flex-1 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </Card>
  );
}

export function Empty({ text, icon: IconC = Inbox }: { text?: string; icon?: Icon }) {
  const { t } = useLocale();
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-white/50 px-6 py-16 text-center">
      <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <IconC className="size-6" />
      </div>
      <p className="text-sm text-slate-500">{text ?? t("empty")}</p>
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
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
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
