"use client";

import { useState } from "react";
import { Ban, Boxes, Printer } from "lucide-react";
import { api } from "@/lib/api";
import { dateTime, money, num } from "@/lib/format";
import type { Invoice } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useFeedback } from "@/components/Feedback";
import { PrintPortal } from "@/components/PeriodFilter";
import { Alert, Badge, Button, Loading, Modal } from "@/components/ui";

export function InvoiceTypeBadge({ invoice }: { invoice: Pick<Invoice, "type"> }) {
  const { t } = useLocale();
  return <Badge color={invoice.type === "Sale" ? "indigo" : "amber"}>{t(`inv_type_${invoice.type}`)}</Badge>;
}

export function InvoiceStatusBadge({ invoice }: { invoice: Pick<Invoice, "status"> }) {
  const { t } = useLocale();
  return <Badge color={invoice.status === "Posted" ? "green" : "red"}>{t(`inv_status_${invoice.status}`)}</Badge>;
}

/** The invoice itself, used on screen and on paper. */
function InvoiceDocument({ invoice: inv }: { invoice: Invoice }) {
  const { t, locale } = useLocale();
  const party = inv.type === "Sale" ? inv.customerName : inv.supplierName;
  return (
    <div className="space-y-6 text-sm text-fg-soft">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-brand-600 text-white">
            <Boxes className="size-5" />
          </div>
          <div>
            <div className="text-base font-extrabold text-fg">{t("appName")}</div>
            <div className="text-xs text-fg-muted">{inv.warehouseName}</div>
          </div>
        </div>
        <div className="text-end">
          <div className="font-mono text-lg font-bold text-fg">{inv.number}</div>
          <div className="text-xs text-fg-muted">{dateTime(inv.invoiceDate, locale)}</div>
          <div className="mt-2 flex justify-end gap-2">
            <InvoiceTypeBadge invoice={inv} />
            <InvoiceStatusBadge invoice={inv} />
          </div>
        </div>
      </div>

      {inv.status === "Cancelled" && inv.cancelledAt && (
        <div className="rounded-xl bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30">
          {t("inv_cancelledOn", { d: dateTime(inv.cancelledAt, locale) })}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-surface-muted p-4">
          <div className="text-xs font-semibold text-fg-muted">{inv.type === "Sale" ? t("inv_billTo") : t("col_supplier")}</div>
          <div className="mt-1 font-semibold text-fg">{party ?? "—"}</div>
        </div>
        <div className="rounded-xl bg-surface-muted p-4">
          <div className="text-xs font-semibold text-fg-muted">{t("col_warehouse")}</div>
          <div className="mt-1 font-semibold text-fg">{inv.warehouseName}</div>
        </div>
      </div>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line text-xs text-fg-muted">
            <th className="py-2 text-start font-semibold">#</th>
            <th className="py-2 text-start font-semibold">{t("col_product")}</th>
            <th className="py-2 text-end font-semibold">{t("col_qty")}</th>
            <th className="py-2 text-end font-semibold">{t("col_price")}</th>
            <th className="py-2 text-end font-semibold">{t("col_lineTotal")}</th>
          </tr>
        </thead>
        <tbody>
          {inv.lines.map((l, i) => (
            <tr key={l.id} className="border-b border-line-soft">
              <td className="py-2.5 text-fg-muted tabular-nums">{num(i + 1, locale)}</td>
              <td className="py-2.5">
                <div className="font-medium text-fg">{l.productName}</div>
                <div className="font-mono text-xs text-fg-subtle">{l.productSku}</div>
              </td>
              <td className="py-2.5 text-end tabular-nums">{num(l.quantity, locale)}</td>
              <td className="py-2.5 text-end tabular-nums">{money(l.unitPrice, locale)}</td>
              <td className="py-2.5 text-end font-semibold text-fg tabular-nums">{money(l.lineTotal, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex flex-wrap items-start justify-between gap-6">
        <div className="max-w-sm text-xs whitespace-pre-line text-fg-muted">{inv.notes}</div>
        <dl className="w-full max-w-xs space-y-2">
          <Total label={t("inv_subtotal")} value={money(inv.subtotal, locale)} />
          {inv.discount > 0 && <Total label={t("inv_discount")} value={`− ${money(inv.discount, locale)}`} />}
          <Total label={`${t("inv_tax")} (${num(inv.taxRate, locale)}%)`} value={money(inv.taxAmount, locale)} />
          <div className="border-t border-line pt-2">
            <Total label={t("inv_total")} value={money(inv.total, locale)} strong />
          </div>
        </dl>
      </div>
    </div>
  );
}

function Total({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={strong ? "flex justify-between text-base font-bold text-fg" : "flex justify-between"}>
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

/** Shows one invoice, with print and cancel. */
export function InvoiceView({ id, onClose, onChanged }: { id: number; onClose: () => void; onChanged: () => void }) {
  const { t } = useLocale();
  const { toast, confirm } = useFeedback();
  const invoice = useAsync(() => api.invoices.get(id), [id]);
  const [busy, setBusy] = useState(false);
  const inv = invoice.data;

  const cancel = async () => {
    if (!inv) return;
    const ok = await confirm({ title: t("inv_cancelTitle"), message: t("inv_cancelConfirm", { n: inv.number }), confirmLabel: t("inv_cancel") });
    if (!ok) return;
    setBusy(true);
    try {
      await api.invoices.cancel(inv.id);
      toast(t("inv_cancelled"));
      invoice.reload();
      onChanged();
    } catch (err) {
      invoice.setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Modal
        size="xl"
        open
        title={inv?.number ?? t("loading")}
        onClose={onClose}
        footer={
          <>
            {inv?.status === "Posted" && (
              <Button variant="danger" icon={Ban} onClick={cancel} disabled={busy} className="me-auto">
                {t("inv_cancel")}
              </Button>
            )}
            <Button variant="secondary" onClick={onClose}>
              {t("inv_back")}
            </Button>
            <Button icon={Printer} onClick={() => window.print()} disabled={!inv}>
              {t("inv_print")}
            </Button>
          </>
        }
      >
        <Alert message={invoice.error} onDismiss={() => invoice.setError(null)} />
        {inv ? <InvoiceDocument invoice={inv} /> : <Loading rows={4} />}
      </Modal>
      {inv && (
        <PrintPortal>
          <InvoiceDocument invoice={inv} />
        </PrintPortal>
      )}
    </>
  );
}
