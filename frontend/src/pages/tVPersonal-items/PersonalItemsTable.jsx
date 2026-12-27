import React from "react";
import { actions } from "./action";
import statusColors from "@/utils/statusColors";
import {
  TABLE,
  TBODY,
  HTR,
  THEAD,
  TH,
  TD,
  BTR,
} from "@/components/ui/newTable/TableUi.jsx";
import SimpleMenu from "@/pages/Trips/model/Menu.jsx";
import { useTranslation } from "react-i18next";

export default function PersonalItemsTable({ data = [], handleAction }) {
  const { t } = useTranslation("translation", {
    keyPrefix: "personalItemsPage",
  });
  const headers = [
    "action",
    "status",
    "vehicle",
    "company",
    "category",
    "sub_category",
    "child_category",
    "product",
    "usage_type",
    "qty",
  ];

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
      <TABLE>
        <THEAD>
          <HTR>
            {headers.map((header) => (
              <TH key={header}>{t(header)}</TH>
            ))}
          </HTR>
        </THEAD>

        <TBODY>
          {data?.length > 0 ? (
            data.map((row) => {
              const color = statusColors[row.status] || {
                bg: "bg-gray-500/10",
                text: "text-gray-700",
                ring: "ring-1 ring-gray-500/20",
              };

              return (
                <BTR key={row.id}>
                  {/* ACTION */}
                  <TD>
                    <div className="flex items-center justify-center">
                      <SimpleMenu
                        handleAction={handleAction}
                        actions={actions}
                        id={row}
                        DropClassName="left-0"
                      />
                    </div>
                  </TD>

                  {/* STATUS */}
                  <TD className="text-center">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${color.bg} ${color.text} ${color.ring}`}
                    >
                      {t(row.status, { defaultValue: row.status })}
                    </span>
                  </TD>

                  {/* VEHICLE */}
                  <TD>{row.vehicle?.tVehicleNo || "-"}</TD>

                  {/* COMPANY */}
                  <TD>{row.company?.nameEn || "-"}</TD>

                  {/* CATEGORY */}
                  <TD>{row.category?.name || "-"}</TD>

                  {/* SUB CATEGORY */}
                  <TD>{row.subCategory?.subCategoryName || "-"}</TD>

                  {/* CHILD CATEGORY */}
                  <TD>{row.childCategory?.childCategoryName || "-"}</TD>

                  {/* PRODUCT */}
                  <TD>
                    {row.product ? (
                      <div>
                        <p className="font-medium">{row.product.productName}</p>
                        <p className="text-xs text-gray-500">
                          {row.product.productId}
                        </p>
                      </div>
                    ) : (
                      "-"
                    )}
                  </TD>

                  {/* USAGE TYPE */}
                  <TD className="capitalize">{row.usageType}</TD>

                  {/* QTY */}
                  <TD className="text-center">{row.qty}</TD>
                </BTR>
              );
            })
          ) : (
            <BTR>
              <TD
                colSpan={headers.length}
                className="text-center text-gray-500"
              >
                {t("no_data")}
              </TD>
            </BTR>
          )}
        </TBODY>
      </TABLE>
    </div>
  );
}
