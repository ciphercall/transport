export default function CostWiseFooter({ data, selectedColumns }) {
  const totals = data.reduce(
    (acc, item) => {
      acc.labor += Number(item.labor_cost) || 0;
      acc.parts += Number(item.parts_cost) || 0;
      acc.other += Number(item.other_cost) || 0;
      acc.discount += Number(item.discount) || 0;
      acc.tax += Number(item.tax) || 0;
      acc.grand += Number(item.grand_total) || 0;
      return acc;
    },
    {
      labor: 0,
      parts: 0,
      other: 0,
      discount: 0,
      tax: 0,
      grand: 0,
    },
  );

  return (
    <tr className="border-t font-bold">
      {/* Empty cells before totals */}
      <td colSpan={selectedColumns.length - 6} className="px-4 py-2">
        Total:
      </td>

      <td className="px-4 py-2">৳{totals.labor.toLocaleString()}</td>
      <td className="px-4 py-2">৳{totals.parts.toLocaleString()}</td>
      <td className="px-4 py-2">৳{totals.other.toLocaleString()}</td>
      <td className="px-4 py-2">৳{totals.discount.toLocaleString()}</td>
      <td className="px-4 py-2">৳{totals.tax.toLocaleString()}</td>
      <td className="px-4 py-2">৳{totals.grand.toLocaleString()}</td>
    </tr>
  );
}
