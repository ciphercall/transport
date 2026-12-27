import { useTranslation } from "react-i18next";
import Panel from "@/pages/dashboard/panels/Panel.jsx";
import GlobalCards from "@/pages/dashboard/TripMetricCards.jsx";

export default function FuelsPanel({ fuelCards, loading }) {
  const { t } = useTranslation("translation", { keyPrefix: "tripDashboard" });
  return (
    <Panel
      title={t("sections.fuelsSummary")}
      icon="⛽"
      className="flex flex-col"
      bodyClassName="flex flex-1 flex-col"
      accentBorder="border-amber-200 dark:border-amber-600/20"
      headerGradient="from-amber-50 dark:from-amber-900/20"
    >
      <GlobalCards
        cards={fuelCards}
        loading={loading}
        keepTextTogether
        className="flex-1 auto-rows-fr grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(230px,1fr))]"
      />
    </Panel>
  );
}
