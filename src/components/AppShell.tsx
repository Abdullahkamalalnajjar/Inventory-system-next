"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Boxes, Languages, LogOut, Menu, Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { clearSession, useSession } from "@/lib/auth";
import { Sidebar } from "@/components/Sidebar";
import { Button, IconButton } from "@/components/ui";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function HeaderControls() {
  const { t, locale, setLocale } = useLocale();
  const { theme, toggle } = useTheme();
  return (
    <>
      <IconButton icon={theme === "dark" ? Sun : Moon} label={t("theme_toggle")} onClick={toggle} />
      <Button variant="secondary" size="sm" icon={Languages} onClick={() => setLocale(locale === "ar" ? "en" : "ar")}>
        {t("language")}
      </Button>
    </>
  );
}

function FullScreenSpinner() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="size-8 animate-spin rounded-full border-2 border-line border-t-brand-500" />
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useLocale();
  const session = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === "/login";

  useEffect(() => {
    if (!isLogin && session === null) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [isLogin, session, pathname, router]);

  if (isLogin) return <>{children}</>;
  if (!session) return <FullScreenSpinner />;

  const initials = session.user.fullName
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-full w-full">
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-72 lg:block print:hidden">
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

      <div className="lg:ps-72 print:ps-0">
        <header className="sticky top-0 z-20 flex print:hidden h-[72px] items-center gap-2 border-b border-line/70 bg-app/75 px-4 backdrop-blur-xl sm:px-8">
          <IconButton icon={Menu} label={t("menu")} onClick={() => setMobileOpen(true)} className="lg:hidden" />
          <div className="flex flex-1 items-center gap-2 lg:hidden">
            <div className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 text-white">
              <Boxes className="size-4" />
            </div>
            <span className="text-sm font-extrabold">{t("appName")}</span>
          </div>
          <div className="hidden flex-1 lg:block" />
          <HeaderControls />
          <div className="ms-2 flex items-center gap-3 border-s border-line ps-4">
            <div className="flex size-9 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
              {initials || "A"}
            </div>
            <div className="hidden leading-tight sm:block">
              <div className="text-sm font-semibold text-fg">{session.user.fullName}</div>
              <div className="text-xs text-fg-muted">{session.user.email}</div>
            </div>
            <IconButton
              icon={LogOut}
              label={t("logout")}
              tone="danger"
              className="rtl:-scale-x-100"
              onClick={() => {
                clearSession();
                router.replace("/login");
              }}
            />
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-10 print:max-w-none print:p-0">{children}</main>
      </div>
    </div>
  );
}
