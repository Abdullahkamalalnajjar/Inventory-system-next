"use client";

import { useState } from "react";
import { BarChart3, Boxes, Printer } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "@/lib/api";
import { money, num } from "@/lib/format";
import { useAsync } from "@/lib/useAsync";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useTheme } from "@/lib/theme";
import type { Report } from "@/lib/types";
import { SERIES, TooltipBox } from "@/components/DashboardCharts";
import {
  monthName,
  PeriodFilter,
  recentYears,
} from "@/components/PeriodFilter";
import {
  Alert,
  Badge,
  Button,
  Card,
  cn,
  Empty,
  Loading,
  PageHeader,
  Select,
  Table,
  Td,
} from "@/components/ui";

export default function ReportsPage() {
  const { t, locale } = useLocale();
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState<number | undefined>(
    new Date().getMonth() + 1,
  );
  const [warehouseId, setWarehouseId] = useState<number | undefined>();

  const report = useAsync(
    () => api.reports.get({ year, month, warehouseId }),
    [year, month, warehouseId],
  );
  const warehouses = useAsync(() => api.warehouses.list());
  const r = report.data;

  const periodLabel = month
    ? `${monthName(month, locale)} ${year}`
    : `${t("rep_fullYear")} ${year}`;
  const warehouseLabel = warehouseId
    ? warehouses.data?.find((w) => w.id === warehouseId)?.name
    : t("filter_allWarehouses");

  return (
    <>
      <div className="print:hidden">
        <PageHeader
          title={t("rep_title")}
          subtitle={t("rep_sub")}
          action={
            <Button
              icon={Printer}
              variant="secondary"
              onClick={() => window.print()}
              disabled={!r}
            >
              {t("rep_print")}
            </Button>
          }
        />
        <Alert
          message={report.error ?? warehouses.error}
          onDismiss={() => report.setError(null)}
        />
        <Card className="mb-6 flex flex-wrap items-center gap-3 p-3">
          <PeriodFilter
            year={year}
            month={month}
            years={recentYears(r?.years ?? [])}
            onChange={(y, m) => {
              setYear(y ?? new Date().getFullYear());
              setMonth(m);
            }}
          />
          <Select
            aria-label={t("col_warehouse")}
            value={warehouseId ?? ""}
            onChange={(e) =>
              setWarehouseId(
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
            className="w-full sm:w-52"
          >
            <option value="">{t("filter_allWarehouses")}</option>
            {(warehouses.data ?? []).map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </Select>
        </Card>
      </div>

      {/* Header that only appears on paper. */}
      <div className="mb-6 hidden items-center justify-between border-b border-line pb-4 print:flex">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-brand-600 text-white">
            <Boxes className="size-5" />
          </div>
          <div>
            <div className="text-lg font-extrabold text-fg">
              {t("appName")} · {t("rep_title")}
            </div>
            <div className="text-sm text-fg-muted">
              {periodLabel} · {warehouseLabel}
            </div>
          </div>
        </div>
        <div className="text-xs text-fg-muted">
          {t("rep_generated", {
            d: new Date().toLocaleString(locale === "ar" ? "ar-EG" : "en-US"),
          })}
        </div>
      </div>

      {report.loading && !r ? (
        <Loading rows={8} />
      ) : !r ? (
        <Empty icon={BarChart3} text={t("rep_none")} />
      ) : (
        <div
          className={cn(
            "space-y-6",
            report.loading && "opacity-60 transition-opacity",
          )}
        >
          <Kpis r={r} />
          <PeriodChart r={r} />
          <div className="grid gap-6 xl:grid-cols-2">
            <Section title={t("rep_byPeriod")}>
              <Breakdown r={r} />
            </Section>
            <Section title={t("rep_topProducts")}>
              {r.topProducts.length === 0 ? (
                <Empty text={t("rep_none")} />
              ) : (
                <Table
                  headers={[
                    t("col_product"),
                    t("rep_qtySold"),
                    t("rep_revenue"),
                    t("rep_profit"),
                  ]}
                >
                  {r.topProducts.map((p) => (
                    <tr key={p.productId}>
                      <Td>
                        <div className="font-medium text-fg">{p.name}</div>
                        <div className="font-mono text-xs text-fg-subtle">
                          {p.sku}
                        </div>
                      </Td>
                      <Td className="tabular-nums">
                        {num(p.quantitySold, locale)}
                      </Td>
                      <Td className="tabular-nums">
                        {money(p.revenue, locale)}
                      </Td>
                      <Td className="tabular-nums">
                        {money(p.profit, locale)}
                      </Td>
                    </tr>
                  ))}
                </Table>
              )}
            </Section>
          </div>
          <Section title={t("rep_byWarehouse")}>
            <Table
              headers={[
                t("col_warehouse"),
                t("rep_invoices"),
                t("rep_sales"),
                t("rep_purchases"),
                t("rep_stockValue"),
              ]}
            >
              {r.warehouses.map((w) => (
                <tr key={w.warehouseId}>
                  <Td className="font-medium text-fg">{w.name}</Td>
                  <Td className="tabular-nums">{num(w.salesCount, locale)}</Td>
                  <Td className="tabular-nums">{money(w.sales, locale)}</Td>
                  <Td className="tabular-nums">{money(w.purchases, locale)}</Td>
                  <Td className="tabular-nums">
                    {money(w.stockValue, locale)}
                  </Td>
                </tr>
              ))}
            </Table>
          </Section>
          <div className="grid gap-6 xl:grid-cols-2">
            <Section title={t("rep_byCategory")}>
              {r.categories.length === 0 ? (
                <Empty text={t("rep_none")} />
              ) : (
                <Table
                  headers={[
                    t("col_category"),
                    t("rep_qtySold"),
                    t("rep_revenue"),
                  ]}
                >
                  {r.categories.map((c) => (
                    <tr key={c.name}>
                      <Td className="font-medium text-fg">{c.name}</Td>
                      <Td className="tabular-nums">
                        {num(c.quantitySold, locale)}
                      </Td>
                      <Td className="tabular-nums">
                        {money(c.revenue, locale)}
                      </Td>
                    </tr>
                  ))}
                </Table>
              )}
            </Section>
            <Section title={t("rep_bySupplier")}>
              {r.suppliers.length === 0 ? (
                <Empty text={t("rep_none")} />
              ) : (
                <Table
                  headers={[
                    t("col_supplier"),
                    t("rep_invoices"),
                    t("col_total"),
                  ]}
                >
                  {r.suppliers.map((s) => (
                    <tr key={s.supplierId ?? 0}>
                      <Td className="font-medium text-fg">
                        {s.name || t("inv_supplierNone")}
                      </Td>
                      <Td className="tabular-nums">{num(s.count, locale)}</Td>
                      <Td className="tabular-nums">{money(s.total, locale)}</Td>
                    </tr>
                  ))}
                </Table>
              )}
            </Section>
          </div>
          <Section title={t("rep_stock")} note={t("rep_stockSub")}>
            <Table
              headers={[
                t("col_product"),
                t("col_category"),
                t("col_stock"),
                t("rep_costValue"),
                t("rep_saleValue"),
              ]}
            >
              {r.stock.map((s) => (
                <tr key={s.productId} className="break-inside-avoid">
                  <Td>
                    <div className="font-medium text-fg">{s.name}</div>
                    <div className="font-mono text-xs text-fg-subtle">
                      {s.sku}
                    </div>
                  </Td>
                  <Td>{s.category}</Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "font-semibold tabular-nums",
                          s.quantity <= s.reorderLevel
                            ? "text-red-600"
                            : "text-fg",
                        )}
                      >
                        {num(s.quantity, locale)}
                      </span>
                      {s.quantity <= s.reorderLevel && (
                        <Badge color="red">{t("prod_low")}</Badge>
                      )}
                    </div>
                  </Td>
                  <Td className="tabular-nums">{money(s.costValue, locale)}</Td>
                  <Td className="tabular-nums">{money(s.saleValue, locale)}</Td>
                </tr>
              ))}
            </Table>
          </Section>
        </div>
      )}
    </>
  );
}

function Section({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0 break-inside-avoid">
      <div className="mb-3">
        <h2 className="text-base font-bold text-fg">{title}</h2>
        {note && <p className="text-xs text-fg-muted">{note}</p>}
      </div>
      {children}
    </section>
  );
}

function Kpis({ r }: { r: Report }) {
  const { t, locale } = useLocale();
  const x = r.totals;
  const big = [
    {
      label: t("rep_sales"),
      value: money(x.salesTotal, locale),
      note: t("rep_salesNote", { n: num(x.salesCount, locale) }),
    },
    {
      label: t("rep_profit"),
      value: money(x.grossProfit, locale),
      note: t("rep_profitNote"),
    },
    {
      label: t("rep_purchases"),
      value: money(x.purchasesTotal, locale),
      note: t("rep_purchasesNote", { n: num(x.purchaseCount, locale) }),
    },
    {
      label: t("rep_stockValue"),
      value: money(x.stockValue, locale),
      note: t("rep_stockNote", { n: num(x.lowStockCount, locale) }),
    },
  ];
  const small = [
    { label: t("rep_unitsIn"), value: num(x.unitsIn, locale) },
    { label: t("rep_unitsOut"), value: num(x.unitsOut, locale) },
    { label: t("rep_tax"), value: money(x.taxCollected, locale) },
    { label: t("rep_cancelled"), value: num(x.cancelledCount, locale) },
  ];
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 print:grid-cols-4">
        {big.map((k) => (
          <Card key={k.label} className="p-5">
            <div className="text-sm font-medium text-fg-muted">{k.label}</div>
            <div
              className={cn(
                "mt-1 text-2xl font-extrabold tracking-tight tabular-nums",
                k.label === t("rep_profit") && x.grossProfit < 0
                  ? "text-red-600"
                  : "text-fg",
              )}
            >
              {k.value}
            </div>
            <div className="mt-1 text-xs text-fg-subtle">{k.note}</div>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4 print:grid-cols-4">
        {small.map((k) => (
          <Card
            key={k.label}
            className="flex items-center justify-between px-5 py-3"
          >
            <span className="text-sm text-fg-muted">{k.label}</span>
            <span className="font-bold text-fg tabular-nums">{k.value}</span>
          </Card>
        ))}
      </div>
    </div>
  );
}

function periodName(
  r: Report,
  period: number,
  locale: "en" | "ar",
  style: "long" | "short" = "short",
) {
  return r.month ? num(period, locale) : monthName(period, locale, style);
}

function PeriodChart({ r }: { r: Report }) {
  const { t, locale, dir } = useLocale();
  const { theme } = useTheme();
  const c = SERIES[theme];
  const data = r.periods.map((p) => ({
    ...p,
    label: periodName(r, p.period, locale),
  }));
  const empty = data.every((d) => d.sales === 0 && d.purchases === 0);
  const legend = (
    <div className="flex items-center gap-4 text-xs text-fg-soft">
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2.5 rounded-sm" style={{ background: c.out }} />
        {t("rep_sales")}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2.5 rounded-sm" style={{ background: c.in }} />
        {t("rep_purchases")}
      </span>
    </div>
  );
  return (
    <Card className="break-inside-avoid p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-fg">
            {r.month ? t("rep_chartMonth") : t("rep_chartYear")}
          </h3>
          <p className="mt-0.5 text-xs text-fg-muted">{t("rep_chartNote")}</p>
        </div>
        {legend}
      </div>
      <div className="h-72" dir="ltr">
        {empty ? (
          <div className="flex h-full items-center justify-center text-sm text-fg-muted">
            {t("rep_none")}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              barGap={2}
              barCategoryGap={r.month ? "20%" : "28%"}
              margin={{ top: 4, right: 4, left: 4, bottom: 0 }}
            >
              <CartesianGrid vertical={false} stroke={c.grid} />
              <XAxis
                dataKey="label"
                tick={{ fill: c.tick, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                reversed={dir === "rtl"}
                interval={r.month ? "preserveStartEnd" : 0}
                minTickGap={8}
              />
              <YAxis
                tick={{ fill: c.tick, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={64}
                orientation={dir === "rtl" ? "right" : "left"}
                tickFormatter={(v: number) =>
                  new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US", {
                    notation: "compact",
                  }).format(v)
                }
              />
              <Tooltip
                cursor={{ fill: c.grid, opacity: 0.5 }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0].payload as (typeof data)[number];
                  return (
                    <TooltipBox
                      title={
                        r.month
                          ? `${num(d.period, locale)} ${monthName(r.month, locale)} ${r.year}`
                          : `${monthName(d.period, locale)} ${r.year}`
                      }
                      rows={[
                        {
                          label: t("rep_sales"),
                          value: money(d.sales, locale),
                          color: c.out,
                        },
                        {
                          label: t("rep_purchases"),
                          value: money(d.purchases, locale),
                          color: c.in,
                        },
                        {
                          label: t("rep_profit"),
                          value: money(d.profit, locale),
                        },
                      ]}
                    />
                  );
                }}
              />
              <Bar
                dataKey="sales"
                fill={c.out}
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
                isAnimationActive={false}
              />
              <Bar
                dataKey="purchases"
                fill={c.in}
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}

function Breakdown({ r }: { r: Report }) {
  const { t, locale } = useLocale();
  // A month report lists only the days that had activity.
  const rows = r.month
    ? r.periods.filter((p) => p.sales || p.purchases)
    : r.periods;
  if (rows.length === 0) return <Empty text={t("rep_none")} />;
  return (
    <Table
      headers={[
        r.month ? t("rep_day") : t("filter_month"),
        t("rep_sales"),
        t("rep_purchases"),
        t("rep_profit"),
      ]}
    >
      {rows.map((p) => (
        <tr key={p.period}>
          <Td className="font-medium text-fg">
            {periodName(r, p.period, locale, "long")}
          </Td>
          <Td className="tabular-nums">{money(p.sales, locale)}</Td>
          <Td className="tabular-nums">{money(p.purchases, locale)}</Td>
          <Td className={cn("tabular-nums", p.profit < 0 && "text-red-600")}>
            {money(p.profit, locale)}
          </Td>
        </tr>
      ))}
    </Table>
  );
}
