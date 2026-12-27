import { forwardRef } from "react";
import TripsPanel from "@/pages/dashboard/panels/TripsPanel.jsx";
import MaintenancePanel from "@/pages/dashboard/panels/MaintenancePanel.jsx";
import FuelsPanel from "@/pages/dashboard/panels/FuelsPanel.jsx";
import InventoryPanel from "@/pages/dashboard/panels/InventoryPanel.jsx";
import TopCustomersPanel from "@/pages/dashboard/panels/TopCustomersPanel.jsx";
import VehicleTripPieChart from "@/pages/tp-vehicle/VehicleTripPieChart.jsx";
import PrintVTable from "@/pages/dashboard/PrintVTable.jsx";
import PrintInventoryTable from "@/pages/dashboard/PrintInventoryTable.jsx";
import SectionTitle from "@/pages/dashboard/SectionTitle.jsx";
import HeaderCom from "@/components/printing/HeaderCom.jsx";
import { useTranslation } from "react-i18next";

const DashboardPrint = forwardRef(
  (
    {
      selectedReports,
      reportData,
      startDate,
      endDate,
      vtChart,
      vtTable,
      inventoryTable,
    },
    ref,
  ) => {
    const { t } = useTranslation("translation", { keyPrefix: "tripDashboard" });
    const tripCards = reportData?.trips?.cards ?? [];
    const tripFinancial = reportData?.trips?.financialSummary ?? {};
    const tripChartData = reportData?.trips?.financialSummary?.chart ?? [];
    const maintenanceCards = reportData?.maintenance?.cards ?? [];
    const maintenanceTotals = reportData?.maintenance?.totals ?? {};
    const fuelCards = reportData?.fuels?.cards ?? [];
    const inventoryCards = reportData?.inventoryStock?.cards ?? [];
    const topCustomers = reportData?.topCustomers ?? [];

    const sections = [
      {
        key: "trip",
        title: t("reports.trip"),
        content: (
          <TripsPanel
            tripCards={tripCards}
            tripFinancial={tripFinancial}
            tripChartData={tripChartData}
            loading={false}
            printMode
          />
        ),
      },
      {
        key: "maintenance",
        title: t("reports.maintenance"),
        content: (
          <MaintenancePanel
            maintenanceCards={maintenanceCards}
            maintenanceTotals={maintenanceTotals}
            loading={false}
            printMode
          />
        ),
      },
      {
        key: "fuelsSummary",
        title: t("reports.fuelsSummary"),
        content: <FuelsPanel fuelCards={fuelCards} loading={false} printMode />,
      },
      {
        key: "inventoryStock",
        title: t("reports.inventoryStock"),
        content: (
          <InventoryPanel
            inventoryCards={inventoryCards}
            loading={false}
            printMode
          />
        ),
      },
      {
        key: "topCustomers",
        title: t("reports.topCustomers"),
        content: (
          <TopCustomersPanel
            topCustomers={topCustomers}
            loading={false}
            printMode
          />
        ),
      },
      {
        key: "vehicleTripFinancial",
        title: t("reports.vehicleTripFinancial"),
        content: (
          <div>
            {/* Pie chart — fixed light-mode colors for print */}
            <div style={{ maxWidth: 400, margin: "0 auto 8mm" }}>
              <VehicleTripPieChart chartData={vtChart ?? []} title printMode />
            </div>
            {/* Full table */}
            <PrintVTable data={vtTable ?? []} />
          </div>
        ),
      },
      {
        key: "inventoryStockTable",
        title: t("reports.inventoryStockTable"),
        content: <PrintInventoryTable data={inventoryTable ?? []} />,
      },
    ];

    const activeSections = sections.filter((s) =>
      selectedReports.includes(s.key),
    );

    return (
      <div
        ref={ref}
        className="dashboard-print"
        style={{
          backgroundColor: "#ffffff",
          padding: "2mm",
          color: "#111827",
        }}
      >
        {/* Global header */}
        <HeaderCom />
        <div
          style={{
            borderBottom: "2px solid #e5e7eb",
            marginBottom: "6mm",
            paddingBottom: "3mm",
          }}
        >
          <h1
            style={{
              fontSize: 20,
              fontWeight: 700,
              margin: "0 0 2px",
              color: "#111827",
            }}
          >
            {t("printTitle")}
          </h1>
          <p style={{ fontSize: 12, color: "#6b7280", margin: 0 }}>
            {t("period")}: {startDate} — {endDate}
          </p>
        </div>

        {/* All sections flow naturally */}
        {activeSections.map((section) => (
          <div key={section.key} style={{ marginBottom: "5mm" }}>
            <SectionTitle title={section.title} />
            {section.content}
          </div>
        ))}
      </div>
    );
  },
);

DashboardPrint.displayName = "DashboardPrint";
export default DashboardPrint;
