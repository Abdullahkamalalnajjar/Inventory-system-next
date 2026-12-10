"use client";

import { useState, type ReactNode } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useAsync } from "@/lib/useAsync";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useFeedback } from "@/components/Feedback";
import { Alert, Button, Empty, Field, IconButton, Input, Loading, Modal, PageHeader, Table, Td, Textarea, type Icon } from "@/components/ui";

export interface FieldDef<F> {
  key: keyof F & string;
  label: string;
  type?: "text" | "email" | "tel" | "textarea";
  required?: boolean;
}

interface Props<T extends { id: number }, F extends Record<string, string | null>> {
  title: string;
  subtitle?: string;
  singular: string;
  icon?: Icon;
  headers: string[];
  fields: FieldDef<F>[];
  list: () => Promise<T[]>;
  create: (f: F) => Promise<T>;
  update: (id: number, f: F) => Promise<T>;
  remove: (id: number) => Promise<void>;
  toForm: (t: T) => F;
  empty: F;
  renderRow: (t: T) => ReactNode;
}

export function SimpleCrudPage<T extends { id: number }, F extends Record<string, string | null>>(p: Props<T, F>) {
  const { t } = useLocale();
  const { toast, confirm } = useFeedback();
  const { data, error, loading, reload, setError } = useAsync(p.list);
  const [editing, setEditing] = useState<T | null | "new">(null);
  const [form, setForm] = useState<F>(p.empty);
  const [saving, setSaving] = useState(false);

  const open = (row: T | "new") => {
    setEditing(row);
    setForm(row === "new" ? p.empty : p.toForm(row));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing === "new") await p.create(form);
      else if (editing) await p.update(editing.id, form);
      setEditing(null);
      toast(t("toast_saved"));
      reload();
    } catch (err) {
      setError((err as Error).message);
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const del = async (row: T) => {
    if (!(await confirm({ title: t("confirm_title"), message: t("confirmDelete", { item: p.singular.toLowerCase() }) }))) return;
    try {
      await p.remove(row.id);
      toast(t("toast_deleted"));
      reload();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <>
      <PageHeader
        title={p.title}
        subtitle={p.subtitle}
        action={
          <Button icon={Plus} onClick={() => open("new")}>
            {t("add")} {p.singular}
          </Button>
        }
      />
      <Alert message={error} onDismiss={() => setError(null)} />
      {loading ? (
        <Loading />
      ) : !data || data.length === 0 ? (
        <Empty icon={p.icon} />
      ) : (
        <Table headers={[...p.headers, ""]}>
          {data.map((row) => (
            <tr key={row.id}>
              {p.renderRow(row)}
              <Td className="w-px whitespace-nowrap">
                <div className="flex justify-end gap-1">
                  <IconButton icon={Pencil} label={t("edit")} onClick={() => open(row)} />
                  <IconButton icon={Trash2} label={t("delete")} tone="danger" onClick={() => del(row)} />
                </div>
              </Td>
            </tr>
          ))}
        </Table>
      )}

      <Modal
        title={editing === "new" ? `${t("new")} ${p.singular}` : `${t("edit")} ${p.singular}`}
        open={editing !== null}
        onClose={() => setEditing(null)}
        footer={
          <>
            <Button type="button" variant="secondary" onClick={() => setEditing(null)}>
              {t("cancel")}
            </Button>
            <Button type="submit" form="crud-form" disabled={saving}>
              {saving ? t("saving") : t("save")}
            </Button>
          </>
        }
      >
        <form id="crud-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          {p.fields.map((f) => (
            <Field key={f.key} label={f.label} className={f.type === "textarea" ? "sm:col-span-2" : undefined}>
              {f.type === "textarea" ? (
                <Textarea value={form[f.key] ?? ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value || null })} />
              ) : (
                <Input
                  type={f.type ?? "text"}
                  required={f.required}
                  value={form[f.key] ?? ""}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value || null })}
                />
              )}
            </Field>
          ))}
        </form>
      </Modal>
    </>
  );
}
