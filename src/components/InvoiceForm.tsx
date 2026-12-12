"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { money, num } from "@/lib/format";
import type { Invoice, InvoiceType, Product, Supplier, Warehouse } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Alert, Button, cn, Field, IconButton, Input, Modal, Select, Textarea } from "@/components/ui";

interface Line {
  key: number;
  productId: number;
  quantity: number;
  unitPrice: number;
}

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

/** The form is mounted fresh each time it opens, so its state starts clean. */
export function InvoiceForm({
  type,
  products,
  warehouses,
  suppliers,
  onClose,
  onSaved,
}: {
  type: InvoiceType;
  products: Product[];
  warehouses: Warehouse[];
  suppliers: Supplier[];
  onClose: () => void;
  onSaved: (invoice: Invoice) => void;
}) {
  const { t, locale } = useLocale();
  const isSale = type === "Sale";
  const active = useMemo(() => products.filter((p) => p.isActive), [products]);
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const [warehouseId, setWarehouseId] = useState(warehouses[0]?.id ?? 0);
  const [supplierId, setSupplierId] = useState<number | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [date, setDate] = useState(today());
  const [notes, setNotes] = useState("");
  const [discount, setDiscount] = useState(0);
  const [taxRate, setTaxRate] = useState(14);
  const [lines, setLines] = useState<Line[]>([{ key: 1, productId: 0, quantity: 1, unitPrice: 0 }]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sales can only take what the chosen warehouse holds.
  const stock = useAsync(async () => {
    if (!isSale || !warehouseId) return new Map<number, number>();
    const rows = await api.warehouses.stock(warehouseId);
    return new Map(rows.map((r) => [r.productId, r.quantity]));
  }, [isSale, warehouseId]);
  const available = (productId: number) => stock.data?.get(productId) ?? 0;

  const subtotal = round2(lines.reduce((s, l) => s + round2(l.quantity * l.unitPrice), 0));
  const tax = round2(((subtotal - discount) * taxRate) / 100);
  const total = round2(subtotal - discount + tax);

  const setLine = (key: number, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  const pickProduct = (key: number, productId: number) => {
    const p = byId.get(productId);
    setLine(key, { productId, unitPrice: p ? (isSale ? p.unitPrice : p.costPrice) : 0 });
  };
  const addLine = () => setLines((ls) => [...ls, { key: Math.max(0, ...ls.map((l) => l.key)) + 1, productId: 0, quantity: 1, unitPrice: 0 }]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const filled = lines.filter((l) => l.productId);
    if (filled.length === 0) {
      setError(t("inv_needLine"));
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const invoice = await api.invoices.create({
        type,
        warehouseId,
        supplierId: isSale ? null : supplierId,
        customerName: isSale ? customerName.trim() || null : null,
        // Today keeps the real time; another day is stored at noon UTC so it stays on that date everywhere.
        invoiceDate: date === today() ? null : `${date}T12:00:00Z`,
        notes: notes.trim() || null,
        discount,
        taxRate,
        lines: filled.map(({ productId, quantity, unitPrice }) => ({ productId, quantity, unitPrice })),
      });
      onSaved(invoice);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const chosen = new Set(lines.map((l) => l.productId));

  return (
    <Modal
      size="xl"
      open
      title={isSale ? t("inv_modalSale") : t("inv_modalPurchase")}
      onClose={onClose}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button type="submit" form="invoice-form" disabled={saving}>
            {saving ? t("saving") : t("inv_save")}
          </Button>
        </>
      }
    >
      <form id="invoice-form" onSubmit={submit} className="space-y-6">
        <Alert message={error} onDismiss={() => setError(null)} />

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={t("col_warehouse")}>
            <Select required value={warehouseId} onChange={(e) => setWarehouseId(Number(e.target.value))}>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </Select>
          </Field>
          {isSale ? (
            <Field label={t("inv_customer")}>
              <Input value={customerName} maxLength={150} onChange={(e) => setCustomerName(e.target.value)} placeholder={t("inv_customerPh")} />
            </Field>
          ) : (
            <Field label={t("col_supplier")}>
              <Select value={supplierId ?? ""} onChange={(e) => setSupplierId(e.target.value ? Number(e.target.value) : null)}>
                <option value="">{t("inv_supplierNone")}</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <Field label={t("inv_date")}>
            <Input type="date" required value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
          </Field>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-bold text-fg">{t("inv_lines")}</h3>
            <span className="text-xs text-fg-muted">{t("inv_stockNote")}</span>
          </div>
          <div className="hidden grid-cols-[1fr_6rem_7rem_7rem_2.25rem] gap-2 px-1 pb-1 text-xs font-semibold text-fg-muted sm:grid">
            <span>{t("col_product")}</span>
            <span>{t("col_qty")}</span>
            <span>{t("col_price")}</span>
            <span className="text-end">{t("col_lineTotal")}</span>
            <span />
          </div>
          <ul className="space-y-3 sm:space-y-2">
            {lines.map((l) => {
              const over = isSale && l.productId !== 0 && l.quantity > available(l.productId);
              return (
                <li key={l.key} className="grid grid-cols-2 gap-2 rounded-xl bg-surface-muted p-2 sm:grid-cols-[1fr_6rem_7rem_7rem_2.25rem] sm:items-start sm:bg-transparent sm:p-0">
                  <div className="col-span-2 sm:col-span-1">
                    <Select required aria-label={t("col_product")} value={l.productId} onChange={(e) => pickProduct(l.key, Number(e.target.value))}>
                      <option value={0} disabled>
                        {t("inv_selectProduct")}
                      </option>
                      {active.map((p) => (
                        <option key={p.id} value={p.id} disabled={p.id !== l.productId && chosen.has(p.id)}>
                          {p.sku} — {p.name}
                          {isSale ? ` (${num(available(p.id), locale)})` : ""}
                        </option>
                      ))}
                    </Select>
                    {isSale && l.productId !== 0 && (
                      <p className={cn("mt-1 px-1 text-xs", over ? "font-semibold text-red-600" : "text-fg-muted")}>
                        {t("inv_available", { n: num(available(l.productId), locale) })}
                      </p>
                    )}
                  </div>
                  <Input
                    type="number"
                    aria-label={t("col_qty")}
                    required
                    min={1}
                    max={isSale && l.productId ? Math.max(1, available(l.productId)) : undefined}
                    value={l.quantity}
                    onChange={(e) => setLine(l.key, { quantity: Number(e.target.value) })}
                    className={cn("tabular-nums", over && "ring-red-500")}
                  />
                  <Input
                    type="number"
                    aria-label={t("col_price")}
                    required
                    min={0}
                    step="0.01"
                    value={l.unitPrice}
                    onChange={(e) => setLine(l.key, { unitPrice: Number(e.target.value) })}
                    className="tabular-nums"
                  />
                  <div className="flex h-10 items-center justify-end text-sm font-semibold text-fg tabular-nums">{money(round2(l.quantity * l.unitPrice), locale)}</div>
                  <IconButton
                    type="button"
                    icon={Trash2}
                    label={t("inv_removeLine")}
                    tone="danger"
                    disabled={lines.length === 1}
                    onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))}
                  />
                </li>
              );
            })}
          </ul>
          <Button type="button" variant="ghost" size="sm" icon={Plus} onClick={addLine} className="mt-2" disabled={lines.length >= 200}>
            {t("inv_addLine")}
          </Button>
        </div>

        <div className="grid gap-6 sm:grid-cols-[1fr_18rem]">
          <Field label={t("col_notes")}>
            <Textarea rows={4} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Field>
          <div className="space-y-3 rounded-2xl bg-surface-muted p-4 text-sm">
            <Row label={t("inv_subtotal")} value={money(subtotal, locale)} />
            <div className="grid grid-cols-2 gap-2">
              <Field label={t("inv_discount")}>
                <Input type="number" min={0} max={subtotal} step="0.01" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="tabular-nums" />
              </Field>
              <Field label={t("inv_taxRate")}>
                <Input type="number" min={0} max={100} step="0.01" value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} className="tabular-nums" />
              </Field>
            </div>
            <Row label={t("inv_tax")} value={money(tax, locale)} />
            <div className="border-t border-line pt-3">
              <Row label={t("inv_total")} value={money(total, locale)} strong />
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn("flex items-center justify-between", strong ? "text-base font-bold text-fg" : "text-fg-soft")}>
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
