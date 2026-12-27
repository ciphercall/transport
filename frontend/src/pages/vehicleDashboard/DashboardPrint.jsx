import { forwardRef } from "react";   // ← add this
import SectionTitle from "@/pages/dashboard/SectionTitle.jsx";
import PrintIdleTable from "@/pages/vehicleDashboard/print/PrintIdleTable.jsx";
import PrintInventoryTable from "@/pages/vehicleDashboard/print/PrintInventoryTable.jsx";
import PrintBarSection from "@/pages/vehicleDashboard/print/PrintBarSection.jsx";
import PrintStatusPie from "@/pages/vehicleDashboard/print/PrintStatusPie.jsx";
import PrintPolarChart from "@/pages/vehicleDashboard/print/PrintPolarChart.jsx";
import GlobalCards from "@/pages/dashboard/GlobalCards.jsx";
import HeaderCom from "@/components/printing/HeaderCom.jsx";
import { useTranslation } from "react-i18next";

const VehicleDashboardPrint = forwardRef(
  ({ selectedReports, reportData, startDate, endDate }, ref) => {
    const { t } = useTranslation("translation", { keyPrefix: "vehicleDashboard" });
    const summaryCards = reportData?.cards ?? [];
    const summary = reportData?.summary ?? {};
    const maintenanceCards = reportData?.maintenance?.cards ?? [];
    const fuelCards = reportData?.fuels?.cards ?? [];
    const inventoryCards = reportData?.inventoryStock?.cards ?? [];
    const inventoryTable = reportData?.inventoryStock?.table ?? [];
    const statusWise = reportData?.charts?.vehicleStatusWise ?? [];
    const topLoss = reportData?.charts?.topLossVehicles ?? [];
    const topProfit = reportData?.charts?.topProfitVehicles ?? [];
    const topExpense = reportData?.charts?.topExpenseVehicles ?? [];
    const topFuels = reportData?.charts?.topFuels ?? [];
    const topMaintenance = reportData?.topMaintenance ?? [];
    const idleVehicles = reportData?.idleVehicles ?? [];

    const sections = [
      {
        key: "vehicleCard",
        title: t("reports.vehicleCard"),
        content: <GlobalCards cards={summaryCards} loading={false} />,
      },
      {
        key: "maintenanceCard",
        title: t("reports.maintenanceCard"),
        content: <GlobalCards cards={maintenanceCards} loading={false} />,
      },
      {
        key: "fuelCard",
        title: t("reports.fuelCard"),
        content: <GlobalCards cards={fuelCards} loading={false} />,
      },
      {
        key: "inventoryCard",
        title: t("reports.inventoryCard"),
        content: <GlobalCards cards={inventoryCards} loading={false} />,
      },
      {
        key: "vehicleFinancialChart",
        title: t("financialOverview"),
        content: <PrintPolarChart summary={summary} />,
      },
      {
        key: "vehicleStatusChart",
        title: t("vehicleStatusDistribution"),
        content: <PrintStatusPie data={statusWise} />,
      },
      {
        key: "topLossVehicleChart",
        title: t("topLossVehicles"),
        content: (
          <PrintBarSection
            title={t("topLossVehicles")}
            items={topLoss}
            labelKey="vehicleNo"
            valueKey="value"
            color="#E24B4A"
          />
        ),
      },
      {
        key: "topProfitVehicleChart",
        title: t("topProfitVehicles"),
        content: (
          <PrintBarSection
            title={t("topProfitVehicles")}
            items={topProfit}
            labelKey="vehicleNo"
            valueKey="value"
            color="#1D9E75"
          />
        ),
      },
      {
        key: "topExpenseVehicleChart",
        title: t("topExpenseVehicles"),
        content: (
          <PrintBarSection
            title={t("topExpenseVehicles")}
            items={topExpense}
            labelKey="vehicleNo"
            valueKey="value"
            color="#BA7517"
          />
        ),
      },
      {
        key: "topFuelCustomerChart",
        title: t("topFuelConsumers"),
        content: (
          <PrintBarSection
            title={t("topFuelConsumers")}
            items={topFuels.map((d) => ({ ...d, fuelCost: d.totalFuelCost }))}
            labelKey="vehicleNo"
            valueKey="fuelCost"
            color="#178FD8"
          />
        ),
      },
      {
        key: "topMaintenanceChart",
        title: t("topMaintenanceVehicles"),
        content: (
          <PrintBarSection
            title={t("topMaintenance")}
            items={topMaintenance}
            labelKey="vehicleNo"
            valueKey="value"
            color="#8b5cf6"
          />
        ),
      },
      {
        key: "inventoryStockTable",
        title: t("inventoryStock"),
        content: <PrintInventoryTable data={inventoryTable} />,
      },
      {
        key: "idleVehiclesTable",
        title: t("idleVehicles"),
        content: <PrintIdleTable data={idleVehicles} />,
      },
    ];

    const activeSections = sections.filter((s) =>
      selectedReports.includes(s.key),
    );

    return (
      <div
        ref={ref}
        style={{
          backgroundColor: "#ffffff",
          padding: "2mm",
          color: "#111827",
        }}
      >
        {/* Global header */}
        <div
          style={{
            borderBottom: "2px solid #e5e7eb",
            marginBottom: "4mm",
            paddingBottom: "1.5mm",
          }}
        >
          <HeaderCom/>
          <h1
            style={{
              fontSize: 20,
              fontWeight: 700,
              margin: "0 0 2px",
              color: "#111827",
            }}
          >
            🚛 {t("documentTitle")}
          </h1>
          <p style={{ fontSize: 12, color: "#6b7280", margin: 0 }}>
            {t("period")}: {startDate} — {endDate}
          </p>
        </div>

        {activeSections.map((section) => (
          <div key={section.key} style={{ marginBottom: "8mm" }}>
            <SectionTitle title={section.title} />
            {section.content}
          </div>
        ))}
      </div>
    );
  },
);

VehicleDashboardPrint.displayName = "VehicleDashboardPrint";
export default VehicleDashboardPrint;
