"use client";

import { useState, type ReactNode } from "react";
import { Boxes, Languages, Menu, Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { Sidebar } from "@/components/Sidebar";
import { Button, IconButton } from "@/components/ui";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t, locale, setLocale } = useLocale();
  const { theme, toggle } = useTheme();

  return (
    <div className="min-h-full w-full">
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-64 lg:block">
        <Sidebar />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="animate-fade-in absolute inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <aside className="animate-fade-in absolute inset-y-0 start-0 w-64 shadow-xl">
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:ps-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface/80 px-4 backdrop-blur sm:px-8">
          <IconButton icon={Menu} label={t("menu")} onClick={() => setMobileOpen(true)} className="lg:hidden" />
          <div className="flex flex-1 items-center gap-2 lg:hidden">
            <div className="flex size-7 items-center justify-center rounded-md bg-indigo-500 text-white">
              <Boxes className="size-4" />
            </div>
            <span className="text-sm font-semibold">{t("appName")}</span>
          </div>
          <div className="hidden flex-1 lg:block" />
          <IconButton icon={theme === "dark" ? Sun : Moon} label={t("theme_toggle")} onClick={toggle} />
          <Button variant="secondary" size="sm" icon={Languages} onClick={() => setLocale(locale === "ar" ? "en" : "ar")}>
            {t("language")}
          </Button>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
