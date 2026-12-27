import { useMemo } from "react";
import Panel from "../panels/Panel.jsx";
import { useTranslation } from "react-i18next";
import { sectorLabel } from "@/services/SectorService.js";
import useSectorCodeMap from "@/hooks/useSectorCodeMap.js";
const fmt = (v) => Number(v ?? 0).toLocaleString("en-BD");

/** Inventory stock row */
function InventoryRow({ row, sectorText }) {
  return (
    <tr className="border-t border-gray-100 hover:bg-gray-50 dark:border-gray-700/50 dark:hover:bg-gray-800/40">
      <td className="px-3 py-2">
        <p className="font-medium text-gray-800 dark:text-gray-100">
          {row.productName}
        </p>
        <p className="text-[10px] text-gray-400">{sectorText(row)}</p>
      </td>
      <td className="px-3 py-2 text-left text-gray-600 dark:text-gray-300">
        {row.closing}
      </td>
      <td className="px-3 py-2 text-left text-orange-600 dark:text-orange-400">
        {row.issueQty}
      </td>
      <td className="px-3 py-2 text-right font-semibold text-blue-600 dark:text-blue-400">
        ৳ {fmt(row.stockValue)}
      </td>
    </tr>
  );
}

export default function InventoryStockCard({ inventoryTable, loading }) {
  const { t } = useTranslation("translation", { keyPrefix: "tripDashboard" });

  // Rows only carry `sectorName` / `sectorId`; the read-only `sectorCode`
  // (HRM sync) is resolved from the sector master when it is missing.
  const needsCodeLookup = useMemo(
    () =>
      (inventoryTable || []).some(
        (row) =>
          (row?.sectorCode ?? row?.sector_code ?? row?.sector?.sectorCode ?? "") ===
            "" && (row?.sectorId ?? row?.sector_id ?? row?.sector?.id) != null,
      ),
    [inventoryTable],
  );
  const { labelFor } = useSectorCodeMap({ enabled: needsCodeLookup });

  const sectorText = (row) => {
    const id = row?.sectorId ?? row?.sector_id ?? row?.sector?.id;
    const name =
      row?.sectorName ??
      row?.sector_name ??
      (typeof row?.sector === "object" ? row?.sector?.name : row?.sector) ??
      "";
    const rowCode =
      row?.sectorCode ?? row?.sector_code ?? row?.sector?.sectorCode;

    // Rows that already carry the read-only code need no master lookup.
    if (rowCode !== null && rowCode !== undefined && rowCode !== "") {
      // `Name (code)` — sectorCode is read-only (HRM sync).
      return sectorLabel({ name, sectorCode: rowCode }, String(name || "—"));
    }

    return labelFor(id, String(name || ""));
  };

  return (
    <Panel title={t("inventoryStockSummary")} icon="📦">
      <div className="max-h-[440px] overflow-auto scrollbar-thin">
        {inventoryTable.length === 0 ? (
          <p className="py-8 text-center text-xs text-gray-400">
            {loading ? t("loading") : t("noInventoryData")}
          </p>
        ) : (
          <table className="w-full min-w-[420px] border-collapse text-xs">
            <thead className="sticky top-0 bg-gray-50 dark:bg-gray-800">
              <tr>
                {[t("product"), t("close"), t("issue"), t("value")].map((h) => (
                  <th
                    key={h}
                    className="px-3 py-2 text-left font-semibold text-gray-600 dark:text-gray-300"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {inventoryTable.map((row, i) => (
                <InventoryRow key={i} row={row} sectorText={sectorText} />
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Panel>
  );
}
