import {
  TABLE,
  THEAD,
  TH,
  BTR,
  HTR,
  TBODY,
  TD,
} from "@/components/ui/newTable/TableUi.jsx";
import SimpleMenu from "@/pages/Trips/model/Menu";

export default function NewTable({
  headers = [],
  rows = [],
  actions = [],
  handleAction,
}) {
  return (
    <TABLE>
      {/* ---------- TABLE HEADER ---------- */}
      <THEAD>
        <HTR>
          {headers.map((header, index) => (
            <TH key={index} className={header.width || "min-w-[150px]"}>
              {header.label}
            </TH>
          ))}
        </HTR>
      </THEAD>

      {/* ---------- TABLE BODY ---------- */}
      <TBODY>
        {rows.map((row, rowIndex) => (
          <BTR
            key={rowIndex}
            className="transition-colors duration-150 hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            {headers.some(
              (header) => header.label && header.label.toLowerCase() === "act",
            ) && (
              <TD
                className={
                  headers.length === headers.find((header) => header.action)
                    ? headers.find((header) => header.action).width
                    : ""
                }
              >
                <SimpleMenu
                  id={row[1]}
                  actions={actions}
                  handleAction={handleAction}
                  DropClassName="left-0 w-[140px] top-[110%] z-[99]"
                />
              </TD>
            )}

            {row.map((cell, cellIndex) => (
              <TD
                key={cellIndex}
                className={headers[cellIndex]?.width || "min-w-[150px]"}
              >
                {cell}
              </TD>
            ))}
          </BTR>
        ))}
      </TBODY>
    </TABLE>
  );
}
