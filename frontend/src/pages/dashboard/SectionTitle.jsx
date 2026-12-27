export default function SectionTitle({ title }) {
  return (
    <h2
      style={{
        fontSize: 15,
        fontWeight: 700,
        color: "#1f2937",
        borderBottom: "1px solid #e5e7eb",
        paddingBottom: "2mm",
        marginBottom: "4mm",
        marginTop: 0,
      }}
    >
      {title}
    </h2>
  );
}
