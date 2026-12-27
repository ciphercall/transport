import React, { useState, useEffect } from "react";
import ModalTable from "@/pages/Trips/from/ModalTable.jsx";
import {
  DatePickerField,
  InputField,
  LabelField,
  SelectField,
  TextareaField,
} from "@/components/ui/FromField.jsx";
import { PencilSquareIcon, TrashIcon } from "@heroicons/react/16/solid";
import { BTR, TD } from "@/components/ui/newTable/TableUi.jsx";
import SubExpFrom from "@/pages/Trips/from/SubExpFrom.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import TripServices from "@/services/TripServices.js";
import { paymentTypes } from "@/data/selectDemoData.js";
import TripSuspenseIssueService from "@/services/TripSuspenseIssueService.js";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";

const tripServices = new TripServices();
export default function AddExpense({ data = [], onClose, handleReload }) {
  const { t } = useTranslation();
  const columns = [
    t("tripInformationPage.expense_head"),
    t("tripInformationPage.voucher_number"),
    t("tripInformationPage.payment_type"),
    t("tripInformationPage.payment_head"),
    t("tripInformationPage.date"),
    t("tripInformationPage.amount"),
    "",
  ];
  const [subExpenses, setSubExpenses] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [deleteExpenseIds, setDeleteExpenseIds] = useState([]);
  const [error, setError] = useState("");
  const [driverExpOption, setDriverExpOption] = useState([]);
  const [loading, setLoading] = useState(false);

  const { expensesAllData, bankListsData, fetchData } = useGlobalData();

  useEffect(() => {
    if (expensesAllData.length === 0) fetchData("expenseNames");
    if (bankListsData.length === 0) fetchData("bankLists");
  }, []);

  // ✅ Rows with isNew + isEdited flags
  const [rows, setRows] = useState(
    data.expenses.map((item) => ({
      id: item?.id,
      paymentMethod: item?.payment_method || "",
      voucherNumber: item?.voucher_number || "",
      expenseHead: item?.accountLedgerName?.id || "",
      paymentHead_id:
        item?.bank?.id || item?.payableAccountLedgerName?.id || "",
      payableAccountLedgerName: item?.payableAccountLedgerName?.name || "",
      date: item?.date?.split(" ")[0] || "",
      amount: item?.amount || "",
      note: item?.note || "",
      subExpenses: item?.subExpenses || [],
      isNew: false,
      isEdited: false,
    })),
  );

  // ✅ Form data
  const [formData, setFormData] = useState({
    paymentMethod: "driver suspense",
    voucherNumber: 0,
    date: dayjs().format("YYYY-MM-DD"),
    expenseHead: "",
    paymentHead_id: "",
    payableAccountLedgerName: "",
    subHead: "",
    amount: "",
    note: "",
  });

  // Recalc total when sub-expenses change (servicing)
  useEffect(() => {
    if (formData.expenseHead === "servicing") {
      const total = subExpenses.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0,
      );
      setFormData((prev) => ({ ...prev, amount: total }));
    }
  }, [subExpenses, formData.expenseHead]);

  // Fetch Driver Expense Head
  useEffect(() => {
    fetchPaymentHead();
  }, [formData.paymentMethod]);

  // Fetch Payment Head
  const fetchPaymentHead = async () => {
    try {
      const res = await new TripSuspenseIssueService().getPaymentHeadOptions({
        payment_method: formData.paymentMethod,
        driver_id: data.vehicle.driver.employeeId,
      });

      const options = res.data.map((item) => ({
        value: item.id,
        label: item.shortName || item.name,
      }));

      // ✅ Set first item automatically when driver suspense
      if (formData.paymentMethod === "driver suspense" && options.length > 0) {
        setFormData((prev) => ({
          ...prev,
          paymentHead_id: options[0].value, // 👈 set first id
        }));
      }

      setDriverExpOption(options);
    } catch (error) {
      console.log(error);
    }
  };

  // Validate expense head
  useEffect(() => {
    if (!formData.expenseHead) return;

    const exists = rows.some(
      (row) =>
        String(row.expenseHead) === String(formData.expenseHead) &&
        row.id !== editingId,
    );

    if (exists) {
      setError("This expense head already exists!");
    } else {
      setError("");
    }
  }, [formData.expenseHead]);

  // ✅ Delete — only push real backend IDs
  const handleAction = (id) => {
    const row = rows.find((r) => r.id === id);
    setRows((prev) => prev.filter((r) => r.id !== id));
    if (row && !row.isNew) {
      setDeleteExpenseIds((prev) => [...prev, id]);
    }
  };

  // Handle change
  const handleChange = (e) => {
    const { name, value } = e.target;

    // When payment method changes
    if (name === "paymentMethod") {
      setFormData((prev) => ({
        ...prev,
        paymentMethod: value,
        paymentHead_id: "", // reset dependent field
        payableAccountLedgerName: "", // reset name
      }));
      return;
    }

    // When payment head changes
    if (name === "paymentHead_id") {
      let selectedLabel = "";

      if (formData.paymentMethod === "driver suspense") {
        selectedLabel =
          driverExpOption.find((i) => String(i.value) === String(value))
            ?.label || "";
      } else {
        selectedLabel =
          driverExpOption.find((i) => String(i.value) === String(value))
            ?.label || "";
      }

      setFormData((prev) => ({
        ...prev,
        paymentHead_id: value,
        payableAccountLedgerName: selectedLabel,
      }));

      return;
    }

    // Default
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ Edit — load row into form
  const handleEdit = (row) => {
    setEditingId(row.id);
    setFormData({
      paymentMethod: row.paymentMethod || "",
      voucherNumber: row.voucherNumber || "",
      date: row.date || dayjs().format("YYYY-MM-DD"),
      expenseHead: row.expenseHead || "",
      paymentHead_id: row.paymentHead_id || "",
      accountLedgerName: row.accountLedgerName || "",
      subHead: row.subHead || "",
      amount: row.amount || "",
      note: row.note || "",
    });
    setSubExpenses(row.subExpenses || []);
  };

  // ✅ Add or Update row
  const handleAdd = () => {
    if (formData.expenseHead === "servicing" && subExpenses.length === 0) {
      alert("Please add at least one sub-expense before adding.");
      return;
    }

    if (!formData.amount && formData.expenseHead !== "servicing") {
      return;
    }

    if (editingId) {
      // UPDATE existing row — preserve isNew, mark isEdited if backend row
      setRows((prev) =>
        prev.map((row) =>
          row.id === editingId
            ? {
                ...row,
                ...formData,
                subExpenses,
                isEdited: !row.isNew,
              }
            : row,
        ),
      );
    } else {
      // ADD brand new row
      setRows((prev) => [
        ...prev,
        {
          id: Date.now(),
          ...formData,
          subExpenses,
          isNew: true,
          isEdited: false,
        },
      ]);
    }

    // Keep the selected payment method and head for the next expense.
    setEditingId(null);
    setFormData((prev) => ({
      paymentMethod: prev.paymentMethod,
      voucherNumber: 0,
      date: dayjs().format("YYYY-MM-DD"),
      expenseHead: "",
      paymentHead_id: prev.paymentHead_id,
      payableAccountLedgerName: prev.payableAccountLedgerName,
      accountLedgerName: "",
      subHead: "",
      amount: "",
      note: "",
    }));
    setSubExpenses([]);
  };

  // ✅ Submit — correctly separates new vs edited using flags
  const handleSubmit = async () => {
    const newRows = rows.filter((r) => r.isNew);
    const editedRows = rows.filter((r) => !r.isNew && r.isEdited);

    const mapRow = (row, type) => ({
      ...(type === "edit" && { id: row.id }), // only include id for edits
      type, // "new" | "edit"
      paymentMethod: row.paymentMethod || "cash",
      voucherNumber: row.voucherNumber,
      expenseHead: row.expenseHead,
      paymentHead: row.paymentHead_id,
      date: row.date,
      amount: row.amount,
      note: row.note,
      subHead: row.expenseHead === "servicing" ? row.subExpenses || [] : [],
    });

    const payload = {
      deleteExpenseIds,
      id: data.id,
      expenses: [
        ...newRows.map((row) => mapRow(row, "new")),
        ...editedRows.map((row) => mapRow(row, "edit")),
      ],
    };

    try {
      setLoading(true);
      await tripServices.SingleExpBillcreate(data.id, payload);
      onClose();
      handleReload();
      setLoading(false);
    } catch (err) {
      console.error("Submit error:", err);
    }
  };

  // Handle reset
  const handleReset = () => {
    setFormData({
      paymentMethod: "driver suspense",
      voucherNumber: "",
      date: dayjs().format("YYYY-MM-DD"),
      expenseHead: "",
      paymentHead_id: "",
      subHead: "",
      amount: "",
      note: "",
    });
    setEditingId(null);
    setSubExpenses([]);
  };
  const totalAmount = rows.reduce(
    (acc, row) => acc + Number(row.amount || 0),
    0,
  );

  // Get payment head label
  const getPaymentHeadLabel = (row) => {
    if (row.paymentMethod === "driver suspense") {
      return (
        driverExpOption.find((i) => i.value === row.paymentHead_id)?.label || ""
      );
    }

    return (
      bankListsData.find((i) => i.value === row.paymentHead_id)?.label || ""
    );
  };

  return (
    <div>
      {/* Table */}
      <ModalTable columns={columns} total={totalAmount}>
        {rows.map((row) => (
          <BTR key={row.id}>
            <TD className="py-2">
              {expensesAllData.find((item) => item.value === row.expenseHead)
                ?.label || "-"}
            </TD>
            <TD className="py-2">{row.voucherNumber || "0"}</TD>
            <TD className="py-2 capitalize">{row.paymentMethod || "-"}</TD>
            <TD className="py-2 capitalize">
              {getPaymentHeadLabel(row) || row.payableAccountLedgerName || "-"}
            </TD>
            <TD className="py-2">{row.date || "-"}</TD>
            <TD className="py-2">{row.amount || "-"}</TD>
            <TD className="py-2">
              <button onClick={() => handleEdit(row)}>
                <PencilSquareIcon className="h-5 w-5 text-green-500 hover:text-green-600" />
              </button>
              <button onClick={() => handleAction(row.id)}>
                <TrashIcon className="h-5 w-5 text-rose-500 hover:text-rose-600" />
              </button>
            </TD>
          </BTR>
        ))}
      </ModalTable>
      {/* Form */}
      <div className="mt-10 grid grid-cols-1 gap-4 rounded border border-gray-500 p-4 sm:grid-cols-2 md:grid-cols-3">
        <div>
          <LabelField htmlFor="expenseHead">
            {t("tripInformationPage.expense_head")}
          </LabelField>
          <SelectField
            placeholder={t("tripInformationPage.expense_head")}
            name="expenseHead"
            options={expensesAllData}
            value={formData.expenseHead}
            onChange={handleChange}
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>

        <div>
          <LabelField htmlFor="voucherNumber">
            {t("tripInformationPage.voucher_number")}
          </LabelField>
          <InputField
            placeholder={t("tripInformationPage.voucher_number")}
            name="voucherNumber"
            value={formData.voucherNumber}
            onChange={handleChange}
          />
        </div>

        <div>
          <LabelField htmlFor="date">
            {t("tripInformationPage.date")}
          </LabelField>
          <DatePickerField
            name="date"
            value={formData.date || ""}
            onChange={(date) =>
              handleChange({ target: { name: "date", value: date } })
            }
          />
        </div>

        <div>
          <LabelField htmlFor="paymentMethod">
            {t("tripInformationPage.payment_type")}
          </LabelField>
          <SelectField
            placeholder={t("tripInformationPage.payment_type")}
            name="paymentMethod"
            options={paymentTypes}
            value={formData.paymentMethod}
            onChange={handleChange}
          />
        </div>

        {/* paymentHead_id */}
        <div>
          <LabelField htmlFor="paymentHead_id">
            {t("tripInformationPage.payment_head")}
          </LabelField>
          <SelectField
            placeholder={t("tripInformationPage.payment_head")}
            name="paymentHead_id"
            options={driverExpOption}
            value={formData.paymentHead_id}
            onChange={handleChange}
          />
        </div>

        {formData.expenseHead !== "servicing" ? (
          <>
            <div>
              <LabelField htmlFor="amount">
                {t("tripInformationPage.amount")}
              </LabelField>
              <InputField
                placeholder={t("tripInformationPage.amount")}
                name="amount"
                type="number"
                value={formData.amount}
                onChange={handleChange}
              />
            </div>
            <div>
              <LabelField htmlFor="note">
                {t("tripInformationPage.note")}
              </LabelField>
              <TextareaField
                placeholder={t("tripInformationPage.note")}
                name="note"
                value={formData.note}
                onChange={handleChange}
              />
            </div>
          </>
        ) : (
          <div className="col-span-1 sm:col-span-2 md:col-span-3">
            <SubExpFrom onSubExpensesChange={setSubExpenses} />
          </div>
        )}

        <div className="col-span-1 flex flex-col items-stretch justify-end gap-2 sm:col-span-2 sm:flex-row sm:items-end md:col-span-3">
          <button
            onClick={handleReset}
            className="w-full rounded bg-rose-500 p-2 text-white hover:bg-rose-600 sm:w-auto"
          >
            {t("tripInformationPage.reset")}
          </button>

          <button
            type="button"
            onClick={handleAdd}
            disabled={
              formData.expenseHead === "servicing" && subExpenses.length === 0
            }
            className={`w-full rounded p-2 text-white sm:w-auto ${
              formData.expenseHead === "servicing" && subExpenses.length === 0
                ? "cursor-not-allowed bg-gray-400"
                : "bg-info-600/40 hover:bg-info-600/60"
            }`}
          >
            {editingId
              ? t("tripInformationPage.update")
              : t("tripInformationPage.add")}
          </button>
        </div>
      </div>

      {/* Submit */}
      <button
        className="mx-auto mt-6 flex items-center justify-center gap-2 rounded bg-green-500 px-4 py-2 text-white hover:bg-green-600 disabled:opacity-70"
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
        )}
        {loading
          ? t("tripInformationPage.submitting")
          : t("tripInformationPage.submit")}
      </button>
    </div>
  );
}
