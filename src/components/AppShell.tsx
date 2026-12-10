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
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-72 lg:block">
        <Sidebar />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="animate-fade-in absolute inset-0 bg-stone-950/50" onClick={() => setMobileOpen(false)} />
          <aside className="animate-slide-in-start absolute inset-y-0 start-0 w-72 shadow-2xl">
            <Sidebar onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:ps-72">
        <header className="sticky top-0 z-20 flex h-[72px] items-center gap-2 border-b border-line/70 bg-app/75 px-4 backdrop-blur-xl sm:px-8">
          <IconButton icon={Menu} label={t("menu")} onClick={() => setMobileOpen(true)} className="lg:hidden" />
          <div className="flex flex-1 items-center gap-2 lg:hidden">
            <div className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 text-white">
              <Boxes className="size-4" />
            </div>
            <span className="text-sm font-extrabold">{t("appName")}</span>
          </div>
          <div className="hidden flex-1 lg:block" />
          <IconButton icon={theme === "dark" ? Sun : Moon} label={t("theme_toggle")} onClick={toggle} />
          <Button variant="secondary" size="sm" icon={Languages} onClick={() => setLocale(locale === "ar" ? "en" : "ar")}>
            {t("language")}
          </Button>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  );
}
