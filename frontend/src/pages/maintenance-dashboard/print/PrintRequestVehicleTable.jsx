export default function PrintRequestVehicleTable({ data = [] }) {
  if (!data.length)
    return <p style={{ color: "#9ca3af", fontSize: 12 }}>No data</p>;

  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
      <thead>
        <tr style={{ background: "#f9fafb" }}>
          {["#", "Vehicle", "Requests", "Est. Cost (৳)"].map((h) => (
            <th
              key={h}
              style={{
                padding: "6px 10px",
                textAlign: "left",
                fontWeight: 600,
                color: "#374151",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((v, i) => (
          <tr key={v.vehicleId} style={{ borderBottom: "1px solid #f3f4f6" }}>
            <td style={{ padding: "5px 10px", color: "#9ca3af" }}>{i + 1}</td>
            <td
              style={{ padding: "5px 10px", fontWeight: 500, color: "#111827" }}
            >
              {v.vehicleNo}
            </td>
            <td
              style={{
                padding: "5px 10px",
                textAlign: "center",
                fontWeight: 600,
                color: "#7c3aed",
              }}
            >
              {v.requests}
            </td>
            <td
              style={{ padding: "5px 10px", fontWeight: 600, color: "#2563eb" }}
            >
              ৳ {Number(v.estimatedCost).toLocaleString("en-BD")}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
