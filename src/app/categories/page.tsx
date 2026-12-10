"use client";

import { Tags } from "lucide-react";
import { api } from "@/lib/api";
import type { Category } from "@/lib/types";
import { SimpleCrudPage } from "@/components/SimpleCrudPage";
import { Badge, Td } from "@/components/ui";
import { useLocale } from "@/lib/i18n/LocaleProvider";

type Form = { name: string; description: string | null };

export default function CategoriesPage() {
  const { t } = useLocale();
  return (
    <SimpleCrudPage<Category, Form>
      title={t("cat_title")}
      subtitle={t("cat_sub")}
      singular={t("cat_singular")}
      icon={Tags}
      headers={[t("col_name"), t("col_description"), t("col_products")]}
      fields={[
        { key: "name", label: t("col_name"), required: true },
        { key: "description", label: t("col_description"), type: "textarea" },
      ]}
      list={api.categories.list}
      create={api.categories.create}
      update={api.categories.update}
      remove={api.categories.remove}
      toForm={(c) => ({ name: c.name, description: c.description })}
      empty={{ name: "", description: null }}
      renderRow={(c) => (
        <>
          <Td className="font-medium text-slate-900">{c.name}</Td>
          <Td className="text-slate-500">{c.description ?? "—"}</Td>
          <Td>
            <Badge color="indigo">{c.productCount}</Badge>
          </Td>
        </>
      )}
    />
  );
}
