"use client";

import { Truck } from "lucide-react";
import { api } from "@/lib/api";
import type { Supplier } from "@/lib/types";
import { SimpleCrudPage } from "@/components/SimpleCrudPage";
import { Td } from "@/components/ui";
import { useLocale } from "@/lib/i18n/LocaleProvider";

type Form = Omit<Supplier, "id">;

export default function SuppliersPage() {
  const { t } = useLocale();
  return (
    <SimpleCrudPage<Supplier, Form>
      title={t("sup_title")}
      subtitle={t("sup_sub")}
      singular={t("sup_singular")}
      icon={Truck}
      headers={[t("col_name"), t("col_contact"), t("col_email"), t("col_phone"), t("col_address")]}
      fields={[
        { key: "name", label: t("col_name"), required: true },
        { key: "contactName", label: t("sup_contactName") },
        { key: "email", label: t("col_email"), type: "email" },
        { key: "phone", label: t("col_phone"), type: "tel" },
        { key: "address", label: t("col_address"), type: "textarea" },
      ]}
      list={api.suppliers.list}
      create={api.suppliers.create}
      update={api.suppliers.update}
      remove={api.suppliers.remove}
      toForm={(s) => ({ name: s.name, contactName: s.contactName, email: s.email, phone: s.phone, address: s.address })}
      empty={{ name: "", contactName: null, email: null, phone: null, address: null }}
      renderRow={(s) => (
        <>
          <Td className="font-medium text-slate-900">{s.name}</Td>
          <Td>{s.contactName ?? "—"}</Td>
          <Td>
            {s.email ? (
              <a href={`mailto:${s.email}`} className="text-indigo-600 hover:underline">
                {s.email}
              </a>
            ) : (
              "—"
            )}
          </Td>
          <Td className="whitespace-nowrap" >
            <span dir="ltr">{s.phone ?? "—"}</span>
          </Td>
          <Td className="text-slate-500">{s.address ?? "—"}</Td>
        </>
      )}
    />
  );
}
