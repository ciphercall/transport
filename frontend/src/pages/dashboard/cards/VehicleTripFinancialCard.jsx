import Panel from "../panels/Panel.jsx";
import { useTranslation } from "react-i18next";
import VehicleTripPieChart from "@/pages/tp-vehicle/VehicleTripPieChart.jsx";
import VTable from "@/pages/dashboard/VTable.jsx";

export default function VehicleTripFinancialCard({
  vtChart,
  vtTable,
  printMode,
}) {
  const { t } = useTranslation("translation", { keyPrefix: "tripDashboard" });
  return (
    <Panel title={t("sections.vehicleTripFinancial")} icon="📊">
      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[500px_minmax(0,1fr)]">
        <div className="flex min-w-0 justify-center p-3">
          <VehicleTripPieChart
            chartData={vtChart}
            title
            className="w-full max-w-sm"
            printMode={printMode}
          />
        </div>
        <div className="min-w-0 rounded-xl border border-emerald-200/50 dark:border-gray-700">
          <div className="max-h-[500px] overflow-auto scrollbar-thin">
            <VTable data={vtTable} />
          </div>
        </div>
      </div>
    </Panel>
  );
}
