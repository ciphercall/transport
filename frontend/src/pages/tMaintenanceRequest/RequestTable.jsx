import {
  TABLE,
  TBODY,
  HTR,
  THEAD,
  TH,
  TD,
  BTR,
} from "@/components/ui/newTable/TableUi.jsx";
import clsx from "clsx";
import SimpleMenu from "../Trips/model/Menu.jsx";
import StatusColors from "@/utils/statusColors.js";
import { formatDate } from "@/utils/date.js";
import { PriorityColors } from "@/pages/tMaintenanceRequest/PriorityColors.js";
import { useTranslation } from "react-i18next";

const widths = [
  "w-[6%]",
  "w-[8%]",
  "w-[5%]",
  "w-[10%]",
  "w-[14%]",
  "w-[14%]",
  "w-[12%]",
  "w-[8%]",
  "w-[10%]",
  "w-[14%]",
  "w-[8%]",
  "w-[6%]",
  "w-[12%]",
];

export default function RequestTable({ data, handleAction, actions = [] }) {
  const { t } = useTranslation();
  const columns = [
    t("maintenanceRequest.action"),
    t("maintenanceRequest.status"),
    t("maintenanceRequest.id"),
    t("maintenanceRequest.vehicle"),
    t("maintenanceRequest.employee_workshop_date"),
    t("maintenanceRequest.issue_type"),
    t("maintenanceRequest.parts"),
    t("maintenanceRequest.estimated_cost"),
    t("maintenanceRequest.description"),
    t("maintenanceRequest.created_approved"),
  ];
  return (
    <div className="overflow-x-auto rounded-md border border-slate-300 dark:border-slate-700">
      <TABLE>
        <THEAD>
          <HTR>
            {columns.map((col, i) => (
              <TH key={i} className={`${widths[i]} text-center text-sm`}>
                {col}
              </TH>
            ))}
          </HTR>
        </THEAD>

        <TBODY>
          {data?.map((item) => {
            const { bg, text, ring } =
              StatusColors[item.status?.toLowerCase()] || StatusColors.default;

            const priorityColor =
              PriorityColors[item.priority?.toLowerCase()] ||
              PriorityColors.default;

            const requestedParts =
              typeof item.requested_parts === "string"
                ? item.requested_parts
                : Array.isArray(item.requested_parts)
                  ? item.requested_parts
                      .map((p) => `${p.qty} × ${p.name}`)
                      .join(", ")
                  : "-";

            return (
              <BTR key={item.id}>
                {/* Action */}
                <TD className={`${widths[0]} text-center`}>
                  <SimpleMenu
                    actions={actions}
                    handleAction={handleAction}
                    id={item}
                    DropClassName="left-0"
                  />
                </TD>

                {/* Status */}
                <TD className={`${widths[1]} text-center`}>
                  <div className="flex flex-col items-center gap-1">
                    <p
                      className={clsx(
                        "inline-block rounded-full px-2 py-1 text-xs font-semibold capitalize",
                        bg,
                        text,
                        ring,
                      )}
                    >
                      {t(`maintenanceRequest.${item.status?.toLowerCase()}`, {
                        defaultValue: item.status,
                      })}
                    </p>
                    <p
                      className={clsx(
                        "inline-block rounded-full px-2 py-1 text-xs font-semibold capitalize",
                        priorityColor.bg,
                        priorityColor.text,
                        priorityColor.ring,
                      )}
                    >
                      {t(`maintenanceRequest.${item.priority?.toLowerCase()}`, {
                        defaultValue: item.priority,
                      })}
                    </p>
                  </div>
                </TD>

                {/* ID */}
                <TD className={`${widths[2]} text-center text-sm`}>
                  {item.id}
                </TD>

                {/* Vehicle */}
                <TD className={`${widths[3]} text-center text-sm`}>
                  <p>
                    {item.vehicle?.tVehicleNo || "-"}{" "}
                    {item.vehicle?.numberPlate}
                  </p>
                  <p>
                    {t("maintenanceRequest.odometer")}:{" "}
                    {Number(item?.maintenanceOdometer).toLocaleString() || "-"}
                  </p>
                </TD>

                {/* Employee */}
                <TD className={`${widths[4]} text-sm`}>
                  <div className="flex flex-col items-center gap-0.5">
                    <p>
                      {" "}
                      <strong>{t("maintenanceRequest.date")}:</strong>{" "}
                      {formatDate(item.request_date) || "-"}
                    </p>
                    <p>
                      {" "}
                      <strong>{t("maintenanceRequest.employee")}:</strong>{" "}
                      {item.employee?.employeeName || "-"}
                    </p>
                    <p>
                      {" "}
                      <strong>{t("maintenanceRequest.workshop")}:</strong>{" "}
                      {item.workshop?.workshop_name || "-"}
                    </p>
                  </div>
                </TD>

                {/* Issue Type */}
                <TD className={`${widths[6]} text-sm`}>
                  {item?.issueType?.length ? (
                    <ul className="list-disc pl-4">
                      {item.issueType.map((it) => (
                        <li key={it.id}>
                          {it.name} ({it.code})
                        </li>
                      ))}
                    </ul>
                  ) : (
                    "-"
                  )}
                </TD>

                {/* Requested Parts */}
                <TD className={`${widths[6]} text-sm`}>
                  {requestedParts ? (
                    <ul className="list-disc pl-4">
                      {requestedParts.split(", ").map((part, index) => (
                        <li key={index}>{part}</li>
                      ))}
                    </ul>
                  ) : (
                    "-"
                  )}
                </TD>

                {/* Estimated Cost */}
                <TD
                  className={`${widths[10]} text-right text-sm font-semibold`}
                >
                  {Number(item.estimated_cost).toLocaleString()}
                </TD>

                {/* Description */}
                <TD className={`${widths[8]} text-wrap text-sm`}>
                  {item.description || "-"}
                </TD>

                {/* Created / Approved */}
                <TD className={`${widths[12]} text-sm`}>
                  <div>{item.cr_by || "-"}</div>
                  <div className="text-xs text-slate-500">
                    {item.app_by || "-"}
                  </div>
                  <div className="text-xs text-slate-500">
                    {item.created_at}
                  </div>
                </TD>
              </BTR>
            );
          })}
        </TBODY>
      </TABLE>
    </div>
  );
}
