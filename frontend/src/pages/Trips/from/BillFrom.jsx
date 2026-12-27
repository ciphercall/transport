import React, { useEffect, useState } from "react";
import Card from "@/pages/Trips/Card.jsx";
import {
  DatePickerField,
  InputField,
  SelectField,
  TextareaField,
} from "@/components/ui/FromField.jsx";
import { PlusIcon } from "@heroicons/react/16/solid";
import { supplierName } from "@/data/selectDemoData.js";
import AddNewSupplierFrom from "./AddNewSupplierFrom";
import Modal from "@/components/ui/Modal";
import AddSupplierAndCustomer from "@/pages/Trips/from/AddSupplierAndCustomer.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import Error from "@/pages/Trips/from/Error.jsx";
import { useTranslation } from "react-i18next";

export default function BillFrom({
  title,
  billFromData = {},
  setBillFromData,
  type = "supplier",
  dealers = [],
  heads = [],
  validation,
}) {
  const { t } = useTranslation("translation", { keyPrefix: "tripBookingPage" });
  const [showAddSupplierModal, setShowAddSupplierModal] = useState(false);
  const [addedSuppliers, setAddedSuppliers] = useState([]);
  const [amountDisplay, setAmountDisplay] = useState(
    billFromData.amount !== undefined
      ? String(billFromData.amount)
      : type === "supplier"
        ? "0"
        : "",
  );

  const { suppliersData, expensesAllData, incomesAllData, fetchData } =
    useGlobalData();

  useEffect(() => {
    if (suppliersData.length === 0) fetchData("suppliers");
    if (expensesAllData.length === 0) fetchData("expenseNames");
    if (incomesAllData.length === 0) fetchData("incomeNames");
  }, []);

  // ✅ FIX: keep amountDisplay in sync when billFromData.amount changes externally
  // (e.g. auto-filled rent from VehicleFrom's vehicleId change)
  useEffect(() => {
    const incoming = billFromData.amount;
    const currentNumeric = amountDisplay === "" ? "" : Number(amountDisplay);

    if (incoming !== undefined && incoming !== currentNumeric) {
      setAmountDisplay(String(incoming));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [billFromData.amount]);

  const isClient = type === "client";
  const bgColor = isClient ? "bg-blue-500/30" : "bg-blue-500/30";

  const allSuppliers = [...supplierName, ...addedSuppliers];

  const handleChange = (e) => {
    const { name, value, type: inputType } = e.target;
    setBillFromData({
      ...billFromData,
      [name]:
        inputType === "number" ? (value === "" ? "" : Number(value)) : value,
    });
  };

  const handleAmountFocus = () => {
    if (amountDisplay === "0" || amountDisplay === 0) {
      setAmountDisplay("");
      setBillFromData({ ...billFromData, amount: "" });
    }
  };

  const handleAmountChange = (e) => {
    const raw = e.target.value;
    setAmountDisplay(raw);
    setBillFromData({
      ...billFromData,
      amount: raw === "" ? "" : Number(raw),
    });
  };

  const handleAmountBlur = () => {
    if (amountDisplay === "" && type === "supplier") {
      setAmountDisplay("0");
      setBillFromData({ ...billFromData, amount: 0 });
    }
  };

  const handleDateChange = (date, fieldName) => {
    handleChange({
      target: { name: fieldName, value: date },
    });
  };

  const handleAddSupplier = (supplierLabel) => {
    const maxValue = allSuppliers.reduce(
      (max, supplier) => (supplier.value > max ? supplier.value : max),
      0,
    );
    const newSupplier = { value: maxValue + 1, label: supplierLabel };
    setAddedSuppliers((prev) => [...prev, newSupplier]);
    setBillFromData({ ...billFromData, supplierId: newSupplier.value });
  };

  return (
    <Card title={title} className={`mt-5 shadow shadow-gray-400 ${bgColor}`}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {type === "supplier" && (
          <div className="flex items-center justify-between gap-2">
            <SelectField
              name="supplierId"
              className="w-full"
              options={suppliersData}
              value={billFromData.supplierId || ""}
              onChange={handleChange}
              placeholder={t("selectSupplier")}
            />
            <div
              onClick={() => setShowAddSupplierModal(true)}
              className="cursor-pointer rounded border border-green-500 bg-green-500 hover:bg-green-600"
              title={t("addNewSupplier")}
            >
              <PlusIcon className="h-[38px] w-8 p-1 text-white" />
            </div>
            {validation?.supplierId && <Error error={validation.supplierId} />}
          </div>
        )}

        <div>
          <SelectField
            name="head_id"
            options={type === "client" ? incomesAllData : expensesAllData}
            value={billFromData.head_id || ""}
            onChange={handleChange}
            placeholder={t("selectHead")}
          />
          {validation?.head_id && <Error error={validation.head_id} />}
        </div>

        <div>
          <DatePickerField
            name="date"
            value={billFromData.date || ""}
            onChange={(date) => handleDateChange(date, "date")}
          />
        </div>

        <div>
          <InputField
            placeholder={t("voucherNumber")}
            name="voucher_number"
            value={billFromData.voucher_number || ""}
            onChange={handleChange}
          />
          {validation?.voucher_number && (
            <Error error={validation.voucher_number} />
          )}
        </div>

        <div>
          <InputField
            placeholder={t("amount")}
            name="amount"
            type="number"
            value={amountDisplay}
            onFocus={handleAmountFocus}
            onChange={handleAmountChange}
            onBlur={handleAmountBlur}
          />
          {validation?.amount && <Error error={validation.amount} />}
        </div>

        {type === "supplier" && (
          <TextareaField
            placeholder={t("noteOptional")}
            name="note"
            value={billFromData.note || ""}
            onChange={handleChange}
            className="lg:col-span-1"
          />
        )}
      </div>

      <Modal
        activeModal={showAddSupplierModal}
        onClose={() => setShowAddSupplierModal(false)}
        title={t("addNewSupplier")}
        labelClass="hidden"
        centered
        className="max-w-2xl rounded-xl"
      >
        <AddSupplierAndCustomer
          onClose={() => setShowAddSupplierModal(false)}
          onAdd={handleAddSupplier}
          poweredBy="supplier"
        />
      </Modal>
    </Card>
  );
}
