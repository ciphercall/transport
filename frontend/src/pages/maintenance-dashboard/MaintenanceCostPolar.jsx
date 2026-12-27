import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { PolarArea } from "react-chartjs-2";
import {
  Chart as ChartJS,
  RadialLinearScale,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import useDarkMode from "@/hooks/useDarkMode";

ChartJS.register(RadialLinearScale, ArcElement, Tooltip, Legend);

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#a855f7",
  "#14b8a6",
];

export default function MaintenanceCostPolar({
  breakdown = [],
  summary = {},
  loading,
  printMode = false,
}) {
  const { t, i18n } = useTranslation("translation", { keyPrefix: "maintenanceDashboard" });
  const language = i18n.language;
  const [isDarkMode] = useDarkMode();
  const dark = printMode ? false : isDarkMode;
  const textColor = printMode ? "#111827" : isDarkMode ? "#f3f4f6" : "#111827";
  const gridColor = dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)";
  const bgColor = dark ? "#1f2937" : "#ffffff";
  const border = dark ? "#374151" : "#e5e7eb";

  const filtered = breakdown.filter((d) => d.value > 0);
  const labelKeys = {
    laborcost: "laborCost", labor: "laborCost",
    partscost: "partsCost", parts: "partsCost",
    othercost: "otherCost", other: "otherCost",
    discount: "discount", totalcost: "totalCost",
  };
  const translateLabel = (item) => {
    const normalized = String(item?.key || item?.label || "")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/[_-]/g, " ")
      .replace(/\s+/g, " ")
      .trim().toLowerCase().replace(/[^a-z0-9]/g, "");
    const key = labelKeys[normalized];
    return key ? t(key, { defaultValue: item.label }) : item.label;
  };

  const data = useMemo(
    () => ({
      labels: filtered.map(translateLabel),
      datasets: [
        {
          label: t("cost"),
          data: filtered.map((d) => d.value),
          backgroundColor: filtered.map(
            (_, i) => COLORS[i % COLORS.length] + "99",
          ),
          borderColor: filtered.map((_, i) => COLORS[i % COLORS.length]),
          borderWidth: 2,
        },
      ],
    }),
    [dark, JSON.stringify(filtered), language],
  );

  const options = useMemo(
    () => ({
      responsive: printMode ? false : true,
      maintainAspectRatio: printMode ? false : true,
      animation: printMode ? false : {},
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: textColor, padding: 10, font: { size: 10 } },
        },
        title: {
          display: true,
          text: t("costBreakdown"),
          color: textColor,
          font: { size: 14, weight: "600" },
          padding: { bottom: 8 },
        },
        tooltip: {
          titleColor: textColor,
          bodyColor: textColor,
          backgroundColor: bgColor,
          borderColor: border,
          borderWidth: 1,
          callbacks: {
            label: (c) => ` ৳ ${Number(c.parsed.r).toLocaleString("en-BD")}`,
          },
        },
      },
      scales: {
        r: {
          ticks: {
            color: textColor,
            backdropColor: "transparent",
            font: { size: 9 },
          },
          grid: { color: gridColor },
          pointLabels: { color: textColor },
        },
      },
    }),
    [dark, printMode, language],
  );

  const stats = [
    {
      label: t("totalCost"),
      value: summary.totalMaintenanceCost ?? 0,
      color: "#2563eb",
    },
    { label: t("parts"), value: summary.totalPartsCost ?? 0, color: "#059669" },
    { label: t("labor"), value: summary.totalLaborCost ?? 0, color: "#d97706" },
    { label: t("avgJob"), value: summary.averageJobCost ?? 0, color: "#7c3aed" },
  ];

  // ── print layout ──────────────────────────────────────────────────────────
  if (printMode) {
    return (
      <div style={{ width: "100%" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4,1fr)",
            gap: 8,
            marginBottom: 16,
          }}
        >
          {stats.map((s) => (
            <div
              key={s.label}
              style={{
                background: "#f9fafb",
                borderRadius: 6,
                padding: "6px 10px",
                border: "1px solid #e5e7eb",
              }}
            >
              <p
                style={{
                  fontSize: 9,
                  fontWeight: 700,
                  color: "#9ca3af",
                  textTransform: "uppercase",
                  letterSpacing: 1,
                  margin: "0 0 2px",
                }}
              >
                {s.label}
              </p>
              <p
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: s.color,
                  margin: 0,
                }}
              >
                ৳ {Number(s.value).toLocaleString("en-BD")}
              </p>
            </div>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p style={{ color: "#9ca3af", fontSize: 12 }}>{t("noData")}</p>
        ) : (
          <div
            style={{
              width: 360,
              height: 360,
              margin: "0 auto",
              display: "block",
            }}
          >
            <PolarArea
              key={`cost-polar-print-${language}`}
              data={data}
              options={options}
              width={360}
              height={360}
            />
          </div>
        )}
      </div>
    );
  }

  // ── screen layout ─────────────────────────────────────────────────────────
  return (
    <div className="rounded-xl border bg-gradient-to-br from-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      <div className="mb-3 grid grid-cols-2 gap-2">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-lg bg-gray-50 px-2 py-1.5 dark:bg-gray-800/60"
          >
            <p className="text-[9px] font-semibold uppercase tracking-widest text-gray-400">
              {s.label}
            </p>
            <p className="text-sm font-bold" style={{ color: s.color }}>
              ৳ {Number(s.value).toLocaleString("en-BD")}
            </p>
          </div>
        ))}
      </div>
      {filtered.length === 0 || loading ? (
        <div className="flex h-48 items-center justify-center text-sm text-gray-400">
          {loading ? t("loading") : t("noData")}
        </div>
      ) : (
        <PolarArea key={`cost-polar-${dark}-${language}`} data={data} options={options} />
      )}
    </div>
  );
}
