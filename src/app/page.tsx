"use client";

import Link from "next/link";
import { AlertTriangle, ArrowLeftRight, ArrowRight, CheckCircle2, Package, Plus, Tags, Truck } from "lucide-react";
import { api } from "@/lib/api";
import { dateTime, money, num } from "@/lib/format";
import { useAsync } from "@/lib/useAsync";
import { DashboardCharts } from "@/components/DashboardCharts";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Alert, Card, cn, Empty, Loading, MovementTypeBadge, Table, Td, type Icon } from "@/components/ui";

const tones = {
  brand: "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400",
  red: "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
  amber: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  sky: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400",
  emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
};

function Stat({ label, value, icon: IconC, tone }: { label: string; value: string; icon: Icon; tone: keyof typeof tones }) {
  return (
    <Card className="group p-5 transition-transform hover:-translate-y-0.5">
      <div className={cn("mb-4 flex size-11 items-center justify-center rounded-2xl", tones[tone])}>
        <IconC className="size-5" />
      </div>
      <p className="truncate text-sm font-medium text-fg-muted">{label}</p>
      <p className="mt-1 text-3xl font-extrabold tracking-tight text-fg tabular-nums">{value}</p>
    </Card>
  );
}

function Hero({ value }: { value: string }) {
  const { t } = useLocale();
  return (
    <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-6 text-white shadow-xl shadow-brand-900/20 sm:p-8">
      <div className="pointer-events-none absolute -end-16 -top-24 size-72 rounded-full bg-brand-300/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 end-40 size-56 rounded-full bg-accent-400/20 blur-3xl" />
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden="true">
        <defs>
          <pattern id="hero-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M28 0H0V28" fill="none" stroke="white" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hero-grid)" />
      </svg>
      <div className="relative flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-sm font-semibold text-brand-100">{t("hero_greeting")} 👋</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{t("dash_title")}</h1>
          <p className="mt-2 max-w-md text-sm text-brand-100/90">{t("hero_text")}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href="/products"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-brand-800 shadow-sm hover:bg-brand-50"
            >
              <Plus className="size-4" />
              {t("hero_addProduct")}
            </Link>
            <Link
              href="/stock-movements"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-semibold ring-1 ring-white/25 hover:bg-white/20"
            >
              <ArrowLeftRight className="size-4" />
              {t("mov_record")}
            </Link>
          </div>
        </div>
        <div className="rounded-2xl bg-white/10 px-5 py-4 ring-1 ring-white/20 backdrop-blur">
          <p className="text-xs font-semibold text-brand-100">{t("hero_value")}</p>
          <p className="mt-1 text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl">{value}</p>
        </div>
      </div>
    </div>
  );
}

function SectionHeader({ title, href, linkLabel }: { title: string; href: string; linkLabel: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-lg font-bold text-fg">{title}</h2>
      <Link href={href} className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-500">
        {linkLabel}
        <ArrowRight className="size-4 rtl:rotate-180" />
      </Link>
    </div>
  );
}

export default function DashboardPage() {
  const { t, locale } = useLocale();
  const { data, error, loading } = useAsync(() => api.dashboard());
  const lowStock = useAsync(() => api.products.list({ lowStockOnly: true, pageSize: 6 }));

  return (
    <>
      <Alert message={error ?? lowStock.error} />
      {loading || !data ? (
        <Loading />
      ) : (
        <>
          <Hero value={money(data.inventoryValue, locale)} />

          <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <Stat label={t("dash_products")} value={num(data.totalProducts, locale)} icon={Package} tone="brand" />
            <Stat
              label={t("dash_lowStock")}
              value={num(data.lowStockProducts, locale)}
              icon={AlertTriangle}
              tone={data.lowStockProducts > 0 ? "red" : "emerald"}
            />
            <Stat label={t("dash_categories")} value={num(data.totalCategories, locale)} icon={Tags} tone="amber" />
            <Stat label={t("dash_suppliers")} value={num(data.totalSuppliers, locale)} icon={Truck} tone="sky" />
          </div>

          <DashboardCharts />

          <div className="grid gap-6 lg:grid-cols-3">
            <section className="min-w-0 lg:col-span-2">
              <SectionHeader title={t("dash_recent")} href="/stock-movements" linkLabel={t("viewAll")} />
              {data.recentMovements.length === 0 ? (
                <Empty text={t("dash_noMovements")} />
              ) : (
                <Table headers={[t("col_product"), t("col_type"), t("col_qty"), t("col_date")]}>
                  {data.recentMovements.map((m) => (
                    <tr key={m.id}>
                      <Td>
                        <div className="font-medium text-fg">{m.productName}</div>
                        <div className="text-xs text-fg-subtle">{m.warehouseName}</div>
                      </Td>
                      <Td>
                        <MovementTypeBadge type={m.type} />
                      </Td>
                      <Td className="font-medium tabular-nums">{num(m.quantity, locale)}</Td>
                      <Td className="text-xs whitespace-nowrap text-fg-muted">{dateTime(m.movementDate, locale)}</Td>
                    </tr>
                  ))}
                </Table>
              )}
            </section>

            <section className="min-w-0">
              <SectionHeader title={t("dash_lowStockList")} href="/products" linkLabel={t("viewAll")} />
              <Card className="divide-y divide-line-soft">
                {lowStock.loading ? (
                  <div className="p-4">
                    <div className="h-4 w-1/2 animate-pulse rounded bg-line" />
                  </div>
                ) : !lowStock.data || lowStock.data.items.length === 0 ? (
                  <div className="flex items-center gap-3 p-5 text-sm text-fg-soft">
                    <CheckCircle2 className="size-5 text-emerald-500" />
                    {t("dash_allGood")}
                  </div>
                ) : (
                  lowStock.data.items.map((p) => {
                    const pct = p.reorderLevel > 0 ? Math.min(100, (p.quantityInStock / p.reorderLevel) * 100) : 0;
                    return (
                      <div key={p.id} className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium text-fg">{p.name}</div>
                            <div className="font-mono text-xs text-fg-subtle">{p.sku}</div>
                          </div>
                          <div className="text-end">
                            <div className="text-sm font-semibold text-red-600 tabular-nums">{num(p.quantityInStock, locale)}</div>
                            <div className="text-xs text-fg-subtle">{t("reorderAt", { n: num(p.reorderLevel, locale) })}</div>
                          </div>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-muted">
                          <div className="h-full rounded-full bg-red-500" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })
                )}
              </Card>
            </section>
          </div>
        </>
      )}
    </>
  );
}
