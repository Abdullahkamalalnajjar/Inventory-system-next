import type { Locale } from "./i18n/dictionaries";

const intl = (locale: Locale) => (locale === "ar" ? "ar-EG" : "en-US");

export const money = (n: number, locale: Locale = "en") =>
  new Intl.NumberFormat(intl(locale), { style: "currency", currency: "USD" }).format(n);

export const dateTime = (iso: string, locale: Locale = "en") => new Date(iso).toLocaleString(intl(locale));

export const num = (n: number, locale: Locale = "en") => new Intl.NumberFormat(intl(locale)).format(n);
