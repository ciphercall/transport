import Button from "../Button";
import CSVClass from "./CSVClass";
import { useTranslation } from "react-i18next";

/**
 * CSV export button.
 *
 * `columns` is optional but recommended: pass `[{ key, label, value? }]` (or
 * plain keys) so the exported file has friendly headers and a stable order
 * instead of whatever machine keys the first row happens to carry.
 */
const ExportCSV = ({ data = [], label, columns = null, filename = "export" }) => {
  const { t } = useTranslation();

  function onExport(arr) {
    if (!Array.isArray(arr) || arr.length === 0) {
      return;
    }

    const csvDriver = new CSVClass();
    csvDriver.download(arr, { columns, filename });
  }

  return (
    <Button
      className="btn-sm btn-info text-black my-2"
      onClick={() => onExport(data)}
    >
      {label || t("tripExpenses.export", { defaultValue: "Export" })}
    </Button>
  );
};

export default ExportCSV;
