import React, { useEffect, useState } from "react";
import ModalTable from "@/pages/Trips/from/ModalTable.jsx";
import {
  DatePickerField,
  InputField,
  LabelField,
  SelectField,
} from "@/components/ui/FromField.jsx";
import { TrashIcon } from "@heroicons/react/16/solid";
import { BTR, TD } from "@/components/ui/newTable/TableUi.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import TripServices from "@/services/TripServices.js";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";

const tripServices = new TripServices();
export default function AddSupplierBill({ data = [], onClose, handleReload }) {
  const { t } = useTranslation();
  const supplierBills = Array.isArray(data?.suppliers) ? data.suppliers : [];
  const supplier = supplierBills.find((item) => item?.supplier?.id)?.supplier;
  const [supplierId, setSupplierId] = useState(supplier?.id || "");
  const columns = [
    t("tripInformationPage.bill_type"),
    t("tripInformationPage.voucher_number"),
    t("tripInformationPage.date"),
    t("tripInformationPage.amount"),
    "",
  ];
  // 🔹 State to store dynamic bill data
  const [rows, setRows] = useState(
    supplierBills.filter(Boolean).map((item) => ({
      id: item?.id || Date.now(),
      supplierId: item?.supplier?.id || "",
      supplierName: item?.supplier?.tradeName || "",
      voucherNumber: item?.voucher_number || "",
      date: item?.date?.split(" ")[0] || "",
      billType: item?.accountLedgerName?.id || "",
      head_name: item?.accountLedgerName?.name || "",
      amount: item?.amount || "",
      note: item?.note || "",
    })),
  );
  const [loading, setLoading] = useState(false);

  // 🔹 Form input states
  const [formData, setFormData] = useState({
    voucherNumber: "",
    date: dayjs().format("YYYY-MM-DD"),
    billType: "",
    amount: "",
    note: "",
  });
  const [deleteBillIds, setDeleteBillIds] = useState([]);

  const { expensesAllData, suppliersData, fetchData } = useGlobalData();

  useEffect(() => {
    if (expensesAllData.length === 0) fetchData("expenseNames");
    if (suppliersData.length === 0) fetchData("suppliers");
  }, []);

  // 🔹 Handle delete row
  const handleAction = (id) => {
    setRows((prev) => prev.filter((row) => row.id !== id));
    setDeleteBillIds((prev) => [...prev, id]);
  };

  // 🔹 Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 🔹 Add new row
  const handleAdd = () => {
    if (!supplierId || !formData.voucherNumber || !formData.amount) return;

    const newRow = {
      id: Date.now(),
      ...formData,
      supplierId,
    };

    setRows((prev) => [...prev, newRow]);
    setFormData({
      postedBy: "",
      voucherNumber: "",
      date: dayjs().format("YYYY-MM-DD"),
      billType: "",
      amount: "",
      note: "",
    });
  };

  // 🔹 Submit all data (payload)
  const handleSubmit = async () => {
    if (!supplierId) return;
    // 🔹 Normalize existing backend data
    const existingSuppliers = supplierBills.filter(Boolean).map((item) => ({
      supplierId: item.supplier?.id || "",
      billType: item.accountLedgerName?.id || "",
      voucherNumber: item.voucher_number,
      date: item.date,
      amount: String(item.amount),
      note: item.note ?? "",
    }));

    // 🔹 Filter only NEW or CHANGED rows
    const suppliersToUpload = rows.filter((row) => {
      return !existingSuppliers.some(
        (existing) =>
          existing.supplierId === row.supplierId &&
          existing.billType === row.billType &&
          existing.voucherNumber === row.voucherNumber &&
          existing.date === row.date &&
          existing.amount === String(row.amount) &&
          existing.note === (row.note ?? ""),
      );
    });

    const payload = {
      tripId: data.id,
      vehicleId: data.vehicle?.vehicle?.id,
      deleteBillIds: deleteBillIds,
      suppliers: suppliersToUpload.map((row) => ({
        supplierId: row.supplierId || supplierId,
        accountLedgerId: row.billType,
        voucher_number: row.voucherNumber,
        date: row.date,
        amount: row.amount,
        note: row.note,
      })),
    };

    try {
      setLoading(true);
      const res = await tripServices.SingleSupplierBillcreate(data.id, payload);
      console.log("res", res);
      onClose();
      handleReload();
      setLoading(false);
    } catch (err) {
      console.log("err", err);
    }

    console.log("FINAL SUBMIT PAYLOAD", payload);
  };

  const handleReset = () => {
    setFormData({
      voucherNumber: "",
      date: dayjs().format("YYYY-MM-DD"),
      billType: "",
      amount: "",
      note: "",
    });
  };

  console.log(deleteBillIds);

  return (
    <div>
      {supplier ? (
        <div className="pb-2">
          {supplier.tradeName} - {supplier.phone}
        </div>
      ) : (
        <div className="pb-2">
          <LabelField>{t("tripInformationPage.supplier")}</LabelField>
          <SelectField
            name="supplierId"
            options={suppliersData}
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
            placeholder={t("tripInformationPage.select_supplier")}
          />
        </div>
      )}
      {/* Table */}
      <ModalTable columns={columns}>
        {rows.map((row) => (
          <BTR key={row.id}>
            <TD className="py-2">
              {row.head_name ??
                expensesAllData.find((item) => item.value === row.billType)
                  ?.label ??
                row.billType}
            </TD>
            <TD className="py-2">{row?.voucherNumber}</TD>
            <TD className="py-2">{row?.date}</TD>
            <TD className="py-2">{row?.amount}</TD>
            <TD className="py-2">
              <button onClick={() => handleAction(row.id)}>
                <TrashIcon className="h-5 w-5 cursor-pointer text-rose-500 hover:text-rose-600" />
              </button>
            </TD>
          </BTR>
        ))}
      </ModalTable>

      {/* Form to Add new Bill */}
      <div className="mt-10 grid grid-cols-1 gap-4 rounded border border-gray-500 p-4 md:grid-cols-3">
        <div>
          <LabelField htmlFor="billType">
            {t("tripInformationPage.head")}
          </LabelField>
          <SelectField
            placeholder={t("tripInformationPage.head")}
            name="billType"
            options={expensesAllData}
            value={formData.billType}
            onChange={handleChange}
          />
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
            onChange={(date) => {
              handleChange({
                target: {
                  name: "date",
                  value: date,
                },
              });
            }}
          />
        </div>

        <div>
          <LabelField htmlFor="amount">
            {t("tripInformationPage.amount")}
          </LabelField>
          <InputField
            placeholder={t("tripInformationPage.amount")}
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
          />
        </div>

        <div>
          <LabelField htmlFor="amount">
            {t("tripInformationPage.note")}
          </LabelField>
          <InputField
            placeholder={t("tripInformationPage.note")}
            type="text"
            name="note"
            value={formData.note}
            onChange={handleChange}
          />
        </div>

        <div className="col-span-1 flex flex-col items-stretch justify-end gap-2 md:col-span-3 md:flex-row md:items-end">
          <button
            onClick={handleReset}
            className="w-full rounded bg-rose-600 p-2 text-white hover:bg-rose-500 md:w-auto"
          >
            {t("tripInformationPage.reset")}
          </button>

          <button
            type="button"
            onClick={handleAdd}
            disabled={!supplierId}
            className="w-full rounded bg-info-600/40 px-4 py-2 text-white hover:bg-info-600/60 md:w-auto"
          >
            {t("tripInformationPage.add")}
          </button>
        </div>
      </div>

      {/* Submit All */}
      <button
        className="mx-auto mt-6 flex items-center justify-center gap-2 rounded bg-green-500 px-4 py-2 text-white hover:bg-green-600 disabled:opacity-70"
        onClick={handleSubmit}
        disabled={loading || !supplierId}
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
