import { useTranslation } from "react-i18next";
import TripChart from "@/pages/dashboard/TripChart.jsx";
import Panel from "@/pages/dashboard/panels/Panel.jsx";
import GlobalCards from "@/pages/dashboard/TripMetricCards.jsx";

const fmt = (v) => Number(v ?? 0).toLocaleString("en-BD");

function FinancialPill({ label, value, colorClass, icon, backgroundClass }) {
  return (
    <div
      className={`group relative h-full overflow-hidden rounded-xl p-4 text-white shadow-md transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.02] hover:shadow-xl ${backgroundClass}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-2 -top-1 select-none text-5xl opacity-20 transition-transform duration-500 motion-safe:group-hover:rotate-12 motion-reduce:transition-none print:hidden"
      >
        {icon}
      </span>
      <p className="print:text-black relative z-10 text-xs font-medium text-gray-600 dark:text-gray-400">
        {label}
      </p>
      <p
        className={`print:text-black relative z-10 mt-2 whitespace-nowrap text-base font-semibold tabular-nums sm:text-lg ${colorClass}`}
      >
        {value == null ? "—" : `৳ ${fmt(value)}`}
      </p>
    </div>
  );
}

export default function TripsPanel({
  tripCards,
  tripFinancial,
  tripChartData,
  loading,
  printMode = false, // ← add this
}) {
  const { t } = useTranslation("translation", { keyPrefix: "tripDashboard" });
  const financialStats = [
    {
      label: t("customerBill"),
      icon: "🧾",
      value: tripFinancial.customerBill,
      color: "text-green-600  dark:text-green-400",
      background:
        "bg-gradient-to-br from-blue-500/80 via-cyan-400/70 to-indigo-600/80 dark:from-blue-500/60 dark:via-cyan-400/50 dark:to-indigo-600/50",
    },
    {
      label: t("supplierBill"),
      icon: "🏭",
      value: tripFinancial.supplierBill,
      color: "text-orange-600 dark:text-orange-400",
      background:
        "bg-gradient-to-br from-violet-500/80 via-purple-400/70 to-fuchsia-600/80 dark:from-violet-500/60 dark:via-purple-400/50 dark:to-fuchsia-600/50",
    },
    {
      label: t("driverBill"),
      icon: "🚚",
      value: tripFinancial.driverBill,
      color: "text-violet-600 dark:text-violet-400",
      background:
        "bg-gradient-to-br from-emerald-500/80 via-teal-400/70 to-green-600/80 dark:from-emerald-500/60 dark:via-teal-400/50 dark:to-green-600/50",
    },
    {
      label: t("fuelCost"),
      icon: "⛽",
      value: tripFinancial.totalFuelCost,
      color: "text-amber-600  dark:text-amber-400",
      background:
        "bg-gradient-to-br from-amber-500/80 via-orange-400/70 to-red-500/80 dark:from-amber-500/60 dark:via-orange-400/50 dark:to-red-500/50",
    },
    {
      label: t("netPL"),
      icon: "📈",
      value: tripFinancial.netProfitLoss,
      color:
        (tripFinancial.netProfitLoss ?? 0) >= 0
          ? "text-emerald-600 dark:text-emerald-400"
          : "text-rose-600    dark:text-rose-400",
      background:
        "bg-gradient-to-br from-green-500/80 via-emerald-400/70 to-teal-600/80 dark:from-green-500/60 dark:via-emerald-400/50 dark:to-teal-600/50",
    },
  ];

  return (
    <Panel
      title={t("sections.trips")}
      icon="🗺️"
      accentBorder="border-blue-200 dark:border-blue-600/20"
      headerGradient="from-blue-50 dark:from-blue-900/20"
    >
      <GlobalCards cards={tripCards} loading={loading} />

      <div className="mt-5 grid min-w-0 items-stretch gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(260px,0.65fr)]">
        <div className="min-w-0 overflow-x-auto rounded-xl border border-emerald-300/50 bg-white/50 p-3 shadow-sm dark:border-emerald-400/15 dark:bg-gray-800/50">
          <div className="min-w-0">
            <TripChart chartData={tripChartData} printMode={printMode} />
          </div>
        </div>
        <div className="grid min-w-0 auto-rows-fr grid-cols-2 gap-3">
          {financialStats.map((s) => (
            <FinancialPill
              key={s.label}
              label={s.label}
              value={s.value}
              colorClass={s.color}
              icon={s.icon}
              backgroundClass={s.background}
            />
          ))}
        </div>
      </div>
    </Panel>
  );
}
