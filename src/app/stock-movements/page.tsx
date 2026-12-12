"use client";

import { useState } from "react";
import { ArrowLeftRight, Plus } from "lucide-react";
import { api } from "@/lib/api";
import { dateTime, num } from "@/lib/format";
import type { CreateStockMovementRequest, MovementType } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useFeedback } from "@/components/Feedback";
import { PeriodFilter } from "@/components/PeriodFilter";
import {
  Alert,
  Button,
  Card,
  cn,
  Empty,
  Field,
  Input,
  Loading,
  Modal,
  MovementTypeBadge,
  PageHeader,
  Pagination,
  Select,
  Table,
  Td,
} from "@/components/ui";

const emptyForm: CreateStockMovementRequest = {
  productId: 0,
  warehouseId: 0,
  type: "In",
  quantity: 1,
  reference: null,
  notes: null,
};

const qtyStyle: Record<MovementType, string> = {
  In: "text-emerald-600",
  Out: "text-red-600",
  Adjustment: "text-amber-600",
};

export default function StockMovementsPage() {
  const { t, locale } = useLocale();
  const { toast } = useFeedback();
  const [page, setPage] = useState(1);
  const [warehouseId, setWarehouseId] = useState<number | undefined>();
  const [type, setType] = useState<MovementType | undefined>();
  const [year, setYear] = useState<number | undefined>();
  const [month, setMonth] = useState<number | undefined>();
  const movements = useAsync(
    () => api.stockMovements.list({ warehouseId, type, year, month, page, pageSize: 20 }),
    [warehouseId, type, year, month, page],
  );
  const lookups = useAsync(async () => {
    const [products, warehouses] = await Promise.all([api.products.list({ pageSize: 200 }), api.warehouses.list()]);
    return { products: products.items, warehouses };
  });

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<CreateStockMovementRequest>(emptyForm);
  const [saving, setSaving] = useState(false);

  const openModal = () => {
    setForm({
      ...emptyForm,
      productId: lookups.data?.products[0]?.id ?? 0,
      warehouseId: lookups.data?.warehouses[0]?.id ?? 0,
    });
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.stockMovements.create(form);
      setOpen(false);
      toast(t("toast_recorded"));
      movements.reload();
      lookups.reload();
    } catch (err) {
      movements.setError((err as Error).message);
      setOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const set = <K extends keyof CreateStockMovementRequest>(k: K, v: CreateStockMovementRequest[K]) => setForm({ ...form, [k]: v });
  const data = movements.data;

  return (
    <>
      <PageHeader
        title={t("mov_title")}
        subtitle={t("mov_sub")}
        action={
          <Button icon={Plus} onClick={openModal}>
            {t("mov_record")}
          </Button>
        }
      />
      <Alert message={movements.error ?? lookups.error} onDismiss={() => movements.setError(null)} />

      <Card className="mb-4 flex flex-wrap items-center gap-3 p-3">
        <Select
          aria-label={t("col_warehouse")}
          value={warehouseId ?? ""}
          onChange={(e) => {
            setWarehouseId(e.target.value ? Number(e.target.value) : undefined);
            setPage(1);
          }}
          className="w-full sm:w-48"
        >
          <option value="">{t("filter_allWarehouses")}</option>
          {(lookups.data?.warehouses ?? []).map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label={t("col_type")}
          value={type ?? ""}
          onChange={(e) => {
            setType((e.target.value || undefined) as MovementType | undefined);
            setPage(1);
          }}
          className="w-full sm:w-40"
        >
          <option value="">{t("filter_allTypes")}</option>
          {(["In", "Out", "Adjustment"] as MovementType[]).map((m) => (
            <option key={m} value={m}>
              {t(`type_${m}`)}
            </option>
          ))}
        </Select>
        <PeriodFilter
          allowAllYears
          year={year}
          month={month}
          onChange={(y, m) => {
            setYear(y);
            setMonth(m);
            setPage(1);
          }}
        />
      </Card>

      {movements.loading && !movements.data ? (
        <Loading />
      ) : !data || data.items.length === 0 ? (
        <Empty icon={ArrowLeftRight} text={t("mov_none")} />
      ) : (
        <>
          <Table headers={[t("col_date"), t("col_product"), t("col_warehouse"), t("col_type"), t("col_qty"), t("col_reference"), t("col_notes")]}>
            {data.items.map((m) => (
              <tr key={m.id}>
                <Td className="text-xs whitespace-nowrap text-fg-muted">{dateTime(m.movementDate, locale)}</Td>
                <Td>
                  <div className="font-medium text-fg">{m.productName}</div>
                  <div className="font-mono text-xs text-fg-subtle">{m.productSku}</div>
                </Td>
                <Td>{m.warehouseName}</Td>
                <Td>
                  <MovementTypeBadge type={m.type} />
                </Td>
                <Td className={cn("font-semibold tabular-nums", qtyStyle[m.type])}>
                  <span dir="ltr">
                    {m.type === "In" ? "+" : m.type === "Out" ? "−" : m.quantity > 0 ? "+" : ""}
                    {num(m.quantity, locale)}
                  </span>
                </Td>
                <Td className="font-mono text-xs">{m.reference ?? "—"}</Td>
                <Td className="max-w-xs truncate text-fg-muted">{m.notes ?? "—"}</Td>
              </tr>
            ))}
          </Table>
          <Pagination page={data.page} totalPages={data.totalPages} summary={`${num(data.totalCount, locale)} ${t("mov_count")}`} onChange={setPage} />
        </>
      )}

      <Modal
        size="lg"
        title={t("mov_modal")}
        open={open}
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              {t("cancel")}
            </Button>
            <Button type="submit" form="movement-form" disabled={saving}>
              {saving ? t("saving") : t("save")}
            </Button>
          </>
        }
      >
        <form id="movement-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Field label={t("col_product")} className="sm:col-span-2">
            <Select required value={form.productId} onChange={(e) => set("productId", Number(e.target.value))}>
              {(lookups.data?.products ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} — {p.name} ({t("mov_stock")}: {p.quantityInStock})
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("col_type")} className="sm:col-span-2">
            <div className="grid grid-cols-3 gap-2">
              {(["In", "Out", "Adjustment"] as MovementType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => set("type", type)}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium ring-1 ring-inset transition-colors",
                    form.type === type
                      ? "bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-300 ring-brand-500"
                      : "bg-surface text-fg-soft ring-line hover:bg-surface-muted",
                  )}
                >
                  {type === "Adjustment" ? t("type_AdjustmentOpt") : t(`type_${type}`)}
                </button>
              ))}
            </div>
          </Field>
          <Field label={t("col_warehouse")}>
            <Select required value={form.warehouseId} onChange={(e) => set("warehouseId", Number(e.target.value))}>
              {(lookups.data?.warehouses ?? []).map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("mov_quantity")}>
            <Input type="number" required value={form.quantity} onChange={(e) => set("quantity", Number(e.target.value))} />
          </Field>
          <Field label={t("col_reference")}>
            <Input value={form.reference ?? ""} onChange={(e) => set("reference", e.target.value || null)} placeholder="PO-123" className="font-mono" />
          </Field>
          <Field label={t("col_notes")}>
            <Input value={form.notes ?? ""} onChange={(e) => set("notes", e.target.value || null)} />
          </Field>
        </form>
      </Modal>
    </>
  );
}
