import { ICONS } from "./ICONS.jsx";
import { GRADIENTS, FALLBACK_GRADIENTS } from "./GRADIENTS.jsx";
import { useTranslation } from "react-i18next";
import {
  FiActivity,
  FiTruck,
  FiAlertCircle,
  FiCheckCircle,
} from "react-icons/fi";

export default function TripMetricCards({
  cards = [],
  loading = false,
  keepTextTogether = false,
  className = "grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(185px,1fr))]",
}) {
  const { t } = useTranslation("translation", { keyPrefix: "tripDashboard" });
  if (loading && !cards.length)
    return (
      <div aria-label={t("loading")} className={`grid gap-3 ${className}`}>
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-24 animate-pulse rounded-xl bg-emerald-500/10 motion-reduce:animate-none"
          />
        ))}
      </div>
    );
  if (!cards.length)
    return (
      <p className="py-5 text-sm text-gray-600 dark:text-gray-400">
        {t("noData")}
      </p>
    );
  return (
    <div className={`grid gap-3 ${className}`}>
      {cards.map((card, index) => {
        const warning =
          ["cancelled", "stockLow", "outOfStock"].includes(card.key) &&
          Number(card.value) > 0;
        const total = ["totalTrips", "totalFuelCost", "stockValue"].includes(
          card.key,
        );
        const Icon = warning
          ? FiAlertCircle
          : card.key === "totalTrips"
            ? FiTruck
            : ["completedJobs", "delivered", "settled"].includes(card.key)
              ? FiCheckCircle
              : FiActivity;
        const money = /cost|value/i.test(card.key);
        const gradient =
          GRADIENTS[card.key] ??
          FALLBACK_GRADIENTS[index % FALLBACK_GRADIENTS.length];
        return (
          <div
            key={card.key}
            className={`print:border-black print:text-black group relative min-w-0 overflow-hidden rounded-xl p-4 text-white shadow-md transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.02] hover:shadow-xl print:rounded-none print:border print:bg-white print:shadow-none ${warning ? "bg-gradient-to-br from-rose-500/80 via-red-400/70 to-pink-600/80 dark:from-rose-500/60 dark:via-red-400/50 dark:to-pink-600/50" : gradient}`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-2 -top-1 select-none text-5xl opacity-20 transition-transform duration-500 motion-safe:group-hover:rotate-12 motion-reduce:transition-none print:hidden"
            >
              {ICONS[card.key] ?? "📊"}
            </span>
            <div className="relative z-10 mb-3 flex items-start justify-between gap-2">
              <p
                className={`print:text-black text-xs font-semibold leading-5 text-white/80 ${keepTextTogether ? "whitespace-nowrap" : ""}`}
              >
                {t(`cards.${card.key}`, {
                  defaultValue: card.label ?? card.key,
                })}
              </p>
              <Icon
                className={`mt-1 shrink-0 print:hidden ${warning ? "text-red-500" : "text-emerald-600 dark:text-emerald-400"}`}
              />
            </div>
            <p
              className={`relative z-10 ${keepTextTogether ? "whitespace-nowrap text-xl" : money ? "whitespace-nowrap text-xl" : "text-2xl"} print:text-black font-semibold tabular-nums tracking-tight text-white`}
            >
              {card.value == null
                ? "—"
                : `${money ? "৳ " : ""}${Number(card.value).toLocaleString("en-BD")}`}
            </p>
          </div>
        );
      })}
    </div>
  );
}
