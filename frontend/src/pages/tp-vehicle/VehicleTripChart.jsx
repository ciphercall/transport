import React, { useEffect, useState } from "react";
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
import useDarkMode from "@/hooks/useDarkMode";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

export default function VehicleTripChart() {
  const [isDarkMode] = useDarkMode();

  const vehicleData = {
    ownership: "Own",
    numberPlate: "DHK-5496",
    driver: "Salim Hossain (01714078743)",
    helper: "Sohan (01714078743)",
    vehicleType: "Jeep",
    vehicleSize: "7 Feet",
    vehicleCC: 1500,
  };

  const financeData = {
    tripBill: 2242424,
    projectExpense: 1054000,
    maintenanceCost: 2020440,
    tripCost: 2545464,
    fuelCost: 1120000,
    driverBill: 1227477,
    balance: 1986760,
  };

  const chartData = {
    labels: [
      "Trip Bill",
      "Project Expense",
      "Maintenance Cost",
      "Trip Cost",
      "Fuel Cost",
      "Driver Bill",
      "Balance",
    ],
    datasets: [
      {
        label: "Taka (৳)",
        data: Object.values(financeData),
        backgroundColor: [
          "#3b82f6",
          "#a855f7",
          "#f59e0b",
          "#ef4444",
          "#10b981",
          "#6b7280",
          "#14b8a6",
        ],
        borderRadius: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: isDarkMode ? "#f3f4f6" : "#111827" },
      },
      title: {
        display: true,
        text: "Vehicle Trip Financial Summary",
        color: isDarkMode ? "#f3f4f6" : "#111827",
        font: { size: 18, weight: "600" },
      },
      tooltip: {
        enabled: true,
        titleColor: isDarkMode ? "#f3f4f6" : "#111827",
        bodyColor: isDarkMode ? "#f3f4f6" : "#111827",
        backgroundColor: isDarkMode ? "#1f2937" : "#ffffff",
      },
    },
    scales: {
      x: {
        ticks: { color: isDarkMode ? "#f3f4f6" : "#111827" },
        grid: {
          color: isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)",
        },
      },
      y: {
        ticks: { color: isDarkMode ? "#f3f4f6" : "#111827" },
        grid: {
          color: isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)",
        },
      },
    },
  };

  return (
    <div className="flex w-full flex-col gap-6 rounded-2xl p-6 shadow-lg md:w-[60rem]">
      <h2 className="text-center text-xl font-semibold text-teal-400">
        Vehicle Info
      </h2>

      <div className="space-y-1 text-sm">
        <p>
          <span className="font-semibold">Ownership:</span>{" "}
          {vehicleData.ownership}
        </p>
        <p>
          <span className="font-semibold">Number Plate:</span>{" "}
          {vehicleData.numberPlate}
        </p>
        <p>
          <span className="font-semibold">Driver:</span> {vehicleData.driver}
        </p>
        <p>
          <span className="font-semibold">Helper:</span> {vehicleData.helper}
        </p>
        <p>
          <span className="font-semibold">Type:</span> {vehicleData.vehicleType}
        </p>
        <p>
          <span className="font-semibold">Size:</span> {vehicleData.vehicleSize}
        </p>
        <p>
          <span className="font-semibold">CC:</span> {vehicleData.vehicleCC}
        </p>
      </div>

      {/* ✅ Force re-render of chart when dark mode changes */}
      <div className="rounded bg-transparent p-4">
        <Bar
          key={isDarkMode ? "dark" : "light"}
          data={chartData}
          options={chartOptions}
        />
      </div>
    </div>
  );
}
