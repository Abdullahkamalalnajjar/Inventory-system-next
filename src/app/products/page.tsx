"use client";

import { useState } from "react";
import { Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { money, num } from "@/lib/format";
import type { Product, SaveProductRequest } from "@/lib/types";
import { useAsync } from "@/lib/useAsync";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useFeedback } from "@/components/Feedback";
import { ProductDrawer } from "@/components/ProductDrawer";
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  cn,
  Empty,
  Field,
  IconButton,
  Input,
  Loading,
  Modal,
  PageHeader,
  Pagination,
  Select,
  Table,
  Td,
} from "@/components/ui";

const emptyForm: SaveProductRequest = {
  sku: "",
  name: "",
  description: null,
  unitPrice: 0,
  costPrice: 0,
  reorderLevel: 0,
  isActive: true,
  categoryId: 0,
  supplierId: null,
};

export default function ProductsPage() {
  const { t, locale } = useLocale();
  const { toast, confirm } = useFeedback();
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [page, setPage] = useState(1);

  const products = useAsync(
    () => api.products.list({ search, categoryId, lowStockOnly, page, pageSize: 20 }),
    [search, categoryId, lowStockOnly, page],
  );
  const lookups = useAsync(async () => {
    const [categories, suppliers] = await Promise.all([api.categories.list(), api.suppliers.list()]);
    return { categories, suppliers };
  });

  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [viewing, setViewing] = useState<Product | null>(null);
  const [form, setForm] = useState<SaveProductRequest>(emptyForm);
  const [saving, setSaving] = useState(false);

  const open = (p: Product | "new") => {
    setEditing(p);
    setForm(
      p === "new"
        ? { ...emptyForm, categoryId: lookups.data?.categories[0]?.id ?? 0 }
        : {
            sku: p.sku,
            name: p.name,
            description: p.description,
            unitPrice: p.unitPrice,
            costPrice: p.costPrice,
            reorderLevel: p.reorderLevel,
            isActive: p.isActive,
            categoryId: p.categoryId,
            supplierId: p.supplierId,
          },
    );
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing === "new") await api.products.create(form);
      else if (editing) await api.products.update(editing.id, form);
      setEditing(null);
      toast(t("toast_saved"));
      products.reload();
    } catch (err) {
      products.setError((err as Error).message);
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const del = async (p: Product) => {
    if (!(await confirm({ title: t("confirm_title"), message: t("confirmDeleteProduct", { name: p.name }) }))) return;
    try {
      await api.products.remove(p.id);
      toast(t("toast_deleted"));
      products.reload();
    } catch (err) {
      products.setError((err as Error).message);
    }
  };

  const data = products.data;
  const set = <K extends keyof SaveProductRequest>(k: K, v: SaveProductRequest[K]) => setForm({ ...form, [k]: v });

  return (
    <>
      <PageHeader
        title={t("prod_title")}
        subtitle={t("prod_sub")}
        action={
          <Button icon={Plus} onClick={() => open("new")}>
            {t("prod_add")}
          </Button>
        }
      />
      <Alert message={products.error ?? lookups.error} onDismiss={() => products.setError(null)} />

      <Card className="mb-4 flex flex-wrap items-center gap-3 p-3">
        <Input
          icon={Search}
          placeholder={t("prod_search")}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full sm:w-72"
        />
        <Select
          value={categoryId ?? ""}
          onChange={(e) => {
            setCategoryId(e.target.value ? Number(e.target.value) : undefined);
            setPage(1);
          }}
          className="w-full sm:w-56"
        >
          <option value="">{t("prod_allCategories")}</option>
          {(lookups.data?.categories ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <div className="px-1">
          <Checkbox
            label={t("prod_lowOnly")}
            checked={lowStockOnly}
            onChange={(e) => {
              setLowStockOnly(e.target.checked);
              setPage(1);
            }}
          />
        </div>
      </Card>

      {products.loading ? (
        <Loading />
      ) : !data || data.items.length === 0 ? (
        <Empty icon={Package} text={t("prod_notFound")} />
      ) : (
        <>
          <Table headers={[t("col_product"), t("col_category"), t("col_supplier"), t("col_stock"), t("col_unitPrice"), t("col_status"), ""]}>
            {data.items.map((p) => (
              <tr key={p.id} onClick={() => setViewing(p)} className="cursor-pointer">
                <Td>
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-fg-muted">
                      <Package className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <button
                        type="button"
                        title={t("prod_view")}
                        className="text-start font-medium text-fg hover:text-indigo-600 focus-visible:underline focus-visible:outline-none"
                      >
                        {p.name}
                      </button>
                      <div className="font-mono text-xs text-fg-subtle">{p.sku}</div>
                    </div>
                  </div>
                </Td>
                <Td>{p.categoryName}</Td>
                <Td className="text-fg-muted">{p.supplierName ?? "—"}</Td>
                <Td>
                  <div className="flex items-center gap-2">
                    <span className={cn("tabular-nums", p.isLowStock ? "font-semibold text-red-600" : "font-medium text-fg")}>
                      {num(p.quantityInStock, locale)}
                    </span>
                    {p.isLowStock && <Badge color="red">{t("prod_low")}</Badge>}
                  </div>
                </Td>
                <Td className="font-medium tabular-nums">{money(p.unitPrice, locale)}</Td>
                <Td>
                  <Badge color={p.isActive ? "green" : "zinc"}>{p.isActive ? t("prod_active") : t("prod_inactive")}</Badge>
                </Td>
                <Td className="w-px whitespace-nowrap">
                  <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                    <IconButton icon={Pencil} label={t("edit")} onClick={() => open(p)} />
                    <IconButton icon={Trash2} label={t("delete")} tone="danger" onClick={() => del(p)} />
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
          <Pagination page={data.page} totalPages={data.totalPages} summary={`${num(data.totalCount, locale)} ${t("prod_count")}`} onChange={setPage} />
        </>
      )}

      {viewing && (
        <ProductDrawer
          product={viewing}
          onClose={() => setViewing(null)}
          onEdit={() => {
            open(viewing);
            setViewing(null);
          }}
        />
      )}

      <Modal
        size="lg"
        title={editing === "new" ? t("prod_new") : t("prod_edit")}
        open={editing !== null}
        onClose={() => setEditing(null)}
        footer={
          <>
            <Button type="button" variant="secondary" onClick={() => setEditing(null)}>
              {t("cancel")}
            </Button>
            <Button type="submit" form="product-form" disabled={saving}>
              {saving ? t("saving") : t("save")}
            </Button>
          </>
        }
      >
        <form id="product-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Field label={t("col_sku")}>
            <Input required value={form.sku} onChange={(e) => set("sku", e.target.value)} className="font-mono" />
          </Field>
          <Field label={t("col_name")}>
            <Input required value={form.name} onChange={(e) => set("name", e.target.value)} />
          </Field>
          <Field label={t("col_description")} className="sm:col-span-2">
            <Input value={form.description ?? ""} onChange={(e) => set("description", e.target.value || null)} />
          </Field>
          <Field label={t("col_category")}>
            <Select required value={form.categoryId} onChange={(e) => set("categoryId", Number(e.target.value))}>
              {(lookups.data?.categories ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("col_supplier")}>
            <Select value={form.supplierId ?? ""} onChange={(e) => set("supplierId", e.target.value ? Number(e.target.value) : null)}>
              <option value="">{t("none")}</option>
              {(lookups.data?.suppliers ?? []).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("col_unitPrice")}>
            <Input type="number" step="0.01" min="0" value={form.unitPrice} onChange={(e) => set("unitPrice", Number(e.target.value))} />
          </Field>
          <Field label={t("prod_costPrice")}>
            <Input type="number" step="0.01" min="0" value={form.costPrice} onChange={(e) => set("costPrice", Number(e.target.value))} />
          </Field>
          <Field label={t("prod_reorderLevel")}>
            <Input type="number" min="0" value={form.reorderLevel} onChange={(e) => set("reorderLevel", Number(e.target.value))} />
          </Field>
          <div className="flex items-end pb-2">
            <Checkbox label={t("prod_active")} checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} />
          </div>
        </form>
      </Modal>
    </>
  );
}
