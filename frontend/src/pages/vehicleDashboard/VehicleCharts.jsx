import { useTranslation } from "react-i18next";
import HorizontalBarChart from "./HorizontalBarChart";
import EmptyState from "./EmptyState";
import ChartCard from "./ChartCard";
import TopMaintenanceChart from "@/pages/vehicleDashboard/TopMaintenanceChart.jsx";

// ── Top Loss Chart ───────────────────────────────────────────────────────────
function TopLossChart({ data = [], loading }) {
  const { t } = useTranslation("translation", { keyPrefix: "vehicleDashboard" });
  const filtered = data.filter((d) => d.value > 0);
  return (
    <ChartCard
      icon={
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"
          />
        </svg>
      }
      title={t("topLossVehicles")}
      iconColor="#E24B4A"
    >
      {loading ? (
        <EmptyState message={t("loading")} />
      ) : filtered.length === 0 ? (
        <EmptyState message={t("noLossData")} />
      ) : (
        <HorizontalBarChart
          items={filtered}
          labelKey="vehicleNo"
          valueKey="value"
          color="#E24B4A"
          height={Math.max(filtered.length * 44 + 60, 140) + "px"}
        />
      )}
    </ChartCard>
  );
}

// ── Top Profit Chart ─────────────────────────────────────────────────────────
function TopProfitChart({ data = [], loading }) {
  const { t } = useTranslation("translation", { keyPrefix: "vehicleDashboard" });
  const filtered = data.filter((d) => d.value > 0);
  return (
    <ChartCard
      icon={
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
          />
        </svg>
      }
      title={t("topProfitVehicles")}
      iconColor="#1D9E75"
    >
      {loading ? (
        <EmptyState message={t("loading")} />
      ) : filtered.length === 0 ? (
        <EmptyState message={t("noProfitData")} />
      ) : (
        <HorizontalBarChart
          items={filtered}
          labelKey="vehicleNo"
          valueKey="value"
          color="#1D9E75"
          height={Math.max(filtered.length * 44 + 60, 140) + "px"}
        />
      )}
    </ChartCard>
  );
}

// ── Top Expense Chart ────────────────────────────────────────────────────────
function TopExpenseChart({ data = [], loading }) {
  const { t } = useTranslation("translation", { keyPrefix: "vehicleDashboard" });
  const filtered = data.filter((d) => d.value > 0);
  return (
    <ChartCard
      icon={
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z"
          />
        </svg>
      }
      title={t("topExpenseVehicles")}
      iconColor="#BA7517"
    >
      {loading ? (
        <EmptyState message={t("loading")} />
      ) : filtered.length === 0 ? (
        <EmptyState message={t("noExpenseData")} />
      ) : (
        <HorizontalBarChart
          items={filtered}
          labelKey="vehicleNo"
          valueKey="value"
          color="#BA7517"
          height={Math.max(filtered.length * 44 + 60, 140) + "px"}
        />
      )}
    </ChartCard>
  );
}

// ── Top Fuel Chart ───────────────────────────────────────────────────────────
function TopFuelChart({ data = [], loading }) {
  const { t } = useTranslation("translation", { keyPrefix: "vehicleDashboard" });
  const items = data.map((d) => ({ ...d, fuelCost: d.totalFuelCost }));
  const filtered = items.filter((d) => d.fuelCost > 0);
  return (
    <ChartCard
      icon={
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
          />
        </svg>
      }
      title={t("topFuelConsumers")}
      iconColor="#178FD8"
    >
      {loading ? (
        <EmptyState message={t("loading")} />
      ) : filtered.length === 0 ? (
        <EmptyState message={t("noFuelData")} />
      ) : (
        <>
          <div className="mb-2 flex flex-wrap gap-3">
            {filtered.map((d) => (
              <span
                key={d.vehicleNo}
                className="text-xs text-gray-500 dark:text-gray-400"
              >
                {d.vehicleNo} —{" "}
                <span className="font-medium text-gray-700 dark:text-gray-200">
                  {d.totalFuelQty}L
                </span>
              </span>
            ))}
          </div>
          <HorizontalBarChart
            items={filtered}
            labelKey="vehicleNo"
            valueKey="fuelCost"
            color="#178FD8"
            height={Math.max(filtered.length * 44 + 60, 140) + "px"}
          />
        </>
      )}
    </ChartCard>
  );
}

// ── Main export ──────────────────────────────────────────────────────────────
export default function VehicleCharts({ reportData, loading }) {
  const topLoss = reportData?.charts?.topLossVehicles ?? [];
  const topProfit = reportData?.charts?.topProfitVehicles ?? [];
  const topExpense = reportData?.charts?.topExpenseVehicles ?? [];
  const topFuels = reportData?.charts?.topFuels ?? [];
  const topMaintenance = reportData?.topMaintenance ?? [];

  return (
    <div className="space-y-4">
      {/* Loss + Profit */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TopLossChart data={topLoss} loading={loading} />
        <TopProfitChart data={topProfit} loading={loading} />
      </div>

      {/* Expense + Fuel */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <TopExpenseChart data={topExpense} loading={loading} />
        <TopFuelChart data={topFuels} loading={loading} />
        <TopMaintenanceChart loading={loading} data={topMaintenance} />
      </div>
    </div>
  );
}
