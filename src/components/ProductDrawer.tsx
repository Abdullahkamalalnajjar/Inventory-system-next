"use client";

import { Pencil } from "lucide-react";
import { api } from "@/lib/api";
import { dateTime, money, num } from "@/lib/format";
import type { MovementType, Product } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Badge, Button, cn, Drawer, MovementTypeBadge } from "@/components/ui";

const qtyStyle: Record<MovementType, string> = {
  In: "text-emerald-600 dark:text-emerald-400",
  Out: "text-red-600 dark:text-red-400",
  Adjustment: "text-amber-600 dark:text-amber-400",
};

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg bg-surface-muted px-3 py-2.5">
      <dt className="text-xs text-fg-muted">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-fg">{children}</dd>
    </div>
  );
}

export function ProductDrawer({ product, onClose, onEdit }: { product: Product; onClose: () => void; onEdit: () => void }) {
  const { t, locale } = useLocale();
  const history = useAsync(() => api.stockMovements.list({ productId: product.id, pageSize: 50 }), [product.id]);

  const margin = product.unitPrice > 0 ? ((product.unitPrice - product.costPrice) / product.unitPrice) * 100 : 0;
  const fill = product.reorderLevel > 0 ? Math.min(100, (product.quantityInStock / (product.reorderLevel * 2)) * 100) : 100;

  return (
    <Drawer
      open
      onClose={onClose}
      title={product.name}
      subtitle={<span className="font-mono">{product.sku}</span>}
      footer={
        <Button icon={Pencil} onClick={onEdit}>
          {t("edit")}
        </Button>
      }
    >
      <div className="mb-6 rounded-xl bg-surface-muted p-4">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-xs text-fg-muted">{t("col_stock")}</div>
            <div className={cn("text-3xl font-bold tabular-nums", product.isLowStock ? "text-red-600 dark:text-red-400" : "text-fg")}>
              {num(product.quantityInStock, locale)}
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            {product.isLowStock && <Badge color="red">{t("prod_low")}</Badge>}
            <span className="text-xs text-fg-muted">{t("reorderAt", { n: num(product.reorderLevel, locale) })}</span>
          </div>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-line">
          <div
            className={cn("h-full rounded-full", product.isLowStock ? "bg-red-500" : "bg-emerald-500")}
            style={{ width: `${fill}%` }}
          />
        </div>
      </div>

      <dl className="mb-6 grid grid-cols-2 gap-2">
        <Detail label={t("col_category")}>{product.categoryName}</Detail>
        <Detail label={t("col_supplier")}>{product.supplierName ?? "—"}</Detail>
        <Detail label={t("col_unitPrice")}>{money(product.unitPrice, locale)}</Detail>
        <Detail label={t("prod_costPrice")}>{money(product.costPrice, locale)}</Detail>
        <Detail label={t("prod_margin")}>{num(Math.round(margin * 10) / 10, locale)}%</Detail>
        <Detail label={t("col_status")}>
          <Badge color={product.isActive ? "green" : "zinc"}>{product.isActive ? t("prod_active") : t("prod_inactive")}</Badge>
        </Detail>
      </dl>

      {product.description && <p className="mb-6 text-sm leading-relaxed text-fg-soft">{product.description}</p>}

      <h3 className="mb-3 text-sm font-semibold text-fg">{t("prod_history")}</h3>
      {history.loading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-12 animate-pulse rounded-lg bg-surface-muted" />
          ))}
        </div>
      ) : !history.data || history.data.items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-sm text-fg-muted">{t("mov_none")}</p>
      ) : (
        <ol className="relative space-y-3 border-s border-line ps-5">
          {history.data.items.map((m) => (
            <li key={m.id} className="relative">
              <span className="absolute -start-[25px] top-2 size-2.5 rounded-full bg-surface ring-2 ring-indigo-500" />
              <div className="flex items-center justify-between gap-2">
                <MovementTypeBadge type={m.type} />
                <span className={cn("text-sm font-semibold tabular-nums", qtyStyle[m.type])} dir="ltr">
                  {m.type === "In" ? "+" : m.type === "Out" ? "−" : m.quantity > 0 ? "+" : ""}
                  {num(m.quantity, locale)}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap gap-x-2 text-xs text-fg-muted">
                <span>{m.warehouseName}</span>
                {m.reference && <span className="font-mono">· {m.reference}</span>}
                <span>· {dateTime(m.movementDate, locale)}</span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Drawer>
  );
}
