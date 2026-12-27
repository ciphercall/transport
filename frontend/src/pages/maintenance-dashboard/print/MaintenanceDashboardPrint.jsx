import { forwardRef } from "react";
import GlobalCards from "@/pages/dashboard/GlobalCards.jsx";
import SectionTitle from "@/pages/dashboard/SectionTitle.jsx";
import PrintDetailedSummary from "@/pages/maintenance-dashboard/print/PrintDetailedSummary.jsx";
import MaintenanceCostPolar from "@/pages/maintenance-dashboard/MaintenanceCostPolar.jsx";
import MaintenanceStatusChart from "@/pages/maintenance-dashboard/MaintenanceStatusChart.jsx";
import MaintenancePriorityChart from "@/pages/maintenance-dashboard/MaintenancePriorityChart.jsx";
import PrintMiniTable from "@/pages/maintenance-dashboard/print/PrintMiniTable.jsx";
import PrintRequestVehicleTable from "@/pages/maintenance-dashboard/print/PrintRequestVehicleTable.jsx";
import TopMaintenanceChart from "@/pages/vehicleDashboard/TopMaintenanceChart.jsx";
import PrintJobsTable from "@/pages/maintenance-dashboard/print/PrintJobsTable.jsx";

const fmt = (v) => Number(v ?? 0).toLocaleString("en-BD");

const MaintenanceDashboardPrint = forwardRef(
  ({ selectedReports, reportData, startDate, endDate }, ref) => {
    const summaryCards = reportData?.cards ?? [];
    const summary = reportData?.summary ?? {};
    const requestCards = reportData?.requests?.cards ?? [];
    const priorityWise = reportData?.requests?.priorityWise ?? [];
    const requestVehicleWise = reportData?.requests?.vehicleWise ?? [];
    const jobCards = reportData?.maintenance?.cards ?? [];
    const costBreakdown = reportData?.maintenance?.costBreakdown ?? [];
    const jobStatusWise = reportData?.charts?.jobStatusWise ?? [];
    const requestStatusWise = reportData?.charts?.requestStatusWise ?? [];
    const workshopWise = reportData?.charts?.workshopWise ?? [];
    const mechanicWise = reportData?.charts?.mechanicWise ?? [];
    const topMaintenance = reportData?.topMaintenance ?? [];
    const allJobs = reportData?.data ?? [];

    const sections = [
      {
        key: "summaryCards",
        title: "Summary Cards",
        content: <GlobalCards cards={summaryCards} loading={false} />,
      },
      {
        key: "detailedSummary",
        title: "Detailed Summary",
        content: <PrintDetailedSummary summary={summary} />,
      },
      {
        key: "costPolar",
        title: "Cost Breakdown",
        content: (
          <MaintenanceCostPolar
            breakdown={costBreakdown}
            summary={summary}
            loading={false}
            printMode
          />
        ),
      },
      {
        key: "statusCharts",
        title: "Status Charts",
        content: (
          <MaintenanceStatusChart
            jobStatus={jobStatusWise}
            reqStatus={requestStatusWise}
            loading={false}
            printMode
          />
        ),
      },
      {
        key: "priorityChart",
        title: "Priority Breakdown",
        content: (
          <MaintenancePriorityChart
            data={priorityWise}
            loading={false}
            printMode
          />
        ),
      },
      {
        key: "workshopTable",
        title: "Workshop Summary",
        content: (
          <PrintMiniTable
            title="Workshop"
            data={workshopWise}
            cols={["Workshop", "Jobs", "Cost (৳)"]}
            row={(r) => [r.workshop, r.jobs, fmt(r.cost)]}
          />
        ),
      },
      {
        key: "mechanicTable",
        title: "Mechanic Summary",
        content: (
          <PrintMiniTable
            title="Mechanic"
            data={mechanicWise}
            cols={["Mechanic", "Jobs", "Cost (৳)"]}
            row={(r) => [
              r.mechanic?.replace(/\s*\(.*?\)/, ""),
              r.jobs,
              fmt(r.cost),
            ]}
          />
        ),
      },
      {
        key: "requestVehicleTable",
        title: "Request by Vehicle",
        content: <PrintRequestVehicleTable data={requestVehicleWise} />,
      },
      {
        key: "topMaintenanceChart",
        title: "Top Maintenance Vehicles",
        content: (
          <TopMaintenanceChart
            data={topMaintenance}
            loading={false}
            printMode
          />
        ),
      },
      {
        key: "allJobsTable",
        title: "All Maintenance Jobs",
        content: <PrintJobsTable data={allJobs} />,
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
          padding: "10mm",
          color: "#111827",
        }}
      >
        {/* Global header */}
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
            🔧 Maintenance Dashboard Report
          </h1>
          <p style={{ fontSize: 12, color: "#6b7280", margin: 0 }}>
            Period: {startDate} — {endDate}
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

MaintenanceDashboardPrint.displayName = "MaintenanceDashboardPrint";
export default MaintenanceDashboardPrint;
