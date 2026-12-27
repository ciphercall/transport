import React from "react";

export default function MaintenanceBillPrint({ data = [], filters }) {
  if (!data.length) return null;
  console.log(data);
  const bill = data[0];
  return (
    <div className="">
      {" "}
      {/* Header */}
      <div className="mb-4 text-center">
        <h2 className="text-xl font-bold">Customer Bill</h2>
        <p className="text-xs">Trip Billing রিপোর্ট</p>
      </div>
      {/* Basic Info */}
      <div className="mb-4 grid grid-cols-2 gap-2">
        <p>
          <strong>Customer:</strong> {bill.customerName}
        </p>
        <p>
          <strong>Company:</strong> {bill.companyName}
        </p>
        <p>
          <strong>Trip:</strong> {bill.tripTitle}
        </p>
        <p>
          <strong>Vehicle:</strong> {bill.vehicleNo}
        </p>
        <p>
          <strong>Driver:</strong> {bill.driverName}
        </p>
        <p>
          <strong>Date:</strong> {bill.billDate}
        </p>
        <p>
          <strong>Voucher No:</strong> {bill.voucherNumber}
        </p>
        <p>
          <strong>Status:</strong> {bill.status}
        </p>
      </div>

      {filters?.start_date && filters?.end_date && (
        <p className="text-sm">
          <span className="font-medium">Search Date:</span>{" "}
          {new Date(filters.start_date).toLocaleDateString("en-BD")} to{" "}
          {new Date(filters.end_date).toLocaleDateString("en-BD")}
        </p>
      )}

      {/* Table */}
      <table className="border-black w-full border-collapse border text-sm">
        <thead>
          <tr className="bg-gray-200">
            <th className="border p-2 text-left">SL</th>
            <th className="border p-2 text-left">Head</th>
            <th className="border p-2 text-left">Reference</th>
            <th className="border p-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr key={item.billId}>
              <td className="border p-2">{index + 1}</td>
              <td className="border p-2">{item.headName}</td>
              <td className="border p-2">{item.referenceName}</td>
              <td className="border p-2 text-right">
                {item.amount.toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>

        {/* Footer Total */}
        <tfoot>
          <tr>
            <td colSpan="3" className="border p-2 text-right font-bold">
              Total
            </td>
            <td className="border p-2 text-right font-bold">
              {data
                .reduce((sum, item) => sum + Number(item.amount || 0), 0)
                .toLocaleString()}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
