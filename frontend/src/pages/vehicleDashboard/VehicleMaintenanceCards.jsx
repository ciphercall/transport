import { useTranslation } from "react-i18next";
import GlobalCards from "@/pages/dashboard/GlobalCards.jsx";

export default function VehicleMaintenanceCards({ cards = [], loading }) {
  const { t } = useTranslation("translation", {
    keyPrefix: "vehicleDashboard",
  });
  return (
    <div className="hover:moving-border rounded-xl border bg-gradient-to-br from-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      <h2 className="mb-4 text-base font-semibold text-gray-800 dark:text-gray-100">
        🔧 {t("maintenance")}
      </h2>
      <div>
        <GlobalCards
          className="grid-cols-2 sm:grid-cols-3"
          cards={cards}
          loading={loading}
        />
      </div>
    </div>
  );
}
