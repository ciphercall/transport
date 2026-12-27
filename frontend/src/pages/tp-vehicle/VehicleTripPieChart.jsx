import React, { useMemo } from "react";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, Title } from "chart.js";
import useDarkMode from "@/hooks/useDarkMode";
import clsx from "clsx";
import { useTranslation } from "react-i18next";

ChartJS.register(ArcElement, Tooltip, Legend, Title);

const SLICE_COLORS = [
  "#3b82f6",
  "#a855f7",
  "#f59e0b",
  "#ef4444",
  "#10b981",
  "#6366f1",
  "#14b8a6",
];

export default function VehicleTripPieChart({
  title = false,
  className,
  chartData = [],
  printMode = false, // ← new prop
}) {
  const [isDarkMode] = useDarkMode();
  const { t } = useTranslation("translation", { keyPrefix: "tripDashboard" });

  const translateLabel = (label, key) => {
    const keyByLabel = {
      "Customer Bill": "customerBill",
      "Supplier Bill": "supplierBill",
      "Driver Bill": "driverBill",
      "Fuel Cost": "fuelCost",
      "Net P/L": "netPL",
      "Total Expense": "expense",
      "Total Profit": "profit",
      "Total Loss": "loss",
      "Trip Bill": "customerBill",
      "Project Expense": "totalExpense",
      "Maintenance Cost": "maintenanceCost",
      "Trip Cost": "cost",
      Balance: "balance",
      "Inside Fuel Qty": "insideFuelQty",
      "Inside Fuel Cost": "insideFuelCost",
      "Outside Fuel Qty": "outsideFuelQty",
      "Outside Fuel Cost": "outsideFuelCost",
      "Total Fuel Qty": "totalFuelQty",
      "Total Fuel Cost": "totalFuelCost",
    };
    const normalize = (value) =>
      String(value ?? "")
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/[_-]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
    const normalizedKey = normalize(key);
    const normalizedLabel = normalize(label);
    const matchedKey = Object.entries(keyByLabel).find(
      ([name]) => name.toLowerCase() === normalizedLabel,
    )?.[1];
    const translationKey = matchedKey || {
      "customer bill": "customerBill",
      "supplier bill": "supplierBill",
      "driver bill": "driverBill",
      "fuel cost": "fuelCost",
      "net p/l": "netPL",
      "total expense": "totalExpense",
      "total profit": "totalProfit",
      "total loss": "totalLoss",
      "trip bill": "customerBill",
      "project expense": "totalExpense",
      "maintenance cost": "maintenanceCost",
      "trip cost": "cost",
      balance: "balance",
      "inside fuel qty": "insideFuelQty",
      "inside fuel cost": "insideFuelCost",
      "outside fuel qty": "outsideFuelQty",
      "outside fuel cost": "outsideFuelCost",
      "total fuel qty": "totalFuelQty",
      "total fuel cost": "totalFuelCost",
    }[normalizedKey] || {
      "customer bill": "customerBill",
      "supplier bill": "supplierBill",
      "driver bill": "driverBill",
      "fuel cost": "fuelCost",
      "net p/l": "netPL",
    }[normalizedLabel];
    return translationKey ? t(translationKey, { defaultValue: label }) : label;
  };

  // In printMode always force light colours regardless of theme
  const dark = printMode ? false : isDarkMode;

  const textColor = dark ? "#f3f4f6" : "#111827";
  const subTextColor = dark ? "#d1d5db" : "#374151";
  const bgColor = dark ? "#1f2937" : "#ffffff";
  const borderColor = dark ? "#374151" : "#e5e7eb";
  const sliceBorder = dark ? "#1f2937" : "#ffffff";

  const filtered = chartData.filter((d) => d.value > 0);
  const isEmpty = filtered.length === 0;

  const data = useMemo(
    () => ({
      labels: filtered.map((d) => translateLabel(d.label, d.key)),
      datasets: [
        {
          label: t("taka"),
          data: filtered.map((d) => d.value),
          backgroundColor: filtered.map(
            (_, i) => SLICE_COLORS[i % SLICE_COLORS.length],
          ),
          borderColor: sliceBorder,
          borderWidth: 2,
        },
      ],
    }),
    [filtered, sliceBorder, t],
  );

  const options = useMemo(
    () => ({
      responsive: true,
      animation: printMode ? false : {}, // ← disable animation in print
      plugins: {
        legend: {
          display: title,
          position: "bottom",
          labels: {
            color: textColor,
            padding: 12,
            font: { size: 11 },
            generateLabels: (chart) =>
              chart.data.labels.map((label, i) => ({
                text: `${label}  ৳ ${Number(
                  chart.data.datasets[0].data[i],
                ).toLocaleString("en-BD")}`,
                fillStyle: chart.data.datasets[0].backgroundColor[i],
                strokeStyle: sliceBorder,
                fontColor: textColor,
                lineWidth: 1,
                index: i,
                hidden: false,
              })),
          },
        },
        title: {
          display: title,
          text: t("sections.vehicleTripFinancial"),
          color: textColor,
          font: { size: 16, weight: "600" },
          padding: { bottom: 12 },
        },
        tooltip: {
          titleColor: textColor,
          bodyColor: subTextColor,
          backgroundColor: bgColor,
          borderColor: borderColor,
          borderWidth: 1,
          callbacks: {
            label: (ctx) => {
              const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
              const pct =
                total > 0 ? ((ctx.parsed / total) * 100).toFixed(1) : 0;
              return ` ৳ ${Number(ctx.parsed).toLocaleString("en-BD")}  (${pct}%)`;
            },
          },
        },
      },
    }),
    [
      title,
      textColor,
      subTextColor,
      bgColor,
      borderColor,
      printMode,
      sliceBorder,
      t,
    ],
  );

  return (
    <div className={clsx("rounded bg-transparent p-2", className)}>
        {isEmpty ? (
        <div
          style={{ color: printMode ? "#9ca3af" : undefined }}
          className="flex h-20 items-center justify-center text-sm text-gray-400 dark:text-gray-500"
        >
          {t("noData")}
        </div>
      ) : (
        <Pie
          key={`pie-${dark ? "dark" : "light"}`}
          data={data}
          options={options}
        />
      )}
    </div>
  );
}
