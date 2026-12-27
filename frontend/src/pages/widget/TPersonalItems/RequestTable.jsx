import {
  TABLE,
  TBODY,
  HTR,
  THEAD,
  TH,
  TD,
  BTR,
} from "@/components/ui/newTable/TableUi";
import clsx from "clsx";
import SimpleMenu from "../Trips/model/Menu";
import StatusColors from "@/utils/statusColors.js";

const columns = [
  "Act",
  "Status",
  "ID",
  "Vehicle",
  "Employee",
  "Workshop",
  "Issue Type",
  "Priority",
  "Request Date",
  "Parts",
  "Est. Cost",
  "Description",
  "Created / Approved",
];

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
  "w-[14%]",
  "w-[12%]",
];

export default function RequestTable({ data, handleAction, actions = [] }) {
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

            const requestedParts =
              typeof item.requested_parts === "string"
                ? item.requested_parts
                : Array.isArray(item.requested_parts)
                  ? item.requested_parts
                      .map((p) => `${p.qty} × ${p.part}`)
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
                  <span
                    className={clsx(
                      "inline-block rounded-full px-2 py-1 text-xs font-semibold capitalize",
                      bg,
                      text,
                      ring,
                    )}
                  >
                    {item.status}
                  </span>
                </TD>

                {/* ID */}
                <TD className={`${widths[2]} text-center text-sm`}>
                  {item.id}
                </TD>

                {/* Vehicle */}
                <TD className={`${widths[3]} text-center text-sm`}>
                  {item.vehicle?.tVehicleNo || "-"} {item.vehicle?.numberPlate}
                </TD>

                {/* Employee */}
                <TD className={`${widths[4]} text-sm`}>
                  {item.employee?.employeeName || "-"}
                </TD>

                {/* Workshop */}
                <TD className={`${widths[5]} text-sm`}>
                  {item.workshop?.workshop_name || "-"}
                </TD>

                {/* Issue Type */}
                <TD className={`${widths[6]} text-center text-sm`}>
                  {item.issue_type}
                </TD>

                {/* Priority */}
                <TD className={`${widths[7]} text-center text-sm capitalize`}>
                  {item.priority}
                </TD>

                {/* Request Date */}
                <TD className={`${widths[8]} text-center text-sm`}>
                  {item.request_date}
                </TD>

                {/* Requested Parts */}
                <TD className={`${widths[9]} whitespace-pre-line text-sm`}>
                  {requestedParts.split(", ").join(",\n")}
                </TD>

                {/* Estimated Cost */}
                <TD
                  className={`${widths[10]} text-right text-sm font-semibold`}
                >
                  {Number(item.estimated_cost).toLocaleString()}
                </TD>

                {/* Description */}
                <TD className={`${widths[11]} text-sm`}>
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
