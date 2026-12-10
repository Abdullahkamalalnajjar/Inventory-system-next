"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, DollarSign, Package, Tags, Truck } from "lucide-react";
import { api } from "@/lib/api";
import { dateTime, money, num } from "@/lib/format";
import { useAsync } from "@/lib/useAsync";
import { DashboardCharts } from "@/components/DashboardCharts";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Alert, Card, cn, Empty, Loading, MovementTypeBadge, PageHeader, Table, Td, type Icon } from "@/components/ui";

const tones = {
  indigo: "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600",
  red: "bg-red-50 dark:bg-red-500/10 text-red-600",
  sky: "bg-sky-50 dark:bg-sky-500/10 text-sky-600",
  violet: "bg-violet-50 dark:bg-violet-500/10 text-violet-600",
  emerald: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600",
};

function Stat({ label, value, icon: IconC, tone }: { label: string; value: string; icon: Icon; tone: keyof typeof tones }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-fg-muted">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-fg tabular-nums">{value}</p>
        </div>
        <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", tones[tone])}>
          <IconC className="size-5" />
        </div>
      </div>
    </Card>
  );
}

function SectionHeader({ title, href, linkLabel }: { title: string; href: string; linkLabel: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-base font-semibold text-fg">{title}</h2>
      <Link href={href} className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-500">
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
      <PageHeader title={t("dash_title")} subtitle={t("dash_sub")} />
      <Alert message={error ?? lowStock.error} />
      {loading || !data ? (
        <Loading />
      ) : (
        <>
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <Stat label={t("dash_products")} value={num(data.totalProducts, locale)} icon={Package} tone="indigo" />
            <Stat
              label={t("dash_lowStock")}
              value={num(data.lowStockProducts, locale)}
              icon={AlertTriangle}
              tone={data.lowStockProducts > 0 ? "red" : "emerald"}
            />
            <Stat label={t("dash_categories")} value={num(data.totalCategories, locale)} icon={Tags} tone="violet" />
            <Stat label={t("dash_suppliers")} value={num(data.totalSuppliers, locale)} icon={Truck} tone="sky" />
            <Stat label={t("dash_value")} value={money(data.inventoryValue, locale)} icon={DollarSign} tone="emerald" />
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
