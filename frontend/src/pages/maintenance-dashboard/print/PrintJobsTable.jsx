const STATUS_COLORS = {
  completed: { bg: "#d1fae5", text: "#065f46" },
  open:      { bg: "#fef3c7", text: "#92400e" },
  billed:    { bg: "#dbeafe", text: "#1e40af" },
  cancelled: { bg: "#fee2e2", text: "#991b1b" },
};

const PRIORITY_COLORS_BADGE = {
  low:      { bg: "#dcfce7", text: "#166534" },
  medium:   { bg: "#fef3c7", text: "#92400e" },
  high:     { bg: "#fee2e2", text: "#991b1b" },
  critical: { bg: "#f3e8ff", text: "#6b21a8" },
};

export default function PrintJobsTable({ data = [] }) {
  if (!data.length)
    return <p style={{ color: "#9ca3af", fontSize: 12 }}>No jobs data</p>;

  const headers = [
    "#", "Job No", "Vehicle", "Date", "Workshop",
    "Issue Type", "Mechanic", "Priority",
    "Parts (৳)", "Labor (৳)", "Total (৳)", "Status",
  ];

  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
      <thead>
      <tr style={{ background: "#f9fafb" }}>
        {headers.map((h) => (
          <th key={h} style={{
            padding: "5px 8px",
            textAlign: ["Parts (৳)", "Labor (৳)", "Total (৳)"].includes(h) ? "right" : "left",
            fontWeight: 600, color: "#374151",
            borderBottom: "1px solid #e5e7eb",
            whiteSpace: "nowrap", fontSize: 11,
          }}>{h}</th>
        ))}
      </tr>
      </thead>
      <tbody>
      {data.map((j, i) => {
        const status   = STATUS_COLORS[j.status]              ?? STATUS_COLORS.open;
        const priority = PRIORITY_COLORS_BADGE[j.requestPriority] ?? PRIORITY_COLORS_BADGE.low;

        return (
          <tr key={j.jobId ?? i} style={{ borderBottom: "1px solid #f3f4f6" }}>
            {/* # */}
            <td style={{ padding: "4px 8px", color: "#9ca3af" }}>{i + 1}</td>

            {/* Job No */}
            <td style={{ padding: "4px 8px" }}>
              <p style={{ margin: 0, fontWeight: 600, color: "#4f46e5", fontSize: 11 }}>{j.jobNo}</p>
              {j.jobTitle && (
                <p style={{ margin: 0, fontSize: 9, color: "#9ca3af",
                  maxWidth: 90, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {j.jobTitle}
                </p>
              )}
            </td>

            {/* Vehicle */}
            <td style={{ padding: "4px 8px", fontWeight: 500, color: "#111827" }}>{j.vehicleNo}</td>

            {/* Date */}
            <td style={{ padding: "4px 8px", color: "#6b7280", whiteSpace: "nowrap" }}>{j.jobDate}</td>

            {/* Workshop */}
            <td style={{ padding: "4px 8px", color: "#374151",
              maxWidth: 100, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {j.workshopName}
            </td>

            {/* Issue Type */}
            <td style={{ padding: "4px 8px", color: "#374151",
              maxWidth: 100, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {j.issueTypeName}
            </td>

            {/* Mechanic */}
            <td style={{ padding: "4px 8px", color: "#374151",
              maxWidth: 110, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {j.mechanicName?.replace(/\s*\(.*?\)/, "")}
            </td>

            {/* Priority badge */}
            <td style={{ padding: "4px 8px" }}>
                <span style={{
                  background: priority.bg, color: priority.text,
                  fontSize: 9, fontWeight: 600, padding: "2px 6px",
                  borderRadius: 999, textTransform: "capitalize",
                }}>
                  {j.requestPriority}
                </span>
            </td>

            {/* Parts */}
            <td style={{ padding: "4px 8px", textAlign: "right", color: "#7c3aed", fontWeight: 500 }}>
              ৳ {Number(j.partsCost ?? 0).toLocaleString("en-BD")}
            </td>

            {/* Labor */}
            <td style={{ padding: "4px 8px", textAlign: "right", color: "#ea580c", fontWeight: 500 }}>
              ৳ {Number(j.laborCost ?? 0).toLocaleString("en-BD")}
            </td>

            {/* Total */}
            <td style={{ padding: "4px 8px", textAlign: "right", fontWeight: 700, color: "#111827" }}>
              ৳ {Number(j.grandTotal ?? 0).toLocaleString("en-BD")}
            </td>

            {/* Status badge */}
            <td style={{ padding: "4px 8px" }}>
                <span style={{
                  background: status.bg, color: status.text,
                  fontSize: 9, fontWeight: 600, padding: "2px 6px",
                  borderRadius: 999, textTransform: "capitalize",
                }}>
                  {j.status}
                </span>
            </td>
          </tr>
        );
      })}
      </tbody>
    </table>
  );
}