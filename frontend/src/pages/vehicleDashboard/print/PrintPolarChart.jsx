import { useTranslation } from "react-i18next";
import { PolarArea } from "react-chartjs-2";
import {
  Chart as ChartJS,
  RadialLinearScale,
  ArcElement,
  Tooltip,
  Legend,
  Title,
} from "chart.js";

ChartJS.register(RadialLinearScale, ArcElement, Tooltip, Legend, Title);

const POLAR_COLORS = [
  "#3b82f6","#ef4444","#10b981","#f59e0b","#a855f7","#14b8a6","#6366f1",
];

export default function PrintPolarChart({ summary = {} }) {
  const { t } = useTranslation("translation", { keyPrefix: "vehicleDashboard" });
  const fields = [
    { label: t("totalIncome"),     value: summary.totalIncome          ?? 0 },
    { label: t("totalExpense"),    value: summary.totalExpense         ?? 0 },
    { label: t("totalProfit"),     value: summary.totalProfit          ?? 0 },
    { label: t("totalLoss"),       value: summary.totalLoss            ?? 0 },
    { label: t("fuelCost"),        value: summary.totalFuelCost        ?? 0 },
    { label: t("maintenanceCost"), value: summary.totalMaintenanceCost ?? 0 },
    { label: t("driverBill"),      value: summary.totalDriverBill      ?? 0 },
  ].filter((f) => f.value > 0);

  if (!fields.length)
    return <p style={{ color: "#9ca3af", fontSize: 12 }}>{t("noData")}</p>;

  const data = {
    labels: fields.map((f) => f.label),
    datasets: [{
          label: t("value"),
      data: fields.map((f) => f.value),
      backgroundColor: fields.map((_, i) => POLAR_COLORS[i % POLAR_COLORS.length] + "99"),
      borderColor:     fields.map((_, i) => POLAR_COLORS[i % POLAR_COLORS.length]),
      borderWidth: 2,
    }],
  };

  const options = {
    responsive: false,           // ← disable responsive sizing
    animation: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: "#111827", font: { size: 10 } },
      },
      title: {
        display: true,
        text: t("financialOverview"),
        color: "#111827",
        font: { size: 14, weight: "700" },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ৳ ${Number(ctx.parsed.r).toLocaleString("en-BD")}`,
        },
      },
    },
    scales: {
      r: {
        ticks: { color: "#111827", backdropColor: "transparent" },
        grid:  { color: "rgba(0,0,0,0.08)" },
        pointLabels: { color: "#111827", font: { size: 10 } },
      },
    },
  };

  return (
    // Fixed-size container — chart will never exceed this box
    <div style={{ width: 400, height: 400, margin: "0 auto" }}>
      <PolarArea
        key="polar-print"
        data={data}
        options={options}
        width={400}    // ← explicit canvas size
        height={400}
      />
    </div>
  );
}
