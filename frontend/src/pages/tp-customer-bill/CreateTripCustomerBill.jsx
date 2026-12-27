import { useState, useEffect } from "react";
import TripCustomerBillFrom from "./from/TripCustomerBillFrom";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import TripServices from "@/services/TripServices";
import TripCustomerBillService from "@/services/TripCustomerBillService";
import BackButton from "@/components/ui/BackButton.jsx";
import { useTranslation } from "react-i18next";

const tripService = new TripServices();

export default function CreateTripCustomerBill() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [tripCustomer, setTripCustomer] = useState([]);
  const [client, setClient] = useState([]);

  const [tripCusBlFrom, setTripCusBlFrom] = useState({
    trip_id: "",
    customer_id: "",
    _clientIndex: null,
    head_id: "",
    reference_name: "",
    reference_phone: "",
    trip_type: "",
    load_point: "",
    unload_point: "",
    date: "",
    voucher_number: "",
    amount: "",
    note: "",
  });

  // ── Fetch clients when trip changes ──────────────────────────────────────
  useEffect(() => {
    if (!tripCusBlFrom.trip_id) {
      setTripCustomer([]);
      setClient([]);
      return;
    }

    const fetchData = async () => {
      try {
        const res = await tripService.getOne(tripCusBlFrom.trip_id);
        const clients = res?.clients || [];

        // ✅ value starts from 1 — never falsy
        const customerOptions = clients.map((item, index) => ({
          value: index + 1,
          customerId: item.customerId,
          label: `${item.referenceName} (Bill-${index + 1}) — ${item.tripType}`,
        }));

        setTripCustomer(customerOptions);
        setClient(clients);

        // Reset customer fields when trip changes
        setTripCusBlFrom((prev) => ({
          ...prev,
          customer_id: "",
          _clientIndex: null,
          reference_name: "",
          reference_phone: "",
          trip_type: "",
          load_point: "",
          unload_point: "",
        }));
      } catch (error) {
        console.error("Error fetching trip:", error);
      }
    };

    fetchData();
  }, [tripCusBlFrom.trip_id]);

  // ── Auto-fill when customer selected ─────────────────────────────────────
  useEffect(() => {
    // ✅ simple falsy check works now since values are 1,2,3...
    if (!tripCusBlFrom._clientIndex || client.length === 0) return;

    // ✅ convert 1-based back to 0-based for array access
    const matched = client[tripCusBlFrom._clientIndex - 1];
    if (!matched) return;

    console.log("matced", matched);

    setTripCusBlFrom((prev) => ({
      ...prev,
      reference_name: matched.referenceName || "",
      reference_phone: matched.referencePhone || "",
      trip_type: matched.tripType || "",
      load_point: [Number(matched.loadPointIds)] || "",
      unload_point: [Number(matched.unloadPointIds)] || "",
    }));
  }, [client, tripCusBlFrom._clientIndex]);

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      trip_id: tripCusBlFrom.trip_id,
      customer_id: tripCusBlFrom.customer_id,
      head_id: tripCusBlFrom.head_id,
      reference_name: tripCusBlFrom.reference_name,
      reference_phone: tripCusBlFrom.reference_phone,
      trip_type: tripCusBlFrom.trip_type,
      load_point: tripCusBlFrom.load_point,
      unload_point: tripCusBlFrom.unload_point,
      date: tripCusBlFrom.date,
      voucher_number: tripCusBlFrom.voucher_number,
      amount: tripCusBlFrom.amount,
      note: tripCusBlFrom.note,
    };

    try {
      const tripCustomerBillService = new TripCustomerBillService();
      await tripCustomerBillService.create(payload);
      toast.success(t("tripCustomerBills.created_successfully"));
      navigate("/trip-customer-bills");
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error(t("tripCustomerBills.submit_error"));
    }
  };

  // ── Reset ─────────────────────────────────────────────────────────────────
  const handleReset = () => {
    setTripCusBlFrom({
      trip_id: "",
      customer_id: "",
      _clientIndex: null,
      head_id: "",
      reference_name: "",
      reference_phone: "",
      trip_type: "",
      load_point: [],
      unload_point: [],
      date: "",
      voucher_number: "",
      amount: "",
      note: "",
    });
    setTripCustomer([]);
    setClient([]);
  };

  console.log("trip from", tripCusBlFrom);

  return (
    <div>
      <div className="my-2 flex justify-end gap-4">
        <BackButton link={"/trip-customer-bills"} />
      </div>

      <TripCustomerBillFrom
        tripCusBlFrom={tripCusBlFrom}
        setTripCusBlFrom={setTripCusBlFrom}
        tripCustomer={tripCustomer}
      />

      <div className="mt-6 flex justify-end gap-2">
        <button
          type="reset"
          className="rounded bg-red-500 px-4 py-2 font-bold text-white"
          onClick={handleReset}
        >
          {t("tripCustomerBills.reset")}
        </button>
        <button
          className="rounded bg-green-500 px-4 py-2 font-bold text-white hover:bg-green-700"
          onClick={handleSubmit}
        >
          {t("tripCustomerBills.submit")}
        </button>
      </div>
    </div>
  );
}
