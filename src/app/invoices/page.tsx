"use client";

import { useState } from "react";
import { FileText, Plus, Search, ShoppingCart, Truck } from "lucide-react";
import { api } from "@/lib/api";
import { dateTime, money, num } from "@/lib/format";
import type { InvoiceStatus, InvoiceType } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useFeedback } from "@/components/Feedback";
import { InvoiceForm } from "@/components/InvoiceForm";
import { InvoiceStatusBadge, InvoiceTypeBadge, InvoiceView } from "@/components/InvoiceView";
import { PeriodFilter } from "@/components/PeriodFilter";
import { Alert, Button, Card, cn, Empty, Input, Loading, PageHeader, Pagination, Select, Table, Td } from "@/components/ui";

export default function InvoicesPage() {
  const { t, locale } = useLocale();
  const { toast } = useFeedback();
  const [type, setType] = useState<InvoiceType | undefined>();
  const [status, setStatus] = useState<InvoiceStatus | undefined>();
  const [warehouseId, setWarehouseId] = useState<number | undefined>();
  const [year, setYear] = useState<number | undefined>(new Date().getFullYear());
  const [month, setMonth] = useState<number | undefined>();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const invoices = useAsync(
    () => api.invoices.list({ type, status, warehouseId, year, month, search, page, pageSize: 20 }),
    [type, status, warehouseId, year, month, search, page],
  );
  const lookups = useAsync(async () => {
    const [products, warehouses, suppliers] = await Promise.all([api.products.list({ pageSize: 200 }), api.warehouses.list(), api.suppliers.list()]);
    return { products: products.items, warehouses, suppliers };
  });

  const [creating, setCreating] = useState<InvoiceType | null>(null);
  const [viewing, setViewing] = useState<number | null>(null);

  // Any filter change goes back to the first page.
  const filter = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(1);
  };
  const data = invoices.data;

  return (
    <>
      <PageHeader
        title={t("inv_title")}
        subtitle={t("inv_sub")}
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" icon={Truck} onClick={() => setCreating("Purchase")} disabled={!lookups.data}>
              {t("inv_newPurchase")}
            </Button>
            <Button icon={Plus} onClick={() => setCreating("Sale")} disabled={!lookups.data}>
              {t("inv_newSale")}
            </Button>
          </div>
        }
      />
      <Alert message={invoices.error ?? lookups.error} onDismiss={() => invoices.setError(null)} />

      <Card className="mb-4 flex flex-wrap items-center gap-3 p-3">
        <div className="flex rounded-xl bg-surface-muted p-1" role="group">
          {([undefined, "Sale", "Purchase"] as const).map((v) => (
            <button
              key={v ?? "all"}
              type="button"
              aria-pressed={type === v}
              onClick={() => filter(setType)(v)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors",
                type === v ? "bg-surface text-fg shadow-sm ring-1 ring-line" : "text-fg-muted hover:text-fg",
              )}
            >
              {v === "Sale" && <ShoppingCart className="size-3.5" />}
              {v === "Purchase" && <Truck className="size-3.5" />}
              {v === undefined ? t("inv_all") : v === "Sale" ? t("inv_sales") : t("inv_purchases")}
            </button>
          ))}
        </div>
        <Input
          icon={Search}
          placeholder={t("inv_search")}
          value={search}
          onChange={(e) => filter(setSearch)(e.target.value)}
          className="w-full sm:w-64"
        />
        <Select
          aria-label={t("col_warehouse")}
          value={warehouseId ?? ""}
          onChange={(e) => filter(setWarehouseId)(e.target.value ? Number(e.target.value) : undefined)}
          className="w-full sm:w-48"
        >
          <option value="">{t("filter_allWarehouses")}</option>
          {(lookups.data?.warehouses ?? []).map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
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
        <Select
          aria-label={t("col_status")}
          value={status ?? ""}
          onChange={(e) => filter(setStatus)((e.target.value || undefined) as InvoiceStatus | undefined)}
          className="w-full sm:w-40"
        >
          <option value="">{t("filter_allStatuses")}</option>
          <option value="Posted">{t("inv_status_Posted")}</option>
          <option value="Cancelled">{t("inv_status_Cancelled")}</option>
        </Select>
      </Card>

      {invoices.loading && !data ? (
        <Loading />
      ) : !data || data.items.length === 0 ? (
        <Empty icon={FileText} text={t("inv_none")} />
      ) : (
        <div className={cn(invoices.loading && "opacity-60 transition-opacity")}>
          <Table
            headers={[t("col_number"), t("col_date"), t("col_type"), t("col_party"), t("col_warehouse"), t("col_items"), t("col_total"), t("col_status")]}
          >
            {data.items.map((i) => (
              <tr key={i.id} onClick={() => setViewing(i.id)} className="cursor-pointer hover:bg-surface-muted/60">
                <Td className="font-mono text-xs font-semibold text-fg">{i.number}</Td>
                <Td className="text-xs whitespace-nowrap text-fg-muted">{dateTime(i.invoiceDate, locale)}</Td>
                <Td>
                  <InvoiceTypeBadge invoice={i} />
                </Td>
                <Td className="max-w-48 truncate">{(i.type === "Sale" ? i.customerName : i.supplierName) ?? "—"}</Td>
                <Td className="whitespace-nowrap">{i.warehouseName}</Td>
                <Td className="tabular-nums">{num(i.itemCount, locale)}</Td>
                <Td className={cn("font-semibold whitespace-nowrap text-fg tabular-nums", i.status === "Cancelled" && "text-fg-subtle line-through")}>
                  {money(i.total, locale)}
                </Td>
                <Td>
                  <InvoiceStatusBadge invoice={i} />
                </Td>
              </tr>
            ))}
          </Table>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            summary={`${num(data.totalCount, locale)} ${t("inv_count")} · ${t("inv_sum")}: ${money(data.sumTotal, locale)}`}
            onChange={setPage}
          />
        </div>
      )}

      {creating && lookups.data && (
        <InvoiceForm
          type={creating}
          {...lookups.data}
          onClose={() => setCreating(null)}
          onSaved={(inv) => {
            setCreating(null);
            toast(t("inv_created", { n: inv.number }));
            invoices.reload();
            lookups.reload();
            setViewing(inv.id);
          }}
        />
      )}
      {viewing !== null && (
        <InvoiceView
          id={viewing}
          onClose={() => setViewing(null)}
          onChanged={() => {
            invoices.reload();
            lookups.reload();
          }}
        />
      )}
    </>
  );
}
