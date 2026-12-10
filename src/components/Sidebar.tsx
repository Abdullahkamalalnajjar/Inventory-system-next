"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, Boxes, LayoutDashboard, Package, Tags, Truck, Warehouse } from "lucide-react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { cn, type Icon } from "@/components/ui";

const links: { href: string; key: keyof Dictionary; icon: Icon }[] = [
  { href: "/", key: "nav_dashboard", icon: LayoutDashboard },
  { href: "/products", key: "nav_products", icon: Package },
  { href: "/stock-movements", key: "nav_movements", icon: ArrowLeftRight },
  { href: "/categories", key: "nav_categories", icon: Tags },
  { href: "/suppliers", key: "nav_suppliers", icon: Truck },
  { href: "/warehouses", key: "nav_warehouses", icon: Warehouse },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { t } = useLocale();
  return (
    <div className="flex h-full flex-col bg-slate-900 text-slate-300 dark:border-e dark:border-white/5 dark:bg-slate-950">
      <div className="flex h-16 items-center gap-3 px-5">
        <div className="flex size-9 items-center justify-center rounded-lg bg-indigo-500 text-white shadow-lg shadow-indigo-500/30">
          <Boxes className="size-5" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold text-white">{t("appName")}</div>
          <div className="text-xs text-slate-400">{t("appTagline")}</div>
        </div>
      </div>
      <nav className="flex-1 px-3 py-6">
        <div className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">{t("nav_section")}</div>
        <ul className="space-y-1">
          {links.map(({ href, key, icon: IconC }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  className={cn(
                    "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active ? "bg-white/10 text-white" : "hover:bg-white/5 hover:text-white",
                  )}
                >
                  <IconC className={cn("size-[18px]", active ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-300")} />
                  {t(key)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-white/10 px-5 py-4 text-xs text-slate-500">v1.0</div>
    </div>
  );
}
