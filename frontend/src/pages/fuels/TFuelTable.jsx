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

export default function TFuelTable({
  data = [],
  handleAction,
  setShow,
  poweredBy,
}) {
  const { t } = useTranslation();
  const headers = [
    { label: t("fuelPage.action"), width: "w-[60px]" },
    { label: t("fuelPage.fuel_name"), width: "min-w-[100px]" },
    { label: t("fuelPage.unit"), width: "min-w-[100px]" },
    { label: t("fuelPage.farm_price"), width: "min-w-[100px]" },
    { label: t("fuelPage.outside_farm_price"), width: "min-w-[100px]" },
    { label: t("fuelPage.head_office_price"), width: "min-w-[100px]" },
    { label: t("fuelPage.outside_head_office_price"), width: "min-w-[100px]" },
    { label: t("fuelPage.others"), width: "min-w-[100px]" },
    { label: t("fuelPage.authorization"), width: "min-w-[200px]" },
  ];

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
      <TABLE>
        <THEAD>
          <HTR>
            {headers.map((header) => (
              <TH key={header.label} className={header.width}>
                {header.label}
              </TH>
            ))}
          </HTR>
        </THEAD>

        <TBODY>
          {data?.length > 0 ? (
            data.map((row) => {
              return (
                <BTR key={row.id}>
                  {/* Action */}
                  <TD>
                    <SimpleMenu
                      handleAction={handleAction}
                      actions={actions}
                      id={row}
                      DropClassName="left-0"
                    />
                  </TD>
                  <TD>{row?.fuel_name || "-"}</TD>
                  <TD>{row.unit?.name || "-"}</TD>
                  <TD>{row?.farm_price || "-"}</TD>
                  <TD>{row?.outside_farm_price || "-"}</TD>
                  <TD>{row?.head_office_price || "-"}</TD>
                  <TD>{row?.outside_head_office_price || "-"}</TD>
                  <TD>{row?.others || "-"}</TD>
                  <TD>
                    <div className="">
                      {row?.crBy || "-"}
                      <br />
                      {row?.appBy || "-"}
                    </div>
                  </TD>
                </BTR>
              );
            })
          ) : (
            <BTR>
              <TD
                colSpan={headers.length}
                className="text-center text-gray-500"
              >
                {t("fuelPage.no_data")}
              </TD>
            </BTR>
          )}
        </TBODY>
      </TABLE>
    </div>
  );
}
