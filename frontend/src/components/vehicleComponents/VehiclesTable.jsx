import React from "react";
import VehicleRow from "./VehicleRow";

export default function VehiclesTable({
  vehicles,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  if (!vehicles?.length)
    return <p className="text-sm text-gray-500">No vehicles found.</p>;

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <table className="w-full min-w-[1100px] border-separate border-spacing-0 text-sm">
        {/*  header */}
        <thead className="sticky top-0 z-10 bg-amber-600/95 text-left text-white shadow backdrop-blur">
          <tr className="text-[11px] font-semibold uppercase tracking-wide">
            <Th className="w-10 text-center">A</Th>
            <Th className="text-center">Status</Th>
            <Th className="text-center">Veh No</Th>
            <Th className="text-center">Type</Th>
            <Th className="text-center">Brand</Th>
            <Th className="text-center">Model</Th>
            <Th className="text-center">Engine No</Th>
            <Th className="text-center">Chassis No</Th>
            <Th className="text-center">Reg. No</Th>
            <Th className="text-center">Reg. Date</Th>
            <Th className="text-center">Purchase Date</Th>
            <Th className="text-center">Capacity (kg)</Th>
            <Th className="text-center">Box Qty</Th>
            <Th className="text-center">Fuel</Th>
            <Th className="text-center">Meter</Th>
            <Th className="text-center">Remarks</Th>
          </tr>
        </thead>

        <tbody className="bg-white dark:bg-slate-900">
          {vehicles.map((v, idx) => (
            <VehicleRow
              key={v.id}
              vehicle={v}
              zebra={idx % 2 === 1}
              onEdit={onEdit}
              onDelete={onDelete}
              onStatusChange={onStatusChange}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Th({ children, className = "" }) {
  return (
    <th
      className={`border-b border-l border-indigo-500/40 px-3 py-2 first:border-l-0 ${className}`}
    >
      {children}
    </th>
  );
}
