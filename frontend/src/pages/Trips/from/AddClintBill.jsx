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
import TripServices from "@/services/TripServices";

const tripServices = new TripServices();
const columns = ["Bill type", "Voucher Number", "Date", "Amount", ""];

export default function AddClintBill({ data = [], onClose, handleReload }) {
  // 🔹 State to store dynamic bill data
  const [rows, setRows] = useState(
    data?.customer?.customerBills?.map((item) => ({
      id: item?.id || Date.now(),
      voucherNumber: item?.voucher_number || "",
      date: item?.date?.split(" ")[0] || "",
      billType: item?.id || "",
      head_id: item?.head_id || "",
      head_name: item?.head_name,
      amount: item?.amount || "",
      note: item?.note || "",
      isExisting: true, // ✅ IMPORTANT
    })),
  );
  const [deleteBillIds,setDeleteBillIds] = useState([])

  console.log("Head Name", data);

  // 🔹 Form input states
  const [formData, setFormData] = useState({
    postedBy: "miraz",
    voucherNumber: "",
    date: "",
    billType: "",
    amount: "",
    note: "",
  });

  const { incomesAllData, fetchData } = useGlobalData();

  useEffect(() => {
    if (incomesAllData.length === 0) fetchData("incomeNames");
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
    if (!formData.voucherNumber || !formData.amount) return;

    const newRow = {
      id: Date.now(),
      ...formData,
      isExisting: false, // ✅ NEW ITEM
    };
    setRows((prev) => [...prev, newRow]);
    setFormData({
      postedBy: "",
      voucherNumber: "",
      date: "",
      billType: "",
      amount: "",
      note: "",
    });
  };

  // 🔹 Submit all data (payload)
  const handleSubmit = async () => {
    const newBills = rows.filter((row) => !row.isExisting);

    const payload = {
      tripId: data.id,
      vehicleId: data.vehicle?.vehicle?.id,
      customerId: data.customer?.customerId,
      deleteBillIds: deleteBillIds,
      clintBill: newBills.map((row) => ({
        customerId: data.customer?.customerId,
        billType: row.head_id,
        voucherNumber: row.voucherNumber,
        date: row.date,
        amount: row.amount,
        note: row.note || "",
      })),
    };

    console.log("payload", payload);

    try {
      await tripServices.SingleCustomerBillCreate(data.id, payload);
      onClose();
      handleReload();
    } catch (error) {
      console.error(error);
    }
  };

  const handleReset = () => {
    setFormData({
      voucherNumber: "",
      date: "",
      billType: "",
      amount: "",
      note: "",
    });
  };

  console.log("data", data);

  return (
    <div>
      <div class="py-1">
        {data.customer.customerInfo.tradeName}({" "}
        <span>{data.customer.customerInfo.dealerCode} </span>)-
        {data.customer.customerInfo.phone}
      </div>
      {/* Table */}
      <ModalTable columns={columns}>
        {rows?.map((row) => (
          <BTR key={row.id}>
            <TD className="py-2">
              {row.head_name ??
                incomesAllData.find((item) => item.value === row.head_id)
                  ?.label ??
                row.head_id}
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
      <div className="mt-10 grid grid-cols-3 gap-4 rounded border border-gray-500 p-4">
        <div>
          <LabelField htmlFor="head_id">Head</LabelField>
          <SelectField
            placeholder="select head"
            name="head_id"
            options={incomesAllData}
            value={formData.head_id}
            onChange={handleChange}
          />
        </div>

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
          <LabelField htmlFor="amount">Amount</LabelField>
          <InputField
            placeholder="Amount"
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
          />
        </div>

        <div>
          <LabelField htmlFor="note">Note</LabelField>
          <InputField
            placeholder="Note"
            type="note"
            name="note"
            value={formData.note}
            onChange={handleChange}
          />
        </div>

        <div className="flex items-end justify-end gap-2">
          <button
            onClick={handleReset}
            className="rounded bg-rose-600 p-2 text-white hover:bg-rose-500"
          >
            Reset
          </button>

          <button
            type="button"
            onClick={handleAdd}
            className="rounded bg-info-600/40 px-4 py-2 text-white hover:bg-info-600/60"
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
