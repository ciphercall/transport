import { useTranslation } from "react-i18next";
import Panel from "@/pages/dashboard/panels/Panel.jsx";
import GlobalCards from "@/pages/dashboard/TripMetricCards.jsx";
import SummaryBadge from "@/pages/dashboard/SummaryBadge.jsx";

export default function MaintenancePanel({
  maintenanceCards,
  maintenanceTotals,
  loading,
}) {
  const { t } = useTranslation("translation", { keyPrefix: "tripDashboard" });
  return (
    <Panel
      title={t("sections.maintenance")}
      icon="🔧"
      accentBorder="border-teal-200 dark:border-teal-600/20"
      headerGradient="from-teal-50 dark:from-teal-900/20"
    >
      <div>
        <GlobalCards cards={maintenanceCards} loading={loading} />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <SummaryBadge
          label={t("totalJobs")}
          value={maintenanceTotals.totalJobs}
          colorScheme="teal"
          currency={false}
        />
      </div>
    </Panel>
  );
}
