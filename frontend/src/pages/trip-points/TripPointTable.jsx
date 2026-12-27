import {
  TABLE,
  TBODY,
  HTR,
  THEAD,
  TH,
  TD,
  BTR,
} from "@/components/ui/newTable/TableUi";
import statusColors from "@/utils/statusColors";
import clsx from "clsx";
import SimpleMenu from "../Trips/model/Menu";
import { formatDateTime } from "@/utils/date.js";
import { useTranslation } from "react-i18next";

const columnKeys = [
  "action",
  "status",
  "id",
  "tripTitle",
  "area",
  "pointType",
  "sequence",
  "reachTime",
  "leaveTime",
  "note",
  "authorization",
];

// Define responsive, balanced column widths
const widths = [
  "w-[6%]", // Act
  "w-[8%]", // Status
  "w-[5%]", // ID
  "w-[14%]", // Trip Title
  "w-[16%]", // Area
  "w-[10%]", // Point Type
  "w-[8%]", // Sequence
  "w-[10%]", // Reach Time
  "w-[10%]", // Leave Time
  "w-[10%]", // Note
  "w-[10%]", // Auth By
];

export default function TripPointTable({ data, handleAction, actions = [] }) {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "tripPointsPage",
  });
  const isBangla = i18n.resolvedLanguage?.startsWith("bn");
  return (
    <div className="overflow-x-auto">
      <TABLE>
        <THEAD>
          <HTR>
            {columnKeys.map((column, i) => (
              <TH key={i} className={`${widths[i]} text-center text-sm`}>
                {t(column)}
              </TH>
            ))}
          </HTR>
        </THEAD>

        <TBODY>
          {data?.map((item) => {
            return (
              <BTR key={item.id}>
                {/* Act */}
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
                      statusColors[item.status?.toLowerCase()]?.bg,
                      statusColors[item.status?.toLowerCase()]?.text,
                      statusColors[item.status?.toLowerCase()]?.ring,
                    )}
                  >
                    {t(item.status?.toLowerCase(), {
                      defaultValue: item.status,
                    })}
                  </span>
                </TD>

                {/* ID */}
                <TD className={`${widths[2]} text-center text-sm`}>
                  {item.id}
                </TD>

                {/* Trip */}
                <TD className={`${widths[3]} text-sm`}>
                  <div>
                    [{item.trip?.trip_code}] {item.trip?.tripTitle || "—"}
                  </div>
                </TD>

                {/* Area Name */}
                <TD className={`${widths[4]} text-sm`}>
                  {(isBangla
                    ? item.area?.area_name_bn
                    : item.area?.area_name_en) ||
                    item.area?.area_name_en ||
                    "-"}
                </TD>

                {/* Type */}
                <TD className={`${widths[5]} text-center text-sm`}>
                  {t(item.point_type, { defaultValue: item.point_type || "-" })}
                </TD>

                {/* <TD className={`${widths[6]} text-sm`}>
                  <div>Sequence: {item.loadUnloadSequence}</div>
                  <div>Reach Time: {item.reach_time || "-"}</div>
                  <div>Leave Time: {item.leave_time || "-"}</div>
                </TD> */}

                {/* --- Sequence --- */}
                <TD className={`${widths[5]} text-center text-sm`}>
                  {item.loadUnloadSequence || "-"}
                </TD>

                {/* --- Reach Time --- */}
                <TD className={`${widths[5]} text-center text-sm`}>
                  {formatDateTime(item.reach_time) || "-"}
                </TD>
                {/* --- Leave Time --- */}
                <TD className={`${widths[5]} text-center text-sm`}>
                  {formatDateTime(item.leave_time) || "-"}
                </TD>

                {/* Note */}
                <TD className={`${widths[8]} text-sm`}>{item.note || "—"}</TD>

                {/* Auth By */}
                <TD className={`${widths[9]} text-center text-sm`}>
                  <div>
                    {t("createdShort")}: {item.cr_by}
                  </div>
                  <div>
                    {t("approvedShort")}: {item.app_by || "—"}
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
