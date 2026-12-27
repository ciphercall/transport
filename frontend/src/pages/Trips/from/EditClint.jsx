import React, { useState, useEffect } from "react";
import {
  LabelField,
  SelectField,
  DatePickerField,
  InputField,
  TextareaField,
} from "@/components/ui/FromField.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import TripServices from "@/services/TripServices";

const tripServices = new TripServices();

export default function EditClient({ item, onClose, handleReload }) {
  const data = item?.customer;
  const [formData, setFormData] = useState({
    customerId: "",
    referenceName: "",
    referencePhone: "",
    note: "",
    clients: [],
  });

  const { dealersData, incomesAllData, fetchData } = useGlobalData();

  useEffect(() => {
    if (dealersData.length === 0) fetchData("dealers");
    if (incomesAllData.length === 0) fetchData("incomeNames");
  }, []);

  /* =========================
     AUTO FILL EDIT DATA
  ========================= */
  useEffect(() => {
    if (!data) return;

    setFormData({
      customerId: Number(data?.customerId) || "",
      referencePhone: data?.referencePhone || "",
      referenceName: data?.customerName || "",
      clients: data?.customerBills?.map((item) => ({
        id: item?.id,
        headId: item?.head_id || "",
        // paymentMethod: item.payment_method || "",
        voucherNumber: item?.voucher_number || "",
        date: item?.date || "",
        amount: item?.amount || "",
        note: item?.note || "",
      })),
    });
  }, [data]);

  /* =========================
     HANDLERS
  ========================= */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleClientChange = (index, e) => {
    const { name, value } = e.target;
    const updatedClients = [...formData.clients];
    updatedClients[index][name] = value;

    setFormData((prev) => ({
      ...prev,
      clients: updatedClients,
    }));
  };

  const handleSubmit = async () => {
    if (!formData) return;

    const payload = {
      tripId: item.id,
      vehicleId: item.vehicle?.vehicle?.id, // ✅ fixed path
      customerId: formData.customerId,
      customerName: formData.referenceName,
      referencePhone: formData.referencePhone,
      note: formData.note,

      clintBill: formData.clients.map((row) => ({
        customerId: formData.customerId,
        id: row.id,
        billType: row.headId,
        voucherNumber: row.voucherNumber,
        date: row.date,
        amount: row.amount,
        note: row.note || "",
      })),
    };

    console.log("payload", payload);

    try {
      const res = await tripServices.SingleCustomerUpdate(item.id, payload);
      console.log("res", res);
      onClose();
      handleReload();
    } catch (error) {
      console.error(error);
    }
  };

  console.log("formData", formData);

  /* =========================
     UI
  ========================= */
  return (
    <div>
      {/* ================= HEADER INFO ================= */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <LabelField>Clint Name</LabelField>
          <SelectField
            name="customerId"
            options={dealersData}
            value={formData.customerId}
            onChange={handleChange}
            placeholder="Select Client"
          />
        </div>

        <div>
          <LabelField>Reference Name</LabelField>
          <InputField
            name="referenceName"
            value={formData.referenceName}
            onChange={handleChange}
          />
        </div>

        <div>
          <LabelField>Reference Phone</LabelField>
          <InputField
            name="referencePhone"
            value={formData.referencePhone}
            onChange={handleChange}
          />
        </div>

        <div>
          <LabelField>Notes</LabelField>
          <TextareaField
            name="note"
            value={formData.note}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* ================= MULTI CLIENT SECTION ================= */}
      <div className="mt-6 space-y-4">
        <h3 className="text-lg font-semibold">Client Income Details</h3>

        {formData.clients.map((client, index) => (
          <div
            key={client.id}
            className="grid grid-cols-1 gap-4 rounded border p-4 md:grid-cols-4"
          >
            <div>
              <LabelField>Income Head</LabelField>
              <SelectField
                options={incomesAllData}
                name="headId"
                value={client.headId}
                onChange={(e) => handleClientChange(index, e)}
              />
            </div>

            {/*<div>*/}
            {/*  <LabelField>Payment Method</LabelField>*/}
            {/*  <SelectField*/}
            {/*    name="paymentMethod"*/}
            {/*    value={client.paymentMethod}*/}
            {/*    onChange={(e) => handleClientChange(index, e)}*/}
            {/*    options={[*/}
            {/*      { label: "Cash", value: "cash" },*/}
            {/*      { label: "Bank", value: "bank" },*/}
            {/*    ]}*/}
            {/*  />*/}
            {/*</div>*/}

            <div>
              <LabelField>Voucher No</LabelField>
              <InputField
                name="voucherNumber"
                value={client.voucherNumber}
                onChange={(e) => handleClientChange(index, e)}
              />
            </div>

            <div>
              <LabelField>Date</LabelField>
              <DatePickerField
                name="date"
                value={client.date}
                onChange={(e) => handleClientChange(index, e)}
              />
            </div>

            <div>
              <LabelField>Amount</LabelField>
              <InputField
                name="amount"
                value={client.amount}
                onChange={(e) => handleClientChange(index, e)}
              />
            </div>

            {/*<div className="md:col-span-3">*/}
            {/*  <LabelField>Note</LabelField>*/}
            {/*  <InputField*/}
            {/*    name="note"*/}
            {/*    value={client.note}*/}
            {/*    onChange={(e) => handleClientChange(index, e)}*/}
            {/*  />*/}
            {/*</div>*/}
          </div>
        ))}
      </div>

      {/* ================= ACTION ================= */}
      <div className="mt-6 flex justify-end border-t pt-4">
        <button
          onClick={handleSubmit}
          className="rounded bg-green-600 px-6 py-2 text-white hover:bg-green-700"
        >
          Update
        </button>
      </div>
    </div>
  );
}
