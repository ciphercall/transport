import NewTable from "@/utils/NewTable.jsx";

const headers = [
  { label: "Name", width: "min-w-[150px]" },
  { label: "Email", width: "min-w-[150px]" },
  { label: "Phone", width: "min-w-[150px]" },
  { label: "Address", width: "min-w-[150px]" },
  { label: "Action", width: "w-[10px]" },
];

const rows = [
  ["John Doe", "john.doe@example.com", "1234567890", "123 Main St"],
  ["Jane Smith", "jane.smith@example.com", "0987654321", "456 Elm St"],
  ["Jane Smith", "jane.smith@example.com", "0987654321", "456 Elm St"],
  ["Jane Smith", "jane.smith@example.com", "0987654321", "456 Elm St"],
  ["Jane Smith", "jane.smith@example.com", "0987654321", "456 Elm St"],
];

export default function ClientsInfoTable() {
  return (
    <div className="">
      <NewTable headers={headers} rows={rows} />
    </div>
  );
}
