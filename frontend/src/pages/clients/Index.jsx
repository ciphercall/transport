import NewTable from "@/utils/NewTable.jsx";
import { useTranslation } from "react-i18next";

const headers = [
  { label: "Client", width: "min-w-[150px]" },
  { label: "Opening balance", width: "min-w-[150px]" },
  { label: "Payment received", width: "min-w-[150px]" },
  { label: "Trip bill", width: "min-w-[150px]" },
  { label: "Due bill", width: "min-w-[150px]" },
  { label: "Action", width: "w-[10px]" },
];

const rows = [
  ["John Doe", "john.doe@example.com", "1234567890", "123 Main St", "12345"],
  ["Jane Smith", "jane.smith@example.com", "0987654321", "456 Elm St", "12345"],
];

export default function Index() {
  const { t } = useTranslation();
  return (
    <div className="">
      <NewTable headers={headers} rows={rows} />

      <div class="">
        <p>{t("welcome")}</p>
        <p>{t("language")}</p>
      </div>
    </div>
  );
}
