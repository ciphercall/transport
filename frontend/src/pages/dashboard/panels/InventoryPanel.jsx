import { useTranslation } from "react-i18next";
import GlobalCards from "@/pages/dashboard/TripMetricCards.jsx";
import Panel from "@/pages/dashboard/panels/Panel.jsx";

export default function InventoryPanel({ inventoryCards, loading }) {
  const { t } = useTranslation("translation", { keyPrefix: "tripDashboard" });
  return (
    <Panel
      title={t("sections.inventoryStock")}
      icon="📦"
      accentBorder="border-purple-200 dark:border-purple-600/20"
      headerGradient="from-purple-50 dark:from-purple-900/20"
    >
      <div>
        <GlobalCards cards={inventoryCards} loading={loading} />
      </div>
    </Panel>
  );
}
