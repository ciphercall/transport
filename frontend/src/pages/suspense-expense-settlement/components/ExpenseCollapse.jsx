import { useState, useEffect } from "react";
import Select from "react-select";
import clsx from "clsx";
import TripExpenseService from "@/services/TripExpenseService";
import Renderer from "@/components/ui/authorization/Renderer.jsx";
import permissions from "@/constant/permissions.js";

export default function ExpenseCollapse({ expenses = [] }) {
  const [data, setData] = useState(expenses);
  const expenseSvc = new TripExpenseService();

  useEffect(() => {
    setData(expenses);
  }, [expenses]);

  if (!data?.length) {
    return (
      <div className="rounded-md bg-slate-100 p-3 text-center text-sm text-slate-500 dark:bg-slate-800 dark:text-slate-400">
        No expense data found for this settlement
      </div>
    );
  }

  // ✅ Update Status
  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await expenseSvc.updateStatus(id, newStatus);
      const updated = res?.data;
      if (updated) {
        setData((prev) =>
          prev.map((item) => (item.id === id ? { ...item, ...updated } : item)),
        );
      }
    } catch (err) {
      console.error("❌ Status update failed:", err);
    }
  };

  const statusOptions = [
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Approved" },
    { value: "declined", label: "Declined" },
  ];

  const statusColors = {
    approved: {
      controlBg: "#10b98120", // emerald soft
      borderColor: "#10b981",
      text: "#059669",
    },
    declined: {
      controlBg: "#f8717120", // rose soft
      borderColor: "#f43f5e",
      text: "#be123c",
    },
    pending: {
      controlBg: "#fbbf2420", // amber soft
      borderColor: "#facc15",
      text: "#b45309",
    },
  };

  const getColorSet = (status) =>
    statusColors[status?.toLowerCase()] || statusColors.pending;

  return (
    <div className="overflow-x-auto rounded-md border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <table className="min-w-full border-collapse text-[13px] text-slate-700 dark:text-slate-200">
        <thead className="sticky top-0 z-10 bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-slate-100">
          <tr>
            <th className="border border-slate-300 px-3 py-2 text-center dark:border-slate-700">
              ID
            </th>
            <th className="border border-slate-300 px-3 py-2 dark:border-slate-700">
              Voucher No
            </th>
            <th className="border border-slate-300 px-3 py-2 dark:border-slate-700">
              Date
            </th>
            <th className="border border-slate-300 px-3 py-2 dark:border-slate-700">
              Trip
            </th>
            <th className="border border-slate-300 px-3 py-2 dark:border-slate-700">
              Driver
            </th>
            <th className="border border-slate-300 px-3 py-2 dark:border-slate-700">
              Vehicle
            </th>
            <th className="border border-slate-300 px-3 py-2 dark:border-slate-700">
              Expense Head
            </th>
            <th className="border border-slate-300 px-3 py-2 dark:border-slate-700">
              Payment Head
            </th>
            <th className="border border-slate-300 px-3 py-2 dark:border-slate-700">
              Payment
            </th>
            <th className="border border-slate-300 px-3 py-2 text-right dark:border-slate-700">
              Amount
            </th>
            <th className="border border-slate-300 px-3 py-2 dark:border-slate-700">
              Note
            </th>
            <th className="border border-slate-300 px-3 py-2 text-center dark:border-slate-700">
              Status
            </th>
          </tr>
        </thead>

        <tbody>
          {data.map((e) => {
            const color = getColorSet(e.status);
            return (
              <tr
                key={e.id}
                className={clsx(
                  "transition-colors duration-150 hover:bg-slate-50 dark:hover:bg-slate-800",
                )}
              >
                <td className="border border-slate-300 px-3 py-1.5 text-center dark:border-slate-700">
                  {e.id}
                </td>
                <td className="border border-slate-300 px-3 py-1.5 dark:border-slate-700">
                  {e.voucher_number || "-"}
                </td>
                <td className="border border-slate-300 px-3 py-1.5 dark:border-slate-700">
                  {e.date || "-"}
                </td>
                <td className="border border-slate-300 px-3 py-1.5 dark:border-slate-700">
                  {e.trip?.tripTitle || "-"}
                </td>
                <td className="border border-slate-300 px-3 py-1.5 dark:border-slate-700">
                  {e.employee?.employeeName || "-"}
                </td>
                <td className="border border-slate-300 px-3 py-1.5 text-center dark:border-slate-700">
                  {e.vehicle?.tVehicleNo || "-"}
                </td>
                <td className="border border-slate-300 px-3 py-1.5 dark:border-slate-700">
                  {e.accountLedgerName?.name || "-"}
                </td>
                <td className="border border-slate-300 px-3 py-1.5 dark:border-slate-700">
                  {e.bank?.bankName || "-"}
                </td>
                <td className="border border-slate-300 px-3 py-1.5 text-center dark:border-slate-700">
                  {e.payment_method || "-"}
                </td>
                <td className="border border-slate-300 px-3 py-1.5 text-right font-semibold text-blue-500 dark:border-slate-700">
                  {parseFloat(e.amount || 0).toFixed(2)}
                </td>
                <td className="border border-slate-300 px-3 py-1.5 dark:border-slate-700">
                  {e.note || "-"}
                </td>
                <td className="border border-slate-300 px-2 py-1.5 text-center dark:border-slate-700">
                  <div className="mx-auto min-w-[110px]">
                    <Renderer
                      permissions={
                        permissions.exSettle.expStatus
                          ? [permissions.exSettle.expStatus]
                          : []
                      }
                      status={e.status}
                    >
                      <Select
                        options={statusOptions}
                        menuPlacement="auto"
                        menuPortalTarget={document.body}
                        value={statusOptions.find(
                          (opt) =>
                            opt.value === e.status?.toLowerCase() ||
                            opt.value === e.status,
                        )}
                        onChange={(opt) => handleStatusChange(e.id, opt.value)}
                        className="text-xs"
                        classNamePrefix="select"
                        isSearchable={false}
                        isClearable={false}
                        styles={{
                          menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                          control: (base) => ({
                            ...base,
                            minHeight: "28px",
                            background: `linear-gradient(180deg, ${color.controlBg} 0%, transparent 100%)`,
                            borderColor: color.borderColor,
                            borderRadius: "6px",
                            boxShadow: "none",
                            ":hover": { borderColor: color.borderColor },
                          }),
                          valueContainer: (base) => ({
                            ...base,
                            padding: "0 6px",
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
                        }}
                      />
                    </Renderer>
                  </div>
                </td>
              </tr>
            );
          })}

          <tr className="bg-slate-100 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-100">
            <td colSpan={8} className="px-3 py-2 text-right">
              Total:
            </td>
            <td className="px-3 py-2 text-right text-green-600 dark:text-green-400">
              {data
                .reduce((sum, e) => sum + parseFloat(e.amount || 0), 0)
                .toFixed(2)}
            </td>
            <td colSpan={2}></td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
