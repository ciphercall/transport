import { useState, useRef, useEffect } from "react";
import Card from "@/pages/Trips/Card.jsx";
import { useTranslation } from "react-i18next";

const STATUS_STYLES = {
  open: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
  completed:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  valid: "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300",
  default: "bg-gray-100 text-gray-800 dark:bg-gray-500/20 dark:text-gray-300",
};

const PRIORITY_STYLES = {
  high: "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300",
  medium:
    "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
  low: "bg-gray-100 text-gray-800 dark:bg-gray-500/20 dark:text-gray-300",
  default: "bg-gray-100 text-gray-800 dark:bg-gray-500/20 dark:text-gray-300",
};

function Badge({ value, styles }) {
  const { t } = useTranslation();
  if (!value) return <span className="text-gray-400">-</span>;
  const cls = styles[value.toLowerCase()] || styles.default;
  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${cls}`}
    >
      {t(`maintenanceRequest.${value.toLowerCase()}`, { defaultValue: value })}
    </span>
  );
}

function money(value, language) {
  const num = Number(value);
  if (Number.isNaN(num)) return "-";
  return num.toLocaleString(language === "bn" ? "bn-BD" : "en-BD", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

/**
 * Compact "N parts" trigger that reveals a tooltip on hover (desktop)
 * and also toggles open on tap (touch devices, where :hover is unreliable).
 * Closes on outside click/tap and on Escape.
 */
const TOOLTIP_WIDTH = 256; // px, matches w-64
const TOOLTIP_MAX_HEIGHT = 220; // rough estimate for vertical flip decision

function PartsList({ parts }) {
  const { t, i18n } = useTranslation();
  const valid = (parts || []).filter((p) => p.name);
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState({ x: "left", y: "bottom" });
  const wrapRef = useRef(null);

  const computePlacement = () => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Horizontal: open to the right of the trigger by default,
    // flip to the left if it would overflow the viewport.
    const x = rect.left + TOOLTIP_WIDTH > vw - 12 ? "right" : "left";

    // Vertical: open below by default, flip above if not enough room.
    const y =
      vh - rect.bottom < TOOLTIP_MAX_HEIGHT && rect.top > TOOLTIP_MAX_HEIGHT
        ? "top"
        : "bottom";

    setPlacement({ x, y });
  };

  const openTooltip = () => {
    computePlacement();
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    const handleReposition = () => computePlacement();

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("scroll", handleReposition, true);
    window.addEventListener("resize", handleReposition);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", handleReposition, true);
      window.removeEventListener("resize", handleReposition);
    };
  }, [open]);

  if (valid.length === 0) {
    return (
      <span className="text-gray-400">{t("maintenanceRequest.no_parts")}</span>
    );
  }

  const positionClasses = [
    placement.x === "right" ? "right-0" : "left-0",
    placement.y === "top" ? "bottom-full mb-1" : "top-full mt-1",
  ].join(" ");

  return (
    <div
      className="relative inline-block"
      ref={wrapRef}
      onMouseEnter={openTooltip}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openTooltip())}
        className="rounded-full bg-amber-200 px-2 py-0.5 text-[11px] font-medium text-amber-800 transition-colors hover:bg-amber-300 dark:bg-amber-600/20 dark:text-amber-300 dark:hover:bg-amber-600/30"
      >
        {valid.length}{" "}
        {t(
          valid.length === 1
            ? "maintenanceRequest.part_one"
            : "maintenanceRequest.part_other",
        )}
      </button>

      {open && (
        <div
          className={`absolute z-20 w-64 max-w-[80vw] rounded-lg border bg-white p-3 text-xs shadow-lg dark:border-gray-700 dark:bg-gray-800 ${positionClasses}`}
        >
          <ul className="space-y-1.5">
            {valid.map((p, i) => (
              <li
                key={p.part_id ?? i}
                className="flex items-center justify-between gap-3"
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate">
                    {p.name}
                    {p.unit ? ` (${p.unit})` : ""}
                  </span>
                  <span className="shrink-0 text-gray-400">x{p.qty ?? 1}</span>
                </span>
                <span className="shrink-0 font-medium">
                  {money(p.total_price, i18n.language)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function SectionHeading({ title, count }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <h2 className="text-lg font-semibold">{title}</h2>
      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-500/30 dark:text-gray-300">
        {count}
      </span>
    </div>
  );
}

function EmptyRow({ colSpan, label }) {
  return (
    <tr>
      <td colSpan={colSpan} className="py-6 text-center text-gray-400">
        {label}
      </td>
    </tr>
  );
}

const th =
  "border-b px-1 py-2 text-left font-semibold text-gray-600 dark:text-gray-300 dark:border-gray-600";
const td =
  "border-b px-1 py-2 align-top whitespace-normal break-words dark:border-gray-700";

export default function ViewLast({ data }) {
  const { t, i18n } = useTranslation();
  const { maintenanceInfo = [], requestIssue = [] } = data || {};

  return (
    <Card>
      <div className="space-y-8">
        {/* Maintenance Table */}
        <div>
          <SectionHeading
            title={t("maintenanceRequest.maintenance_info")}
            count={maintenanceInfo.length}
          />

          <div className="rounded-lg border dark:border-gray-700">
            <table className="w-full table-fixed text-xs">
              <colgroup>
                <col className="w-[9%]" />
                <col className="w-[9%]" />
                <col className="w-[11%]" />
                <col className="w-[13%]" />
                <col className="w-[9%]" />
                <col className="w-[11%]" />
                <col className="w-[11%]" />
                <col className="w-[11%]" />
                <col className="w-[8%]" />
                <col className="w-[8%]" />
              </colgroup>
              <thead className="bg-gray-50 dark:bg-gray-500/30">
                <tr>
                  <th className={th}>{t("maintenanceRequest.job_no")}</th>
                  <th className={th}>{t("maintenanceRequest.date")}</th>
                  <th className={th}>{t("maintenanceRequest.issue")}</th>
                  <th className={th}>{t("maintenanceRequest.job_title")}</th>
                  <th className={th}>{t("maintenanceRequest.status")}</th>
                  <th className={th}>{t("maintenanceRequest.workshop")}</th>
                  <th className={th}>{t("maintenanceRequest.mechanic")}</th>
                  <th className={th}>{t("maintenanceRequest.performed_by")}</th>
                  <th className={th}>{t("maintenanceRequest.parts")}</th>
                  <th className={`${th} text-right`}>
                    {t("maintenanceRequest.total")}
                  </th>
                </tr>
              </thead>

              <tbody>
                {maintenanceInfo.length > 0 ? (
                  maintenanceInfo.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-500/10"
                    >
                      <td className={`${td} font-medium`}>{item.job_no}</td>
                      <td className={td}>
                        {item.date
                          ? new Date(item.date).toLocaleDateString(
                              i18n.language === "bn" ? "bn-BD" : "en-GB",
                            )
                          : "-"}
                      </td>
                      <td className={td}>{item.issue_type}</td>
                      <td className={td}>{item.job_title || "-"}</td>
                      <td className={td}>
                        <Badge value={item.status} styles={STATUS_STYLES} />
                      </td>
                      <td className={td}>{item.workshop}</td>
                      <td className={td}>{item.mechanic}</td>
                      <td className={td}>{item.performed_by}</td>
                      <td className={td}>
                        <PartsList parts={item.parts} />
                      </td>
                      <td className={`${td} text-right font-semibold`}>
                        {money(item.grand_total, i18n.language)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <EmptyRow
                    colSpan={10}
                    label={t("maintenanceRequest.no_maintenance_data")}
                  />
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Request Issue Table */}
        <div>
          <SectionHeading
            title={t("maintenanceRequest.request_issue")}
            count={requestIssue.length}
          />

          <div className="rounded-lg border dark:border-gray-700">
            <table className="w-full table-fixed text-xs">
              <colgroup>
                <col className="w-[12%]" />
                <col className="w-[16%]" />
                <col className="w-[12%]" />
                <col className="w-[12%]" />
                <col className="w-[14%]" />
                <col className="w-[12%]" />
                <col className="w-[10%]" />
                <col className="w-[12%]" />
              </colgroup>
              <thead className="bg-gray-50 dark:bg-gray-500/30">
                <tr>
                  <th className={th}>{t("maintenanceRequest.date")}</th>
                  <th className={th}>{t("maintenanceRequest.issue")}</th>
                  <th className={th}>{t("maintenanceRequest.priority")}</th>
                  <th className={th}>{t("maintenanceRequest.status")}</th>
                  <th className={th}>{t("maintenanceRequest.workshop")}</th>
                  <th className={th}>{t("maintenanceRequest.driver")}</th>
                  <th className={th}>{t("maintenanceRequest.parts")}</th>
                  <th className={`${th} text-right`}>
                    {t("maintenanceRequest.estimated_cost")}
                  </th>
                </tr>
              </thead>

              <tbody>
                {requestIssue.length > 0 ? (
                  requestIssue.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-500/10"
                    >
                      <td className={td}>
                        {item.date
                          ? new Date(item.date).toLocaleDateString(
                              i18n.language === "bn" ? "bn-BD" : "en-GB",
                            )
                          : "-"}
                      </td>
                      <td className={td}>{item.issue_type}</td>
                      <td className={td}>
                        <Badge value={item.priority} styles={PRIORITY_STYLES} />
                      </td>
                      <td className={td}>
                        <Badge value={item.status} styles={STATUS_STYLES} />
                      </td>
                      <td className={td}>{item.workshop}</td>
                      <td className={td}>{item.driver || "-"}</td>
                      <td className={td}>
                        <PartsList parts={item.parts} />
                      </td>
                      <td className={`${td} text-right font-semibold`}>
                        {money(item.estimated_cost, i18n.language)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <EmptyRow
                    colSpan={8}
                    label={t("maintenanceRequest.no_request_issues")}
                  />
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Card>
  );
}
