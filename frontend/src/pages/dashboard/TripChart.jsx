import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import useDarkMode from "@/hooks/useDarkMode.js";
import { useTranslation } from "react-i18next";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

const BAR_COLORS = [
  "#059669",
  "#64748b",
  "#f59e0b",
  "#ef4444",
  "#10b981",
  "#14b8a6",
  "#0f766e",
];

export default function TripChart({ chartData = [], printMode = false }) {
  const [isDarkMode] = useDarkMode();
  const { t } = useTranslation("translation", { keyPrefix: "tripDashboard" });

  const labelKeys = {
    customerbill: "customerBill", supplierbill: "supplierBill",
    driverbill: "driverBill", fuelcost: "fuelCost", netpl: "netPL",
    netprofitloss: "netPL", totalexpense: "totalExpense",
    totalprofit: "totalProfit", totalincome: "totalIncome", totalloss: "totalLoss",
    expense: "expense", profit: "profit", loss: "loss",
    tripbill: "customerBill", projectexpense: "totalExpense",
    maintenancecost: "maintenanceCost", tripcost: "cost", balance: "balance",
    insidefuelqty: "insideFuelQty", insidefuelcost: "insideFuelCost",
    outsidefuelqty: "outsideFuelQty", outsidefuelcost: "outsideFuelCost",
    totalfuelqty: "totalFuelQty", totalfuelcost: "totalFuelCost",
  };
  const translateLabel = (item) => {
    const normalize = (value) =>
      String(value ?? "")
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/[_-]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "");
    const key = labelKeys[normalize(item.key)] || labelKeys[normalize(item.label)];
    return key ? t(key, { defaultValue: item.label }) : item.label;
  };
  const labels = chartData.map(translateLabel);
  const values = chartData.map((d) => d.value);
  const colors = chartData.map((_, i) => BAR_COLORS[i % BAR_COLORS.length]);

  const data = {
    labels,
    datasets: [
      {
        label: t("taka"),
        data: values,
        backgroundColor: colors,
        borderRadius: 8,
      },
    ],
  };

  const options = {
    // KEY FIX: responsive must be false in print mode
    // so canvas renders at the explicit width/height, not 0×0
    responsive: !printMode,
    animation: false, // no animation = canvas ready immediately
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
        position: "bottom",
        labels: { color: isDarkMode && !printMode ? "#f3f4f6" : "#111827" },
      },
      title: {
        display: true,
        text: t("tripFinancialSummary"),
        color: isDarkMode && !printMode ? "#f3f4f6" : "#111827",
        font: { size: 14, weight: "600" },
      },
      tooltip: {
        enabled: !printMode,
        callbacks: {
          label: (ctx) => ` ৳ ${Number(ctx.parsed.y).toLocaleString("en-BD")}`,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: isDarkMode && !printMode ? "#f3f4f6" : "#111827" },
        grid: {
          color:
            isDarkMode && !printMode
              ? "rgba(255,255,255,0.1)"
              : "rgba(0,0,0,0.1)",
        },
      },
      y: {
        ticks: {
          color: isDarkMode && !printMode ? "#f3f4f6" : "#111827",
          callback: (v) => `৳ ${Number(v).toLocaleString("en-BD")}`,
        },
        grid: {
          color:
            isDarkMode && !printMode
              ? "rgba(255,255,255,0.1)"
              : "rgba(0,0,0,0.1)",
        },
      },
    },
  };

  if (!chartData.length)
    return (
      <p className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
        {t("noData")}
      </p>
    );

  return (
    // Fixed pixel size wrapper — this is what prevents the 0×0 canvas error
    <div
      style={{
        width: printMode ? "900px" : "100%",
        height: printMode ? "400px" : "320px",
        position: "relative",
      }}
    >
      <Bar
        key={`${isDarkMode ? "dark" : "light"}-${printMode ? "print" : "screen"}`}
        data={data}
        options={options}
        width={printMode ? 900 : undefined}
        height={printMode ? 400 : undefined}
      />
    </div>
  );
}
