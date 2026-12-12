"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Boxes, CheckCircle2, Eye, EyeOff, FlaskConical, Lock, Mail } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { setSession, useSession } from "@/lib/auth";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { HeaderControls } from "@/components/AppShell";
import { Button, Field, Input } from "@/components/ui";

// Shared test account shown on the login page. Leave these unset to hide the button.
const DEMO_EMAIL = process.env.NEXT_PUBLIC_DEMO_EMAIL;
const DEMO_PASSWORD = process.env.NEXT_PUBLIC_DEMO_PASSWORD;

/** Only allow same-site relative paths, so ?next= cannot redirect to another site. */
function safeNext(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") && next !== "/login" ? next : "/";
}

export default function LoginPage() {
  const { t } = useLocale();
  const router = useRouter();
  const session = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (session) router.replace(safeNext());
  }, [session, router]);

  const signIn = async (loginEmail: string, loginPassword: string) => {
    setError(null);
    setSubmitting(true);
    try {
      setSession(await api.auth.login(loginEmail, loginPassword));
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      setError(status === 401 ? t("login_invalid") : status === 429 ? t("login_tooMany") : (err as Error).message);
      setSubmitting(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    void signIn(email, password);
  };

  const useTestAccount = () => {
    if (!DEMO_EMAIL || !DEMO_PASSWORD) return;
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    void signIn(DEMO_EMAIL, DEMO_PASSWORD);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -end-24 -top-24 size-96 rounded-full bg-brand-300/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -start-16 size-80 rounded-full bg-accent-400/20 blur-3xl" />
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden="true">
          <defs>
            <pattern id="login-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M32 0H0V32" fill="none" stroke="white" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#login-grid)" />
        </svg>

        <div className="relative flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
            <Boxes className="size-6" />
          </div>
          <div className="leading-tight">
            <div className="text-lg font-extrabold">{t("appName")}</div>
            <div className="text-xs text-brand-100">{t("appTagline")}</div>
          </div>
        </div>

        <div className="relative max-w-md">
          <h2 className="text-4xl leading-tight font-extrabold tracking-tight">{t("login_panelTitle")}</h2>
          <p className="mt-4 text-brand-100/90">{t("login_panelText")}</p>
          <ul className="mt-8 space-y-3">
            {(["login_f1", "login_f2", "login_f3"] as const).map((k) => (
              <li key={k} className="flex items-center gap-3 text-sm">
                <CheckCircle2 className="size-5 shrink-0 text-accent-400" />
                {t(k)}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative text-xs text-brand-100/70">v1.0</div>
      </section>

      <section className="flex flex-col">
        <div className="flex items-center justify-between gap-2 p-4 sm:p-6">
          <div className="flex items-center gap-2 lg:invisible">
            <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 text-white">
              <Boxes className="size-5" />
            </div>
            <span className="font-extrabold">{t("appName")}</span>
          </div>
          <div className="flex items-center gap-2">
            <HeaderControls />
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 pb-16 sm:px-6">
          <div className="w-full max-w-sm">
            <div className="mb-8">
              <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
                <Lock className="size-6" />
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-fg">{t("login_title")}</h1>
              <p className="mt-2 text-sm text-fg-muted">{t("login_sub")}</p>
            </div>

            {error && (
              <div role="alert" className="animate-fade-in mb-5 flex items-start gap-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={submit} className="space-y-4">
              <Field label={t("login_email")}>
                {/* Email and password are left-to-right text, so the whole field stays LTR in Arabic too. */}
                <div dir="ltr">
                  <Input
                    icon={Mail}
                    type="email"
                    autoComplete="username"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </Field>
              <Field label={t("login_password")}>
                <div className="relative" dir="ltr">
                  <Input
                    className="[&_input]:pe-10"
                    icon={Lock}
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? t("login_hide") : t("login_show")}
                    title={showPassword ? t("login_hide") : t("login_show")}
                    className="absolute end-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-fg-subtle hover:bg-surface-muted hover:text-fg"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </Field>
              <Button type="submit" className="mt-2 w-full" disabled={submitting}>
                {submitting ? t("login_signingIn") : t("login_submit")}
              </Button>
            </form>

            {DEMO_EMAIL && DEMO_PASSWORD && (
              <>
                <div className="my-6 flex items-center gap-3 text-xs text-fg-subtle">
                  <span className="h-px flex-1 bg-line" />
                  {t("login_or")}
                  <span className="h-px flex-1 bg-line" />
                </div>
                <Button type="button" variant="secondary" icon={FlaskConical} className="w-full" disabled={submitting} onClick={useTestAccount}>
                  {t("login_demo")}
                </Button>
                <p className="mt-3 text-center text-xs text-fg-muted">
                  <span dir="ltr" className="font-mono">{DEMO_EMAIL}</span> · {t("login_demoHint")}
                </p>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
