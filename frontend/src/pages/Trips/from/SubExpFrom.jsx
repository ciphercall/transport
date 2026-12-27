import {
  InputField,
  SelectField,
  TextareaField,
} from "@/components/ui/FromField.jsx";
import { subExpenseTypes } from "@/data/selectDemoData.js";
import { useState, useEffect } from "react";
import { PlusIcon } from "@heroicons/react/16/solid";
import { useTranslation } from "react-i18next";

export default function SubExpFrom({ onSubExpensesChange }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    subExpenseType: "",
    amount: "",
    note: "",
  });

  const [subExpenses, setSubExpenses] = useState([]);

  // handle form field change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // add one sub-expense
  const handleAddSubExpense = () => {
    if (!formData.subExpenseType || !formData.amount) return;

    const newSub = {
      id: Date.now(),
      subExpenseType: formData.subExpenseType,
      amount: Number(formData.amount),
      note: formData.note || "",
    };

    const updated = [...subExpenses, newSub];
    setSubExpenses(updated);

    // notify parent
    onSubExpensesChange && onSubExpensesChange(updated);

    // reset input
    setFormData({
      subExpenseType: "",
      amount: "",
      note: "",
    });
  };

  // delete one
  const handleDelete = (id) => {
    const updated = subExpenses.filter((item) => item.id !== id);
    setSubExpenses(updated);
    onSubExpensesChange && onSubExpensesChange(updated);
  };

  return (
    <div className="col-span-3 rounded border border-gray-400 p-4">
      {/* Display added sub-expenses */}
      {subExpenses.length > 0 && (
        <div className="mb-2">
          {subExpenses.map((item) => (
            <div
              key={item.id}
              className="mt-1 flex items-center justify-between rounded bg-gray-100 p-2 text-sm dark:bg-gray-700"
            >
              <span>{item.subExpenseType}</span>
              <span>{item.amount}</span>
              <span>{item.note}</span>
              <button
                onClick={() => handleDelete(item.id)}
                className="rounded bg-rose-500 px-2 text-white hover:bg-rose-600"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input row */}
      <div className="grid grid-cols-11 gap-2">
        <div className="col-span-4">
          <SelectField
            placeholder={t("tripInformationPage.select_sub_expense")}
            name="subExpenseType"
            options={subExpenseTypes}
            value={formData.subExpenseType}
            onChange={handleChange}
          />
        </div>
        <div className="col-span-3">
          <InputField
            placeholder={t("tripInformationPage.amount")}
            name="amount"
            type="number"
            value={formData.amount}
            onChange={handleChange}
          />
        </div>
        <div className="col-span-3">
          <TextareaField
            placeholder={t("tripInformationPage.note")}
            name="note"
            value={formData.note}
            onChange={handleChange}
          />
        </div>

        <div className="col-span-1 flex justify-end">
          <button
            type="button"
            onClick={handleAddSubExpense}
            className="rounded bg-info-600/40 px-4 py-1 text-white hover:bg-info-600/60"
          >
            <PlusIcon className="h-5 w-5 text-green-600" />
          </button>
        </div>
      </div>
    </div>
  );
}
