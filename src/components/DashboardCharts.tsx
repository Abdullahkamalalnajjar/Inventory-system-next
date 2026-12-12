"use client";

import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api";
import { money, num } from "@/lib/format";
import { useAsync } from "@/lib/useAsync";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useTheme } from "@/lib/theme";
import { Card } from "@/components/ui";

// Categorical slots 1 and 2, validated for CVD separation on both surfaces.
export const SERIES = {
  light: { in: "#257de0", out: "#f47230", value: "#14a392", grid: "#efeeeb", tick: "#78716c" },
  dark: { in: "#338ced", out: "#e76624", value: "#2bbfab", grid: "#2f2a27", tick: "#a8a29e" },
};

const DAYS = 14;

function dayKey(d: Date) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function ChartCard({
  title,
  note,
  legend,
  svg = true,
  children,
}: {
  title: string;
  note?: string;
  legend?: React.ReactNode;
  svg?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Card className="p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-fg">{title}</h3>
          {note && <p className="mt-0.5 text-xs text-fg-muted">{note}</p>}
        </div>
        {legend}
      </div>
      {/* SVG text anchors flip under dir="rtl"; mirroring is handled explicitly via reversed/orientation. */}
      <div className="h-60" dir={svg ? "ltr" : undefined}>
        {children}
      </div>
    </Card>
  );
}

export function TooltipBox({ title, rows }: { title: string; rows: { label: string; value: string; color?: string }[] }) {
  return (
    <div className="rounded-lg bg-surface px-3 py-2 text-xs shadow-lg ring-1 ring-black/5 dark:ring-white/10">
      <div className="mb-1 font-medium text-fg">{title}</div>
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-2 text-fg-soft">
          {r.color && <span className="size-2 rounded-sm" style={{ background: r.color }} />}
          <span className="flex-1">{r.label}</span>
          <span className="font-semibold text-fg tabular-nums">{r.value}</span>
        </div>
      ))}
    </div>
  );
}

export function DashboardCharts() {
  const { t, locale, dir } = useLocale();
  const { theme } = useTheme();
  const c = SERIES[theme];
  const rtl = dir === "rtl";
  const intl = locale === "ar" ? "ar-EG" : "en-US";

  const source = useAsync(async () => {
    const [movements, products] = await Promise.all([
      api.stockMovements.list({ pageSize: 200 }),
      api.products.list({ pageSize: 200 }),
    ]);
    return { movements: movements.items, products: products.items };
  });

  const daily = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Array.from({ length: DAYS }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (DAYS - 1 - i));
      return { key: dayKey(d), date: d, in: 0, out: 0 };
    });
    const index = new Map(days.map((d) => [d.key, d]));
    for (const m of source.data?.movements ?? []) {
      const bucket = index.get(dayKey(new Date(m.movementDate)));
      if (!bucket) continue;
      if (m.type === "In") bucket.in += m.quantity;
      else if (m.type === "Out") bucket.out -= m.quantity;
    }
    return days.map((d) => ({ ...d, label: d.date.toLocaleDateString(intl, { month: "short", day: "numeric" }) }));
  }, [source.data, intl]);

  const byCategory = useMemo(() => {
    const totals = new Map<string, number>();
    for (const p of source.data?.products ?? []) {
      totals.set(p.categoryName, (totals.get(p.categoryName) ?? 0) + p.costPrice * p.quantityInStock);
    }
    const sorted = [...totals.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
    if (sorted.length <= 6) return sorted;
    const other = sorted.slice(5).reduce((s, x) => s + x.value, 0);
    return [...sorted.slice(0, 5), { name: t("chart_other"), value: other }];
  }, [source.data, t]);

  const hasMovement = daily.some((d) => d.in !== 0 || d.out !== 0);
  const axisTick = { fill: c.tick, fontSize: 11 };

  const legend = (
    <div className="flex items-center gap-4 text-xs text-fg-soft">
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2.5 rounded-sm" style={{ background: c.in }} />
        {t("type_In")}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2.5 rounded-sm" style={{ background: c.out }} />
        {t("type_Out")}
      </span>
    </div>
  );

  if (source.loading) {
    return (
      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        {[0, 1].map((i) => (
          <Card key={i} className="h-[332px] animate-pulse p-5">
            <div className="h-4 w-1/3 rounded bg-line" />
          </Card>
        ))}
      </div>
    );
  }
  if (source.error) return null;

  return (
    <div className="mb-8 grid gap-6 lg:grid-cols-2">
      <ChartCard title={t("chart_movements")} note={t("chart_adjNote")} legend={legend}>
        {hasMovement ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={daily} stackOffset="sign" barCategoryGap="25%" margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={c.grid} />
              <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={false} reversed={rtl} interval="preserveStartEnd" minTickGap={16} />
              <YAxis
                tick={axisTick}
                tickLine={false}
                axisLine={false}
                width={40}
                orientation={rtl ? "right" : "left"}
                tickFormatter={(v: number) => num(Math.abs(v), locale)}
                allowDecimals={false}
              />
              <ReferenceLine y={0} stroke={c.tick} strokeOpacity={0.5} />
              <Tooltip
                cursor={{ fill: c.grid, opacity: 0.5 }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0].payload as (typeof daily)[number];
                  return (
                    <TooltipBox
                      title={d.date.toLocaleDateString(intl, { weekday: "short", month: "short", day: "numeric" })}
                      rows={[
                        { label: t("type_In"), value: num(d.in, locale), color: c.in },
                        { label: t("type_Out"), value: num(Math.abs(d.out), locale), color: c.out },
                      ]}
                    />
                  );
                }}
              />
              <Bar dataKey="in" stackId="m" fill={c.in} radius={[4, 4, 0, 0]} maxBarSize={20} />
              <Bar dataKey="out" stackId="m" fill={c.out} radius={[0, 0, 4, 4]} maxBarSize={20} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-fg-muted">{t("chart_noData")}</div>
        )}
      </ChartCard>

      <ChartCard title={t("chart_byCategory")} svg={false}>
        {byCategory.length ? (
          <ul className="flex h-full flex-col justify-center gap-4">
            {byCategory.map((d) => {
              const max = byCategory[0].value || 1;
              return (
                <li key={d.name} className="grid grid-cols-[7rem_1fr] items-center gap-3">
                  <span className="truncate text-end text-xs text-fg-muted" title={d.name}>
                    {d.name}
                  </span>
                  <div className="flex min-w-0 items-center gap-2">
                    <div
                      className="h-5 rounded-e-[4px] transition-[width] duration-500"
                      style={{ width: `${Math.max(2, (d.value / max) * 78)}%`, background: c.value }}
                      title={`${d.name}: ${money(d.value, locale)}`}
                    />
                    <span className="text-xs whitespace-nowrap text-fg-soft tabular-nums">{money(d.value, locale)}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-fg-muted">{t("chart_noData")}</div>
        )}
      </ChartCard>
    </div>
  );
}
