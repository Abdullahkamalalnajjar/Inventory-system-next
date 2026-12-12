"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, BarChart3, Boxes, LayoutDashboard, Package, ReceiptText, Tags, Truck, Warehouse } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { cn, type Icon } from "@/components/ui";

const groups: { label: keyof Dictionary; links: { href: string; key: keyof Dictionary; icon: Icon }[] }[] = [
  {
    label: "nav_section",
    links: [
      { href: "/", key: "nav_dashboard", icon: LayoutDashboard },
      { href: "/products", key: "nav_products", icon: Package },
      { href: "/invoices", key: "nav_invoices", icon: ReceiptText },
      { href: "/stock-movements", key: "nav_movements", icon: ArrowLeftRight },
      { href: "/reports", key: "nav_reports", icon: BarChart3 },
    ],
  },
  {
    label: "nav_setup",
    links: [
      { href: "/categories", key: "nav_categories", icon: Tags },
      { href: "/suppliers", key: "nav_suppliers", icon: Truck },
      { href: "/warehouses", key: "nav_warehouses", icon: Warehouse },
    ],
  },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { t } = useLocale();
  return (
    <div className="flex h-full flex-col border-e border-line bg-surface">
      <div className="flex h-[72px] items-center gap-3 px-6">
        <div className="flex size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-700 text-white shadow-lg shadow-brand-600/30">
          <Boxes className="size-5" />
        </div>
        <div className="leading-tight">
          <div className="text-[15px] font-extrabold tracking-tight text-fg">{t("appName")}</div>
          <div className="text-xs text-fg-muted">{t("appTagline")}</div>
        </div>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-4">
        {groups.map((g) => (
          <div key={g.label}>
            <div className="mb-2 px-3 text-[11px] font-bold tracking-wider text-fg-subtle uppercase">{t(g.label)}</div>
            <ul className="space-y-1">
              {g.links.map(({ href, key, icon: IconC }) => {
                const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                        active
                          ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300"
                          : "text-fg-muted hover:bg-surface-muted hover:text-fg",
                      )}
                    >
                      {active && <span className="absolute inset-y-2 -start-4 w-1 rounded-e-full bg-brand-500" />}
                      <IconC className={cn("size-[18px]", active ? "text-brand-600 dark:text-brand-400" : "text-fg-subtle group-hover:text-fg-muted")} />
                      {t(key)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="m-4 rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 p-4 text-white">
        <div className="text-sm font-bold">{t("sidebar_cardTitle")}</div>
        <p className="mt-1 text-xs text-brand-100/90">{t("sidebar_cardText")}</p>
        <Link
          href="/stock-movements"
          onClick={onNavigate}
          className="mt-3 inline-flex rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/20 hover:bg-white/25"
        >
          {t("mov_record")}
        </Link>
      </div>
    </div>
  );
}
