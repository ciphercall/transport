import { useState, useEffect } from "react";
import Card from "@/components/ui/Card";
import ExpenseCollapse from "./ExpenseCollapse";
import clsx from "clsx";
import Select from "react-select";
import TripSuspenseSettlementService from "@/services/TripSuspenseSettlementService";
import Renderer from "@/components/ui/authorization/Renderer.jsx";
import permissions from "@/constant/permissions.js";

export default function SettlementTable({ rows = [], loading }) {
  const [data, setData] = useState(rows);
  const [openRow, setOpenRow] = useState(null);
  const settlementSvc = new TripSuspenseSettlementService();

  useEffect(() => {
    setData(rows);
  }, [rows]);

  if (loading)
    return (
      <Card title="Trip Settlements">
        <div className="p-6 text-center text-slate-400">Loading...</div>
      </Card>
    );

  if (!data?.length)
    return (
      <Card title="Trip Settlements">
        <div className="p-6 text-center text-slate-400">
          No settlement data found
        </div>
      </Card>
    );

  // ✅ Dropdown Options
  const statusOptions = [
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Approved" },
    { value: "declined", label: "Declined" },
  ];

  // 🎨 Soft Colors (Light + Dark balanced)
  const statusColors = {
    approved: {
      bg: "#10b98120",
      borderColor: "#10b981",
      text: "#059669",
    },
    declined: {
      bg: "#f8717120",
      borderColor: "#f43f5e",
      text: "#be123c",
    },
    pending: {
      bg: "#fbbf2420",
      borderColor: "#facc15",
      text: "#b45309",
    },
  };

  const getColorSet = (status) =>
    statusColors[status?.toLowerCase()] || statusColors.pending;

  // ⚡ Update Status function
  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await settlementSvc.updateStatus(id, newStatus);
      const updated = res?.data;
      if (updated) {
        setData((prev) =>
          prev.map((item) => (item.id === id ? { ...item, ...updated } : item)),
        );
      }
      console.log(`✅ Settlement ${id} updated to ${newStatus}`);
    } catch (err) {
      console.error("❌ Status update failed:", err);
    }
  };

  return (
    <Card title="Trip Settlements">
      <div className="overflow-x-auto">
        <table className="min-w-full border text-sm">
          <thead className="bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-100">
            <tr>
              <th className="w-[80px] border px-2 py-1 text-center">A</th>
              <th className="w-[40px] border px-2 py-1 text-center">Id</th>
              <th className="w-[110px] border px-2 py-1">Date</th>
              <th className="min-w-[180px] border px-2 py-1">Trip</th>
              <th className="min-w-[150px] border px-2 py-1">Driver</th>
              <th className="min-w-[90px] border px-2 py-1">Vehicle</th>
              <th className="w-[90px] border px-2 py-1 text-right">Advance</th>
              <th className="w-[90px] border px-2 py-1 text-right">Expense</th>
              <th className="w-[90px] border px-2 py-1 text-right">Return</th>
              <th className="w-[90px] border px-2 py-1 text-right">Payable</th>
              <th className="w-[110px] border px-2 py-1 text-center">Status</th>
            </tr>
          </thead>

          <tbody>
            {data.map((r) => {
              const isOpen = openRow === r.id;
              const color = getColorSet(r.status);

              return (
                <>
                  <tr
                    key={r.id}
                    className={clsx(
                      "cursor-pointer transition-colors duration-100",
                      isOpen
                        ? "bg-blue-50 dark:bg-slate-700"
                        : "hover:bg-slate-100 dark:hover:bg-slate-800",
                    )}
                  >
                    {/* Expand/Collapse */}
                    <td className="border px-2 text-center">
                      <button
                        onClick={() => setOpenRow(isOpen ? null : r.id)}
                        className={clsx(
                          "text-xs font-medium underline",
                          isOpen
                            ? "text-red-500 hover:text-red-700"
                            : "text-blue-600 hover:text-blue-800",
                        )}
                      >
                        {isOpen ? "Hide" : "Expense"}
                      </button>
                    </td>

                    <td className="border px-2 py-1 text-center">{r.id}</td>
                    <td className="border px-2">{r.settlement_date}</td>
                    <td className="border px-2">{r.trip?.tripTitle || "-"}</td>
                    <td className="border px-2">
                      {r.employee ? r.employee.employeeName : "-"}
                    </td>
                    <td className="border px-2 text-center">
                      {r.vehicle?.tVehicleNo || "-"}
                    </td>

                    <td className="border px-2 text-right font-semibold">
                      {parseFloat(r.advance_amount || 0).toFixed(2)}
                    </td>
                    <td className="border px-2 text-right text-orange-600">
                      {parseFloat(r.expense_total || 0).toFixed(2)}
                    </td>
                    <td className="border px-2 text-right text-green-600">
                      {parseFloat(r.return_amount || 0).toFixed(2)}
                    </td>
                    <td className="border px-2 text-right text-red-500">
                      {parseFloat(r.payable_amount || 0).toFixed(2)}
                    </td>

                    {/* ✅ Editable Status Dropdown */}
                    <td className="border px-2 text-center">
                      <div className="mx-auto min-w-[100px]">
                        <Renderer
                          permissions={
                            permissions.exSettle.status
                              ? [permissions.exSettle.status]
                              : []
                          }
                          status={r.status}
                        >
                          <Select
                            options={statusOptions}
                            value={statusOptions.find(
                              (opt) =>
                                opt.value === r.status?.toLowerCase() ||
                                opt.value === r.status,
                            )}
                            onChange={(opt) =>
                              handleStatusChange(r.id, opt.value)
                            }
                            className="text-xs"
                            classNamePrefix="select"
                            isSearchable={false}
                            isDisabled={true}
                            isClearable={false}
                            menuPortalTarget={document.body}
                            styles={{
                              menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                              control: (base) => ({
                                ...base,
                                minHeight: "26px",
                                backgroundColor: color.bg,
                                borderColor: color.borderColor,
                                borderRadius: "6px",
                                boxShadow: "none",
                                ":hover": { borderColor: color.borderColor },
                              }),
                              singleValue: (base) => ({
                                ...base,
                                color: color.text,
                                fontWeight: "600",
                              }),
                              dropdownIndicator: (base) => ({
                                ...base,
                                padding: "2px",
                                color: color.text,
                              }),
                              valueContainer: (base) => ({
                                ...base,
                                padding: "0 4px",
                              }),
                            }}
                          />
                        </Renderer>
                      </div>
                    </td>
                  </tr>

                  {/* Collapse section */}
                  {isOpen && (
                    <tr>
                      <td colSpan={11} className="p-0">
                        <ExpenseCollapse expenses={r.trip_expenses || []} />
                      </td>
                    </tr>
                  )}
                </>
              );
            })}

            {/* ✅ Summary Row */}
            <tr className="bg-slate-100 font-semibold dark:bg-slate-900">
              <td colSpan={6} className="px-3 py-1 text-right">
                Total:
              </td>
              <td className="px-2 text-right">
                {data
                  .reduce((a, b) => a + (parseFloat(b.advance_amount) || 0), 0)
                  .toFixed(2)}
              </td>
              <td className="px-2 text-right text-orange-600">
                {data
                  .reduce((a, b) => a + (parseFloat(b.expense_total) || 0), 0)
                  .toFixed(2)}
              </td>
              <td className="px-2 text-right text-green-600">
                {data
                  .reduce((a, b) => a + (parseFloat(b.return_amount) || 0), 0)
                  .toFixed(2)}
              </td>
              <td className="px-2 text-right text-red-500">
                {data
                  .reduce((a, b) => a + (parseFloat(b.payable_amount) || 0), 0)
                  .toFixed(2)}
              </td>
              <td colSpan={2}></td>
            </tr>
          </tbody>
        </table>
      </div>
    </Card>
  );
}
