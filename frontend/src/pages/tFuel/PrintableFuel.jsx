// PrintableFuel.jsx
import React, { forwardRef } from "react";

const PrintableFuel = forwardRef(({ data }, ref) => {
  return (
    <div ref={ref} className="text-black bg-white p-6">
      <h2 className="mb-4 text-2xl font-bold text-emerald-600">
        Fuel Issue Details
      </h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Detail label="Voucher No" value={data.issue_voucher} />
        <Detail label="Issue Date" value={data.issue_date} />
        <Detail label="Vehicle No" value={data.vehicle?.tVehicleNo} />
        <Detail label="Quantity" value={data.quantity} />
        <Detail label="Unit Price" value={data.unit_price} />
        <Detail label="Total Cost" value={data.total_cost} />
        <Detail label="Status" value={data.status} />
        <Detail label="Remarks" value={data.remarks} />
        <Detail label="Created By" value={data.cr_by} />
        <Detail label="Approved By" value={data.app_by} />
      </div>
    </div>
  );
});

function Detail({ label, value }) {
  return (
    <div className="flex flex-col">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-lg font-medium text-gray-900 dark:text-gray-50">
        {value || "-"}
      </span>
    </div>
  );
}

export default PrintableFuel;
