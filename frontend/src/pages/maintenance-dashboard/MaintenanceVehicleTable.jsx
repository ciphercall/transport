const STATUS_BADGE = {
  active:   "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  inactive: "bg-red-100   text-red-700   dark:bg-red-900/30   dark:text-red-400",
};

export default function MaintenanceVehicleTable({ data = [], loading }) {
  return (
    <div className="rounded-xl border bg-gradient-to-br from-white shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      <div className="p-4">
        <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100 sm:text-base">
          🚛 Vehicle-wise Maintenance
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-[520px] w-full border-collapse text-sm">
          <thead className="sticky top-0 bg-gray-50 dark:bg-gray-800">
            <tr>
              {["#","Vehicle","Status","Jobs","Completed","Billed","Parts Cost (৳)","Labor (৳)","Total (৳)"].map(h => (
                <th key={h} className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold text-gray-600 dark:text-gray-300">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} className="py-8 text-center text-sm text-gray-400">Loading…</td></tr>
            ) : data.length === 0 ? (
              <tr><td colSpan={9} className="py-8 text-center text-sm text-gray-400">No vehicle data</td></tr>
            ) : data.map((v, i) => (
              <tr key={v.vehicleId} className="border-t border-gray-100 hover:bg-gray-50 dark:border-gray-700/50 dark:hover:bg-gray-800/40">
                <td className="px-3 py-2 text-xs text-gray-400">{i + 1}</td>
                <td className="px-3 py-2">
                  <p className="font-semibold text-gray-800 dark:text-gray-100 text-xs">{v.vehicleNo}</p>
                  <p className="text-[10px] text-gray-400">{v.numberPlate}</p>
                </td>
                <td className="px-3 py-2">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${STATUS_BADGE[v.vehicleStatus] ?? STATUS_BADGE.active}`}>
                    {v.vehicleStatus}
                  </span>
                </td>
                <td className="px-3 py-2 text-center text-xs font-semibold text-gray-700 dark:text-gray-300">{v.totalJobs}</td>
                <td className="px-3 py-2 text-center text-xs text-emerald-600 dark:text-emerald-400">{v.completedJobs}</td>
                <td className="px-3 py-2 text-center text-xs text-blue-600 dark:text-blue-400">{v.billedJobs}</td>
                <td className="px-3 py-2 text-right text-xs text-violet-600 dark:text-violet-400">৳ {Number(v.partsCost).toLocaleString("en-BD")}</td>
                <td className="px-3 py-2 text-right text-xs text-orange-600 dark:text-orange-400">৳ {Number(v.laborCost).toLocaleString("en-BD")}</td>
                <td className="px-3 py-2 text-right text-xs font-bold text-gray-800 dark:text-gray-100">৳ {Number(v.maintenanceCost).toLocaleString("en-BD")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
