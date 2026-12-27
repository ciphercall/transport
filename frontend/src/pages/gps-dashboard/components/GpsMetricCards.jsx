import { CARD_LABELS } from "../translationLabels";
import useGpsTranslation from "@/pages/gps-dashboard/useGpsTranslation";
// components/GpsMetricCards.jsx

export default function GpsMetricCards({ cards = [] }) {
  const t = useGpsTranslation();
  const unitMap = {
    averageSpeed: t("km/h"),
    maxSpeed: t("km/h"),
    totalGpsKm: t("km"),
    gpsCoveragePercent: "%",
  };

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {cards.map((card) => {
        const unit = unitMap[card.key] ?? "";
        const isZero = card.value === 0;
        return (
          <div
            key={card.key}
            className="rounded-2xl border-[1.5px] dark:border border-emerald-400/70 bg-gradient-to-br from-emerald-400/20 via-teal-300/10 to-emerald-200/5 dark:to-transparent p-5 dark:border-emerald-400/15 dark:from-emerald-400/10 dark:via-teal-400/5"
          >
            <p className="mb-3 text-xs text-gray-700 dark:text-gray-400">
              {t(CARD_LABELS[card.key] ?? card.label)}
            </p>
            <p
              className={`text-2xl font-semibold tabular-nums leading-none ${
                card.key === "gpsCoveragePercent" && isZero
                  ? "text-red-500"
                  : "text-gray-800 dark:text-gray-100"
              }`}
            >
              {card.value}
              {unit && (
                <span className="ml-1 text-sm font-normal text-gray-600 dark:text-gray-400">
                  {unit}
                </span>
              )}
            </p>
            {card.key === "gpsCoveragePercent" && (
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{
                    width: `${Math.min(100, Math.max(0, Number(card.value) || 0))}%`,
                  }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
