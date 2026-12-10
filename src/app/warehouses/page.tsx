"use client";

import { MapPin, Warehouse as WarehouseIcon } from "lucide-react";
import { api } from "@/lib/api";
import type { Warehouse } from "@/lib/types";
import { SimpleCrudPage } from "@/components/SimpleCrudPage";
import { Td } from "@/components/ui";
import { useLocale } from "@/lib/i18n/LocaleProvider";

type Form = Omit<Warehouse, "id">;

export default function WarehousesPage() {
  const { t } = useLocale();
  return (
    <SimpleCrudPage<Warehouse, Form>
      title={t("wh_title")}
      subtitle={t("wh_sub")}
      singular={t("wh_singular")}
      icon={WarehouseIcon}
      headers={[t("col_name"), t("col_location")]}
      fields={[
        { key: "name", label: t("col_name"), required: true },
        { key: "location", label: t("col_location") },
      ]}
      list={api.warehouses.list}
      create={api.warehouses.create}
      update={api.warehouses.update}
      remove={api.warehouses.remove}
      toForm={(w) => ({ name: w.name, location: w.location })}
      empty={{ name: "", location: null }}
      renderRow={(w) => (
        <>
          <Td className="font-medium text-slate-900">{w.name}</Td>
          <Td className="text-slate-500">
            {w.location ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-3.5 text-slate-400" />
                {w.location}
              </span>
            ) : (
              "—"
            )}
          </Td>
        </>
      )}
    />
  );
}
