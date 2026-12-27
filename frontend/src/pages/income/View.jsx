export default function View({ data }) {
  if (!data)
    return <p className="text-center text-gray-500">No data available</p>;

  return (
    <>
      <div className="space-y-2">
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">Trip:</span>
          {/* <span className="font-medium">{data.trip_id}</span> */}
          <span className="font-medium">{data?.trip?.tripTitle}</span>
        </div>
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">Customer:</span>
          <span className="font-medium">
            {data?.customer?.tradeName} ({data?.customer?.dealerCode})
          </span>
        </div>
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">Driver:</span>
          <span className="font-medium">{data?.employee?.employeeName}</span>
        </div>
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">Vehicle:</span>
          <span className="font-medium">{data?.vehicle?.tVehicleNo}</span>
        </div>
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">Voucher No:</span>
          <span className="font-medium">৳ {data.voucher_number}</span>
        </div>
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">Income Date:</span>
          <span className="font-medium">৳ {data.income_date}</span>
        </div>
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">Income Head:</span>
          <span className="font-medium">{data?.incomeHead?.name}</span>
        </div>
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">Income Amount:</span>
          <span className="font-medium">৳ {data.income_amount}</span>
        </div>
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">Payment Head:</span>
          <span className="capitalize">{data?.bank?.bankName}</span>
        </div>
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">Payment Method:</span>
          <span className="capitalize">{data.payment_method}</span>
        </div>
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">Note:</span>
          <span className="capitalize">{data.note}</span>
        </div>
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">Status:</span>
          <span
            className={`rounded-full px-2 py-1 text-sm font-semibold ${
              data.status === "pending"
                ? "bg-yellow-600 text-yellow-100"
                : "bg-green-600 text-green-100"
            }`}
          >
            {data.status}
          </span>
        </div>
      </div>
    </>
  );
}
