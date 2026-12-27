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
import { useTranslation } from "react-i18next";
import { sectorLabel } from "@/services/SectorService.js";

const widths = [
  "w-[6%]",
  "w-[8%]",
  "w-[5%]",
  "w-[10%]",
  "w-[14%]",
  "w-[14%]",
  "w-[14%]",
  "w-[8%]",
  // "w-[10%]",
  // "w-[14%]",
  // "w-[8%]",
  "w-[14%]",
  "w-[12%]",
];

export default function WorkshopTable({ data, handleAction, actions = [] }) {
  const { t } = useTranslation();
  const columns = [
    t("workshopPage.action"), t("workshopPage.status"),
    t("workshopPage.name"), t("workshopPage.type"),
    t("workshopPage.company"), t("workshopPage.sector"),
    t("workshopPage.supplier"), t("workshopPage.address"),
    t("workshopPage.contact"), t("workshopPage.latitude"),
    t("workshopPage.longitude"), t("workshopPage.note"),
    t("workshopPage.created_approved"),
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
                    {t(item?.status?.toLowerCase() === "active" ? "workshopPage.active" : "workshopPage.inactive")}
                  </span>
                </TD>

                {/* workshop_name */}
                <TD className={`${widths[2]} text-center text-sm`}>
                  {item?.workshop_name}
                </TD>

                {/* workshop_type */}
                <TD className={`${widths[3]} text-center text-sm`}>
                  {item?.workshop_type}
                </TD>

                {/* company */}
                <TD className={`${widths[4]} text-sm`}>
                  {item?.company?.nameEn || "-"}
                </TD>

                {/* sector */}
                <TD className={`${widths[5]} text-sm`}>
                  {/* `Name (code)` — sectorCode is read-only (HRM sync). */}
                  {sectorLabel(item?.sector, "-")}
                </TD>

                {/* supplier */}
                <TD className={`${widths[5]} text-sm`}>
                  {item?.partner?.tradeName || "-"}
                </TD>

                {/* address */}
                <TD className={`${widths[10]} text-center text-sm`}>
                  {/* {item?.address} */}
                  <p>
                    <strong>{t("workshopPage.address")}: </strong>
                    {item?.address}
                  </p>
                  <p>
                    <strong>{t("workshopPage.division")}: </strong>
                    {item?.division_name}
                  </p>
                  <p>
                    <strong>{t("workshopPage.district")}: </strong>
                    {item?.district_name}
                  </p>
                  <p>
                    <strong>{t("workshopPage.thana")}: </strong>
                    {item?.thana_name}
                  </p>
                </TD>

                {/* division_name */}
                {/* <TD className={`${widths[7]} text-center text-sm capitalize`}>
                  {item?.division_name}
                </TD> */}

                {/* district_namee */}
                {/* <TD className={`${widths[8]} text-center text-sm`}>
                  {item?.district_name}
                </TD> */}

                {/* thana_name */}
                {/* <TD className={`${widths[9]} whitespace-pre-line text-sm`}>
                  {item?.thana_name}
                </TD> */}

                {/* contact */}
                <TD className={`${widths[10]} text-sm`}>
                  <p>
                    <strong>{t("workshopPage.name")}: </strong>
                    {item?.contact_person}
                  </p>
                  <p>
                    <strong>{t("workshopPage.phone")}: </strong>
                    {item?.contact_phone}
                  </p>
                  <p>
                    <strong>{t("workshopPage.email")}: </strong>
                    {item?.contact_email}
                  </p>
                </TD>

                {/* Latitude */}
                <TD className={`${widths[11]} text-sm`}>
                  {Number(item?.latitude) || "-"}
                </TD>
                {/* Description */}
                <TD className={`${widths[11]} text-sm`}>
                  {Number(item?.longitude) || "-"}
                </TD>
                {/* Description */}
                <TD className={`${widths[11]} text-sm`}>{item?.note || "-"}</TD>

                {/* Created / Approved */}
                <TD className={`${widths[12]} text-sm`}>
                  <div>{item.cr_by || "-"}</div>
                  <div className="text-xs text-slate-500">
                    {item.app_by || "-"}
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
