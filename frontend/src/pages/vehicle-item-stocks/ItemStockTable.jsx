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

const columnKeys = [
  "action",
  "status",
  "vehicle",
  "usage_type",
  "quantity",
  "company",
  "product",
  "category",
  "sub_category",
  "child_category",
  "created_approved",
];

const widths = [
  "w-[5%]", // Act
  "w-[7%]", // Status
  "w-[12%]", // Vehicle
  "w-[8%]", // Usage Type
  "w-[8%]", // Quantity
  "w-[12%]", // Company Name
  "w-[10%]", // Product
  "w-[8%]", // Category
  "w-[10%]", // Sub Category
  "w-[10%]", // Child Category
  "w-[10%]", // Created / Approved
];

export default function ItemStockTable({ data, handleAction, actions = [] }) {
  const { t } = useTranslation("translation", { keyPrefix: "itemStocksPage" });
  return (
    <div className="overflow-x-auto rounded-md border border-slate-300 dark:border-slate-700">
      <TABLE>
        <THEAD>
          <HTR>
            {columnKeys.map((col, i) => (
              <TH key={i} className={`${widths[i]} text-center text-sm`}>
                {t(col)}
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
                    {t(
                      item?.status?.toLowerCase() === "inactive"
                        ? "inactive"
                        : item?.status,
                      { defaultValue: item?.status },
                    )}
                  </span>
                </TD>

                {/* vehicle */}
                <TD className={`${widths[5]} text-sm`}>
                  {item?.vehicle?.tVehicleNo || "-"}
                </TD>

                {/* usageType */}
                <TD className={`${widths[2]} text-center text-sm capitalize`}>
                  {item?.usageType}
                </TD>

                {/* quantity */}
                <TD className={`${widths[3]} text-center text-sm`}>
                  {item?.qty}
                </TD>

                {/* company */}
                <TD className={`${widths[4]} text-sm`}>
                  {item?.company?.nameEn || "-"}
                </TD>

                {/* product */}
                <TD className={`${widths[6]} text-center text-sm`}>
                  {item?.product?.productName}
                </TD>

                {/* category */}
                <TD className={`${widths[7]} text-center text-sm capitalize`}>
                  {item?.category?.name}
                </TD>

                {/* subCategory */}
                <TD className={`${widths[8]} text-center text-sm`}>
                  {item?.subCategory?.subCategoryName}
                </TD>

                {/* childCategory */}
                <TD className={`${widths[9]} whitespace-pre-line text-sm`}>
                  {item?.childCategory?.childCategoryName}
                </TD>

                {/* Created / Approved */}
                <TD className={`${widths[10]} text-sm`}>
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
