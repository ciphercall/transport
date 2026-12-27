export default function CustomerFooter({ data, selectedColumns }) {
  const total = data.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  return (
    <tr className="border-t">
      <td
        colSpan={selectedColumns.length - 2}
        className="px-4 py-2 text-right font-bold"
      >
        Total:
      </td>
      <td className="px-4 py-2 font-bold">৳{total.toLocaleString()}</td>
    </tr>
  );
}
