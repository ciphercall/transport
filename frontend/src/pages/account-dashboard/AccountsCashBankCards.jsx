import { useTranslation } from "react-i18next";
import GlobalCards from "@/pages/dashboard/GlobalCards.jsx";

export default function AccountsCashBankCards({ cards = [], loading }) {
  const { t } = useTranslation("translation", { keyPrefix: "accountDashboard" });
  const display = cards.length > 0 ? cards : Array(3).fill(null);
  return (
    <div className="rounded-xl border bg-gradient-to-br from-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      <h2 className="mb-3 text-sm font-semibold text-gray-800 dark:text-gray-100 sm:text-base">
        🏦 {t("cashBank")}
      </h2>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
        <div>
          <GlobalCards className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1"  cards={display} loading={loading} />
        </div>
      </div>
    </div>
  );
}
