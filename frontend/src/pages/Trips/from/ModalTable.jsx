import {
  TABLE,
  THEAD,
  HTR,
  TH,
  TBODY,
  TD,
} from "@/components/ui/newTable/TableUi.jsx";
import clsx from "clsx";

export default function ModalTable({ columns, children, total, type, footer, totalColumnIndex = columns.length - 2 }) {
  return (
    <div className={clsx(type !== "settlement" && "h-60 overflow-y-auto")}>
      <TABLE>
        <THEAD className={clsx(type === "settlement" && "bg-gray-600")}>
          <HTR>
            {columns.map((column, i) => (
              <TH key={i}>{column}</TH>
            ))}
          </HTR>
        </THEAD>

        <TBODY>{children}</TBODY>

        {/* ✅ TFOOT */}
        {(footer || (total !== undefined && total !== null)) && (
          <tfoot
            className={clsx(
              type === "settlement"
                ? "sticky bottom-0 bg-gray-600/50"
                : "sticky bottom-0 bg-gray-600",
            )}
          >
            {footer || <HTR>
              <TD
                colSpan={totalColumnIndex}
                className="text-right font-semibold"
              >
                Total
              </TD>
              <TD className="font-bold text-green-600">
                {Number(total || 0).toFixed(2)}
              </TD>
              {columns.length - totalColumnIndex - 1 > 0 && (
                <TD colSpan={columns.length - totalColumnIndex - 1} />
              )}
            </HTR>}
          </tfoot>
        )}
      </TABLE>
    </div>
  );
}
