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
import { useTranslation } from "react-i18next";

const widths = [
  "w-[6%]",
  "w-[6%]",
  "w-[8%]",
  "w-[14%]",
  "w-[12%]",
  "w-[10%]",
  "w-[8%]",
  "w-[8%]",
  "w-[8%]",
  "w-[14%]",
  "w-[10%]",
];

export default function IssueTypesTable({ data, handleAction, actions = [] }) {
  const { t } = useTranslation();
  const columns = [
    t("issueTypePage.action"),
    t("issueTypePage.code"),
    t("issueTypePage.name"),
    t("issueTypePage.company"),
    t("issueTypePage.category"),
    t("issueTypePage.description"),
    t("issueTypePage.created_updated_at"),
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

                {/*/!* Status *!/*/}
                {/*<TD className={`${widths[8]} text-center`}>*/}
                {/*  <span*/}
                {/*    className={clsx(*/}
                {/*      "rounded-full px-2 py-1 text-xs font-semibold",*/}
                {/*      item.is_active*/}
                {/*        ? "bg-green-500/50 text-white"*/}
                {/*        : "bg-red-100 text-red-700",*/}
                {/*    )}*/}
                {/*  >*/}
                {/*    {item.is_active ? "Active" : "Inactive"}*/}
                {/*  </span>*/}
                {/*</TD>*/}

                {/* Code */}
                <TD className={`${widths[2]} text-center text-sm`}>
                  {item.code}
                </TD>

                {/* Name */}
                <TD className={`${widths[3]} text-sm`}>{item.name}</TD>

                {/* Company */}
                <TD className={`${widths[4]} text-sm`}>
                  {item.company?.nameEn || "-"}
                </TD>

                {/* Category */}
                <TD className={`${widths[5]} text-center text-sm capitalize`}>
                  {t("issueTypePage." + item.category, { defaultValue: item.category })}
                </TD>

                {/*/!* Severity *!/*/}
                {/*<TD className={`${widths[6]} text-center text-sm`}>*/}
                {/*  {item.severity_default}*/}
                {/*</TD>*/}

                {/*/!* Sort Order *!/*/}
                {/*<TD className={`${widths[7]} text-center text-sm`}>*/}
                {/*  {item.sort_order}*/}
                {/*</TD>*/}

                {/* Description */}
                <TD className={`${widths[9]} text-sm`}>
                  {item.description || "-"}
                </TD>

                {/* Created At */}
                <TD className={`${widths[10]} text-sm`}>
                  {/* {new Date(item.created_at).toLocaleDateString()} */}
                  {formatDate(item.created_at) || "-"}
                </TD>
              </BTR>
            );
          })}
        </TBODY>
      </TABLE>
    </div>
  );
}
