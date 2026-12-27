export default function PrintMiniTable({ title, data = [], cols = [], row }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <h3
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: "#374151",
          marginBottom: 6,
        }}
      >
        {title}
      </h3>
      <table
        style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}
      >
        <thead>
          <tr style={{ background: "#f9fafb" }}>
            {cols.map((c) => (
              <th
                key={c}
                style={{
                  padding: "5px 8px",
                  textAlign: "left",
                  fontWeight: 600,
                  color: "#374151",
                  borderBottom: "1px solid #e5e7eb",
                }}
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={cols.length}
                style={{
                  padding: "8px",
                  color: "#9ca3af",
                  textAlign: "center",
                }}
              >
                No data
              </td>
            </tr>
          ) : (
            data?.map((r, i) => {
              const cells = row(r);
              return (
                <tr key={i} style={{ borderBottom: "1px solid #f3f4f6" }}>
                  {cells.map((c, j) => (
                    <td
                      key={j}
                      style={{
                        padding: "4px 8px",
                        color:
                          j === 0 ? "#374151" : j === 1 ? "#7c3aed" : "#2563eb",
                        fontWeight: j === 0 ? 400 : 600,
                        textAlign: j === 1 ? "center" : "left",
                      }}
                    >
                      {c}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
