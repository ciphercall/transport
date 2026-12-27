import Select from "react-select";
import Card from "@/components/ui/Card";
import ReactSelect from "react-select";

export default function ExpenseTable({
  expenses,
  expenseHeads,
  paymentHeads,
  addRow,
  removeRow,
  onChange,
  expenseTotal,
}) {
  return (
    <Card title="Trip Expenses">
      <div className="relative overflow-x-auto">
        <table className="min-w-full rounded border border-slate-300 text-sm dark:border-slate-700">
          <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <tr>
              <th className="w-[10%] border border-slate-300 px-2 py-1 text-left dark:border-slate-700">
                Date
              </th>
              <th className="w-[16%] border border-slate-300 px-2 py-1 text-left dark:border-slate-700">
                Expense Head
              </th>
              <th className="w-[12%] border border-slate-300 px-2 py-1 text-left dark:border-slate-700">
                Payment Method
              </th>
              <th className="w-[15%] border border-slate-300 px-2 py-1 text-left dark:border-slate-700">
                Payment Head
              </th>
              <th className="w-[14%] border border-slate-300 px-2 py-1 text-center dark:border-slate-700">
                Advance Amount
              </th>
              <th className="w-[20%] border border-slate-300 px-2 py-1 text-left dark:border-slate-700">
                Note
              </th>
              <th className="w-[13%] border border-slate-300 px-2 py-1 text-center dark:border-slate-700">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100">
            {expenses.map((r, i) => (
              <tr key={i} className="align-middle">
                {/* Date */}
                <td className="border border-slate-300 px-2 py-[2px] dark:border-slate-700">
                  <input
                    type="date"
                    value={r.date}
                    onChange={(e) => onChange(i, "date", e.target.value)}
                    className="w-full rounded border border-slate-300 bg-white px-2 py-[3px] text-slate-700 focus:border-green-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                  />
                </td>

                {/* Expense Head */}
                <td className="relative z-[9999] border px-2">
                  <ReactSelect
                    options={expenseHeads}
                    value={
                      expenseHeads.find((h) => h.value === r.expense_head_id) ||
                      null
                    }
                    onChange={(e) =>
                      onChange(i, "expense_head_id", e?.value || "")
                    }
                    placeholder="Select Head..."
                    className="react-select w-64 text-sm"
                    classNamePrefix="select"
                    isClearable
                    menuPortalTarget={document.body}
                    styles={{
                      menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                      menu: (base) => ({
                        ...base,
                        zIndex: 9999,
                      }),
                    }}
                  />
                </td>

                {/* Payment Method */}
                <td className="border border-slate-300 px-2 py-[2px] dark:border-slate-700">
                  <select
                    value={r.payment_method}
                    onChange={(e) =>
                      onChange(i, "payment_method", e.target.value)
                    }
                    className="w-full rounded border border-slate-300 bg-white px-2 py-[3px] text-slate-700 focus:border-green-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <option value="">Select</option>
                    <option value="cash">Cash</option>
                    <option value="bank">Bank</option>
                    <option value="mobile">Mobile</option>
                  </select>
                </td>

                {/* Payment Head */}
                <td className="relative z-[9999] border px-2">
                  <ReactSelect
                    options={paymentHeads}
                    value={
                      paymentHeads.find((h) => h.value === r.paymentHead_id) ||
                      null
                    }
                    onChange={(e) =>
                      onChange(i, "paymentHead_id", e?.value || "")
                    }
                    placeholder="Select Head..."
                    className="react-select w-64 text-sm"
                    classNamePrefix="select"
                    isClearable
                    menuPortalTarget={document.body}
                    styles={{
                      menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                      menu: (base) => ({
                        ...base,
                        zIndex: 9999,
                      }),
                    }}
                  />
                </td>

                {/* Amount */}
                <td className="border border-slate-300 px-2 py-[2px] text-right dark:border-slate-700">
                  <input
                    type="number"
                    value={r.amount}
                    onChange={(e) => onChange(i, "amount", e.target.value)}
                    className="w-full rounded border border-slate-300 bg-white px-2 py-[4px] text-right text-slate-700 focus:border-green-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                  />
                </td>

                {/* Note */}
                <td className="border border-slate-300 px-2 py-[2px] dark:border-slate-700">
                  <input
                    type="text"
                    value={r.note}
                    onChange={(e) => onChange(i, "note", e.target.value)}
                    className="w-full rounded border border-slate-300 bg-white px-2 py-[3px] text-slate-700 focus:border-green-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                  />
                </td>

                {/* Action */}
                <td className="border border-slate-300 px-1 py-[2px] text-center dark:border-slate-700">
                  <div className="flex justify-center gap-1">
                    <button
                      onClick={addRow}
                      className="rounded bg-green-600 px-2 py-[2px] text-white hover:bg-green-700"
                    >
                      +
                    </button>
                    <button
                      onClick={() => removeRow(i)}
                      className="rounded bg-red-600 px-2 py-[2px] text-white hover:bg-red-700"
                    >
                      −
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {/* ✅ Total Row */}
            <tr className="bg-slate-100 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <td
                colSpan={3}
                className="border border-slate-300 px-2 text-right dark:border-slate-700"
              >
                Total:
              </td>
              <td className="border border-slate-300 px-2 text-right dark:border-slate-700">
                {expenseTotal.toFixed(2)}
              </td>
              <td
                colSpan={2}
                className="border border-slate-300 px-2 text-center dark:border-slate-700"
              ></td>
            </tr>
          </tbody>
        </table>
      </div>
    </Card>
  );
}
