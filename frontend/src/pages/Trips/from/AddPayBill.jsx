import React, { useState } from "react";
import ModalTable from "@/pages/Trips/from/ModalTable.jsx";
import {
  DatePickerField,
  InputField,
  LabelField,
  SelectField,
  TextareaField,
} from "@/components/ui/FromField.jsx";
import { TrashIcon } from "@heroicons/react/16/solid";
import { BTR, TD } from "@/components/ui/newTable/TableUi.jsx";
import { paymentTypes } from "@/data/selectDemoData.js";

const columns = [
  "Posted by",
  "Voucher Number",
  "Date",
  "Payment type",
  "Amount",
  "",
];

export default function AddPayBill({ data = [] }) {
  // 🔹 State to store dynamic bill data
  const [rows, setRows] = useState(
    data.map((item) => ({
      id: item?.id || Date.now(),
      postedBy: item?.postedBy || "",
      voucherNumber: item?.voucher_number || "",
      date: item?.date_time?.split(" ")[0] || "",
      payType: item?.bill_info?.name || "",
      amount: item?.amount || "",
      note: item?.note || "",
    })),
  );

  // 🔹 Form input states
  const [formData, setFormData] = useState({
    postedBy: "",
    voucherNumber: "",
    date: "",
    payType: "",
    amount: "",
    note: "",
  });

  // 🔹 Handle delete row
  const handleAction = (id) => {
    setRows((prev) => prev.filter((row) => row.id !== id));
  };

  // 🔹 Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 🔹 Handle select + date inputs separately
  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 🔹 Add new row
  const handleAdd = () => {
    if (!formData.voucherNumber || !formData.amount) return;

    const newRow = {
      id: Date.now(),
      ...formData,
      postedBy: "miraz",
    };

    setRows((prev) => [...prev, newRow]);
    setFormData({
      postedBy: "miraz",
      voucherNumber: "",
      date: "",
      payType: "",
      amount: "",
      note: "",
    });
  };

  // 🔹 Submit all data (payload)
  const handleSubmit = () => {
    console.log("Payload:", rows);
  };

  return (
    <div>
      {/* Table */}
      <ModalTable columns={columns}>
        {rows.map((row) => (
          <BTR key={row.id}>
            <TD className="py-2">{row.postedBy}</TD>
            <TD className="py-2">{row.voucherNumber}</TD>
            <TD className="py-2">{row.date}</TD>
            <TD className="py-2">{row.payType}</TD>
            <TD className="py-2">{Number(row.amount)}</TD>
            <TD className="py-2">
              <button onClick={() => handleAction(row.id)}>
                <TrashIcon className="h-5 w-5 cursor-pointer text-rose-500 hover:text-rose-600" />
              </button>
            </TD>
          </BTR>
        ))}
      </ModalTable>

      {/* Form to Add new Bill */}
      <div className="mt-10 grid grid-cols-3 gap-4 rounded border border-gray-500 p-4">
        <div>
          <LabelField htmlFor="voucherNumber">Voucher Number</LabelField>
          <InputField
            placeholder="Voucher Number"
            name="voucherNumber"
            value={formData.voucherNumber}
            onChange={handleChange}
          />
        </div>

        <div>
          <LabelField htmlFor="date">Date</LabelField>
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
          <LabelField htmlFor="payType">Payment Type</LabelField>
          <SelectField
            placeholder="Payment Type..."
            name="payType"
            options={paymentTypes}
            value={formData.payType}
            onChange={handleChange}
          />
        </div>

        <div>
          <LabelField htmlFor="amount">Amount</LabelField>
          <InputField
            placeholder="Amount"
            name="amount"
            type="number"
            value={formData.amount}
            onChange={handleChange}
          />
        </div>

        <div>
          <LabelField htmlFor="note">Note</LabelField>
          <TextareaField
            placeholder="Note"
            name="note"
            value={formData.note}
            onChange={handleChange}
          />
        </div>

        <div className="flex items-end justify-end">
          <button
            type="button"
            onClick={handleAdd}
            className="rounded bg-info-600/40 p-2 text-white hover:bg-info-600/60"
          >
            Add
          </button>
        </div>
      </div>

      {/* Submit All */}
      <button
        onClick={handleSubmit}
        className="mx-auto mt-4 block rounded bg-green-600 p-2 px-6 text-white hover:bg-green-800"
      >
        Submit
      </button>
    </div>
  );
}
