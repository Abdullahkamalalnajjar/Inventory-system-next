"use client";

import { createPortal } from "react-dom";
import { useSyncExternalStore } from "react";
import type { Locale } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Select } from "@/components/ui";

const intl = (locale: Locale) => (locale === "ar" ? "ar-EG" : "en-US");

export function monthName(month: number, locale: Locale, style: "long" | "short" = "long") {
  return new Date(2000, month - 1, 1).toLocaleDateString(intl(locale), { month: style });
}

/** The current year and the four before it, newest first. */
export function recentYears(extra: number[] = []) {
  const now = new Date().getFullYear();
  return [...new Set([...extra, ...Array.from({ length: 5 }, (_, i) => now - i)])].sort((a, b) => b - a);
}

/**
 * Year and month selects. With allowAllYears the year can be cleared; the month needs a year.
 */
export function PeriodFilter({
  year,
  month,
  onChange,
  years = recentYears(),
  allowAllYears = false,
}: {
  year: number | undefined;
  month: number | undefined;
  onChange: (year: number | undefined, month: number | undefined) => void;
  years?: number[];
  allowAllYears?: boolean;
}) {
  const { t, locale } = useLocale();
  return (
    <>
      <Select
        aria-label={t("filter_year")}
        value={year ?? ""}
        onChange={(e) => {
          const y = e.target.value ? Number(e.target.value) : undefined;
          onChange(y, y ? month : undefined);
        }}
        className="w-full sm:w-32"
      >
        {allowAllYears && <option value="">{t("filter_allYears")}</option>}
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </Select>
      <Select
        aria-label={t("filter_month")}
        value={month ?? ""}
        disabled={!year}
        onChange={(e) => onChange(year, e.target.value ? Number(e.target.value) : undefined)}
        className="w-full sm:w-40"
      >
        <option value="">{t("filter_allMonths")}</option>
        {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
          <option key={m} value={m}>
            {monthName(m, locale)}
          </option>
        ))}
      </Select>
    </>
  );
}

const subscribeNoop = () => () => {};

/** Renders children into <body> so they print alone (see .print-root in globals.css). */
export function PrintPortal({ children }: { children: React.ReactNode }) {
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  if (!mounted) return null;
  return createPortal(<div className="print-root">{children}</div>, document.body);
}
