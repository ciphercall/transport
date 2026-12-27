const fmt = (v) => Number(v ?? 0).toLocaleString("en-BD");

export default function PrintDetailedSummary({ summary = {} }) {
  const items = [
    { label: "Total Requests", value: summary.totalRequests, color: "#2563eb" },
    { label: "Total Jobs", value: summary.totalJobs, color: "#7c3aed" },
    { label: "Workshops", value: summary.totalWorkshops, color: "#0d9488" },
    { label: "Issue Types", value: summary.totalIssueTypes, color: "#d97706" },
    { label: "Mechanics", value: summary.totalMechanics, color: "#4f46e5" },
    { label: "Labor Cost", value: summary.totalLaborCost, color: "#ea580c" },
    { label: "Parts Cost", value: summary.totalPartsCost, color: "#059669" },
    { label: "Other Cost", value: summary.totalOtherCost, color: "#0891b2" },
    { label: "Discount", value: summary.totalDiscount, color: "#16a34a" },
    { label: "Tax", value: summary.totalTax, color: "#dc2626" },
    {
      label: "Total Cost",
      value: summary.totalMaintenanceCost,
      color: "#e11d48",
    },
    { label: "Avg Job Cost", value: summary.averageJobCost, color: "#0284c7" },
  ];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: 8,
        marginBottom: 8,
      }}
    >
      {items.map((s) => (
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
            style={{ fontSize: 13, fontWeight: 700, color: s.color, margin: 0 }}
          >
            {fmt(s.value)}
          </p>
        </div>
      ))}
    </div>
  );
}
