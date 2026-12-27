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
import { paymentTypes } from "@/data/selectDemoData.js";
import TripSuspenseIssueService from "@/services/TripSuspenseIssueService.js";
import Card from "@/components/ui/Card.jsx";
import { useTranslation } from "react-i18next";

const suspenseIssueService = new TripSuspenseIssueService();

// ─── helper: map one raw expense item → row shape ────────────────────────────
const mapItemToRow = (item, payableAccountLedgerName = "") => ({
  id: item?.id,
  paymentMethod: item?.payment_method || "",
  voucherNumber: item?.voucher_number || "",
  expenseHead: item?.accountLedgerName?.id || item?.expense_head_id || "",
  paymentHead_id:
    item?.bank?.id ||
    item?.payableAccountLedgerName?.id ||
    item?.paymentHead_id ||
    "",
  payableAccountLedgerName:
    payableAccountLedgerName || item?.payableAccountLedgerName?.name || "",
  date: item?.date?.split(" ")[0] || item?.date?.split("T")[0] || "",
  amount: item?.amount || "",
  note: item?.note || "",
  subExpenses: item?.subExpenses || [],
  isNew: false,
  isEdited: false,
});

export default function SettlementExp({
  data = [],
  setExpenses,
  loading,
  settlementId,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "tripSettlements",
  });
  const columns = [
    t("expense_head"),
    t("voucher_number"),
    t("payment_method"),
    t("payment_head"),
    t("date"),
    t("amount"),
    "",
  ];
  const translatedPaymentTypes = paymentTypes.map((option) => ({
    ...option,
    label: t(`payment_type_${option.value.replaceAll(" ", "_")}`),
  }));
  const [subExpenses, setSubExpenses] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [deleteExpenseIds, setDeleteExpenseIds] = useState([]);
  const [error, setError] = useState("");
  const [driverExpOption, setDriverExpOption] = useState([]);
  const [rows, setRows] = useState([]);

  const { expensesAllData, bankListsData, fetchData } = useGlobalData();
  const driverId = data?.[0]?.driver_id || data?.[0]?.employee?.employeeId;

  useEffect(() => {
    if (expensesAllData.length === 0) fetchData("expenseNames");
    if (bankListsData.length === 0) fetchData("bankLists");
  }, [bankListsData.length, expensesAllData.length, fetchData]);

  // ─── SINGLE unified rows init effect ─────────────────────────────────────────
  // Parent passes key={settlementId || "create"} so this component fully
  // remounts on settlementId change — no stale state, no guard refs needed.
  useEffect(() => {
    if (!data?.length) {
      setRows([]);
      return;
    }

    let cancelled = false;

    const initRows = async () => {
      if (!settlementId) {
        // ── CREATE MODE: no async needed ────────────────────────────────
        const mapped = data.map((item) => mapItemToRow(item));
        if (!cancelled) setRows(mapped);
        return;
      }

      // ── EDIT MODE: fetch payment head labels async ───────────────────
      const mapped = await Promise.all(
        data.map(async (item) => {
          let payableAccountLedgerName =
            item?.payableAccountLedgerName?.name || "";

          try {
            const res = await suspenseIssueService.getPaymentHeadOptions({
              payment_method: item?.payment_method,
              driver_id: driverId,
            });

            const matched = res.data.find(
              (opt) =>
                String(opt.id) ===
                String(
                  item?.bank?.id ||
                    item?.payableAccountLedgerName?.id ||
                    item?.paymentHead_id,
                ),
            );

            if (matched) {
              payableAccountLedgerName = matched.shortName || matched.name;
            }
          } catch (e) {
            console.warn("Payment head label fetch failed:", e);
          }

          return mapItemToRow(item, payableAccountLedgerName);
        }),
      );

      if (!cancelled) setRows(mapped);
    };

    initRows();

    return () => {
      cancelled = true;
    };
  }, [data, driverId, settlementId]);

  // ─── Form state ──────────────────────────────────────────────────────────────
  const [formData, setFormData] = useState({
    paymentMethod: "driver suspense",
    voucherNumber: 0,
    date: new Date().toISOString().split("T")[0],
    expenseHead: "",
    paymentHead_id: "",
    payableAccountLedgerName: "",
    subHead: "",
    amount: "",
    note: "",
  });

  // Recalc total for servicing sub-expenses
  useEffect(() => {
    if (formData.expenseHead === "servicing") {
      const total = subExpenses.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0,
      );
      setFormData((prev) => ({ ...prev, amount: total }));
    }
  }, [subExpenses, formData.expenseHead]);

  useEffect(() => {
    if (!driverId) return;

    const fetchPaymentHead = async () => {
      try {
        const res = await suspenseIssueService.getPaymentHeadOptions({
          payment_method: formData.paymentMethod,
          driver_id: driverId,
        });

        const options = res.data.map((item) => ({
          value: item.id,
          label: item.shortName || item.name,
        }));

        setDriverExpOption(options);

        // ✅ Auto-select first — set BOTH id and label
        if (
          formData.paymentMethod === "driver suspense" &&
          options.length > 0
        ) {
          setFormData((prev) => ({
            ...prev,
            paymentHead_id: options[0].value,
            payableAccountLedgerName: options[0].label, // ✅ THIS was missing
          }));
        }
      } catch (err) {
        console.warn("fetchPaymentHead error:", err);
      }
    };

    fetchPaymentHead();
  }, [driverId, formData.paymentMethod]);

  // ─── Validate duplicate expense head ─────────────────────────────────────────
  useEffect(() => {
    if (!formData.expenseHead) return;
    const exists = rows?.some(
      (row) =>
        String(row.expenseHead) === String(formData.expenseHead) &&
        row.id !== editingId,
    );
    setError(exists ? t("expense_head_exists") : "");
  }, [formData.expenseHead, rows, editingId, t]);

  // ─── Sync rows → parent expenses ─────────────────────────────────────────────
  useEffect(() => {
    setExpenses(rows);
  }, [rows, setExpenses]);

  // ─── Handlers ────────────────────────────────────────────────────────────────
  const handleAction = (id) => {
    const row = rows.find((r) => r.id === id);
    setRows((prev) => prev.filter((r) => r.id !== id));
    if (row && !row.isNew) {
      setDeleteExpenseIds((prev) => [...prev, id]);
    }
  };

  const handleChange = (e) => {
    const { name, value, label } = e.target;

    console.log("e", e);

    if (name === "paymentMethod") {
      setFormData((prev) => ({
        ...prev,
        paymentMethod: value,
        paymentHead_id: "",
        payableAccountLedgerName: "",
      }));
      return;
    }

    // if (name === "paymentHead_id") {
    //   setFormData((prev) => ({
    //     ...prev,
    //     paymentHead_id: value,
    //     payableAccountLedgerName: label,
    //   }));
    //   return;
    // }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEdit = (row) => {
    setEditingId(row.id);
    setFormData({
      paymentMethod: row.paymentMethod || "",
      voucherNumber: row.voucherNumber || "",
      date: row.date || "",
      expenseHead: row.expenseHead || "",
      paymentHead_id: row.paymentHead_id || "",
      payableAccountLedgerName: row.payableAccountLedgerName || "",
      subHead: row.subHead || "",
      amount: row.amount || "",
      note: row.note || "",
    });
    setSubExpenses(row.subExpenses || []);
  };

  const handleAdd = () => {
    if (formData.expenseHead === "servicing" && subExpenses.length === 0) {
      alert(t("sub_expense_required"));
      return;
    }
    if (!formData.amount && formData.expenseHead !== "servicing") return;

    if (editingId) {
      setRows((prev) =>
        prev.map((row) =>
          row.id === editingId
            ? { ...row, ...formData, subExpenses, isEdited: !row.isNew }
            : row,
        ),
      );
    } else {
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

    setEditingId(null);
    setFormData({
      paymentMethod: "driver suspense",
      voucherNumber: 0,
      date: "",
      expenseHead: "",
      paymentHead_id: "",
      payableAccountLedgerName: "",
      subHead: "",
      amount: "",
      note: "",
    });
    setSubExpenses([]);
  };

  const handleReset = () => {
    setFormData({
      paymentMethod: "driver suspense",
      voucherNumber: 0,
      date: "",
      expenseHead: "",
      paymentHead_id: "",
      payableAccountLedgerName: "",
      subHead: "",
      amount: "",
      note: "",
    });
    setEditingId(null);
    setSubExpenses([]);
  };

  const totalAmount = rows?.reduce(
    (acc, row) => acc + Number(row.amount || 0),
    0,
  );

  console.log("rows", rows);

  return (
    <Card title={t("expense_list")}>
      <div>
        {/* Table */}
        <ModalTable columns={columns} total={totalAmount} type="settlement">
          {rows?.map((row) => (
            <BTR key={row.id}>
              <TD className="py-2">
                {expensesAllData.find((item) => item.value === row.expenseHead)
                  ?.label || "-"}
              </TD>
              <TD className="py-2">{row.voucherNumber || "0"}</TD>
              <TD className="py-2 capitalize">{row.paymentMethod || "-"}</TD>
              <TD className="py-2 capitalize">
                {row.payableAccountLedgerName || "-"}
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
        <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 md:grid-cols-5">
          <div>
            <LabelField htmlFor="expenseHead">{t("expense_head")}</LabelField>
            <SelectField
              placeholder={t("select_expense_head")}
              name="expenseHead"
              options={expensesAllData}
              value={formData.expenseHead}
              onChange={handleChange}
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>

          <div>
            <LabelField htmlFor="voucherNumber">
              {t("voucher_number")}
            </LabelField>
            <InputField
              placeholder={t("voucher_number")}
              name="voucherNumber"
              value={formData.voucherNumber === 0 ? 0 : formData.voucherNumber}
              onChange={handleChange}
            />
          </div>

          <div>
            <LabelField htmlFor="date">{t("date")}</LabelField>
            <DatePickerField
              name="date"
              value={formData.date || ""}
              onChange={(date) =>
                handleChange({ target: { name: "date", value: date } })
              }
            />
          </div>

          <div>
            <LabelField htmlFor="paymentMethod">{t("payment_type")}</LabelField>
            <SelectField
              placeholder={t("select_payment_type")}
              name="paymentMethod"
              options={translatedPaymentTypes}
              value={formData.paymentMethod}
              onChange={handleChange}
            />
          </div>

          <div>
            <LabelField htmlFor="paymentHead_id">
              {t("payment_head")}
            </LabelField>
            <SelectField
              placeholder={t("select_payment_head")}
              name="paymentHead_id"
              options={driverExpOption}
              value={formData.paymentHead_id}
              onChange={(e) => {
                const value = e.target.value;
                const label =
                  driverExpOption.find((i) => String(i.value) === String(value))
                    ?.label || "";

                setFormData((prev) => ({
                  ...prev,
                  paymentHead_id: value,
                  payableAccountLedgerName: label, // ✅ set directly
                }));
              }}
            />
          </div>

          {formData.expenseHead !== "servicing" ? (
            <>
              <div>
                <LabelField htmlFor="amount">{t("amount")}</LabelField>
                <InputField
                  placeholder={t("amount")}
                  name="amount"
                  type="number"
                  value={formData.amount}
                  onChange={handleChange}
                />
              </div>
              <div>
                <LabelField htmlFor="note">{t("note")}</LabelField>
                <TextareaField
                  placeholder={t("note")}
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
              {t("reset")}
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
              {editingId ? t("update") : t("add")}
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}
