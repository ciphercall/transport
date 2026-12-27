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
import { useTranslation } from "react-i18next";
import { sectorLabel } from "@/services/SectorService";

const columnKeys = [
  "action",
  "status",
  "id",
  "companyAndSector",
  "areaName",
  "areaType",
  "geoLocation",
  "latitudeAndLongitude",
  "address",
  "authorization",
];

// Define responsive, balanced column widths
const widths = [
  "w-[8%]", // act
  "w-[4%]", // Status
  "w-[4%]", // ID
  "w-[14%]", // Com & Sec
  "w-[14%]", // Area Name
  "w-[8%]", // Type
  "w-[10%]", // Geo Location
  "w-[10%]", // Lat & Long
  "w-[10%]", // Address
  "w-[10%]", // Auth By
];

export default function AreaInfoTable({ data, handleAction, actions = [] }) {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "settingAreasPage",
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

                {/* Company & Sector */}
                <TD className={`${widths[3]} text-sm`}>
                  <div>
                    {t("company")}: {item.company?.nameEn || "—"}
                  </div>
                  <div>
                    {/* `Name (code)` — sectorCode is read-only (HRM sync). */}
                    {t("sector")}: {sectorLabel(item.sector, "—")}
                  </div>
                </TD>

                {/* Area Name */}
                <TD className={`${widths[4]} text-sm`}>
                  <div>
                    {isBangla
                      ? item.area_name_bn || item.area_name_en || "—"
                      : item.area_name_en || item.area_name_bn || "—"}
                  </div>
                </TD>

                {/* Type */}
                <TD className={`${widths[5]} text-center text-sm`}>
                  {t(item.type, { defaultValue: item.type || "—" })}
                </TD>

                {/* Geo Location */}
                <TD className={`${widths[6]} text-sm`}>
                  <div>
                    {t("division")}: {item.division?.name || "—"}
                  </div>
                  <div>
                    {t("district")}: {item.district?.name || "—"}
                  </div>
                  <div>
                    {t("upazila")}: {item.upazila?.name || "—"}
                  </div>
                </TD>

                {/* Lat & Long */}
                <TD className={`${widths[7]} text-sm`}>
                  <div>
                    {t("latitudeShort")}: {item.latitude || "—"}
                  </div>
                  <div>
                    {t("longitudeShort")}: {item.longitude || "—"}
                  </div>
                </TD>

                {/* Address */}
                <TD className={`${widths[8]} text-sm`}>
                  {item.address || "—"}
                </TD>

                {/* Auth By */}
                <TD className={`${widths[9]} text-center text-sm`}>
                  <div>
                    {t("created")}: {item.cr_by || "—"}
                  </div>
                  <div>
                    {t("approved")}: {item.app_by || "—"}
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
