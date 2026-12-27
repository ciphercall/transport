import { useState, useEffect } from "react";
import TripSupplierBillFrom from "./from/TripSupplierBillFrom";

import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";

// Services
import TripServices from "@/services/TripServices";
import DealerService from "@/services/DealerService";
import AccountLedgerNameService from "@/services/AccountLedgerNameService";
import TripSupplierBillService from "@/services/TripSupplierBillService";
import BackButton from "@/components/ui/BackButton.jsx";
import { useTranslation } from "react-i18next";

export default function CreateTripSupplierBill() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  // ✅ State DB columns
  const [tripSupBlFrom, setTripSupBlFrom] = useState({
    trip_id: "",
    supplierId: "",
    head_id: "",
    date: "",
    voucher_number: "",
    amount: "",
    note: "",
    // cr_by: "",
    // app_by: "",
    // status: "pending",
  });

  const [trips, setTrips] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [heads, setHeads] = useState([]);

  const tripService = new TripServices();
  const dealerService = new DealerService();
  const accountLedgerNameService = new AccountLedgerNameService();

  // 🟢 Load trip, supplier, head data
  useEffect(() => {
    (async () => {
      try {
        const [tData, sData, hData] = await Promise.all([
          tripService.getAll2(),
          dealerService.getSupplierTransporterDealList(),
          accountLedgerNameService.getAll(),
        ]);

        setTrips(
          (tData?.data || []).map((i) => ({
            label: i.tripTitle,
            value: i.id,
          })),
        );

        const suppList = Array.isArray(sData)
          ? sData
          : sData?.mergedData || sData?.data || [];
        setSuppliers(
          suppList.map((item) => ({ label: item.tradeName, value: item.id })),
        );
        setHeads(hData.map((i) => ({ label: i.name, value: i.id })));
      } catch (error) {
        console.error("Error loading dropdown data:", error);
      }
    })();
  }, []);

  // 🟢 Submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      trip_id: tripSupBlFrom.trip_id,
      supplierId: tripSupBlFrom.supplierId,
      head_id: tripSupBlFrom.head_id,
      date: tripSupBlFrom.date,
      voucher_number: tripSupBlFrom.voucher_number,
      amount: tripSupBlFrom.amount,
      note: tripSupBlFrom.note,
      // cr_by: tripSupBlFrom.cr_by || 1,
      // app_by: tripSupBlFrom.app_by || null,
      // status: tripSupBlFrom.status,
    };

    console.log("Payload:", payload);

    try {
      const tripSupplierBillService = new TripSupplierBillService();
      await tripSupplierBillService.create(payload);
      toast.success(t("tripSupplierBills.created_successfully"));
      navigate("/trip-supplier-bills");
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error(t("tripSupplierBills.submit_error"));
    }
  };

  // 🟢 Reset
  const handleReset = () => {
    setTripSupBlFrom({
      trip_id: "",
      supplierId: "",
      head_id: "",
      date: "",
      voucher_number: "",
      amount: "",
      note: "",
      // cr_by: "",
      // app_by: "",
      // status: "pending",
    });
  };

  return (
    <div>
      <div className="my-2 flex justify-end gap-4">
        <BackButton link={"/trip-supplier-bills"} />
      </div>

      <TripSupplierBillFrom
        trips={trips}
        suppliers={suppliers}
        heads={heads}
        tripSupBlFrom={tripSupBlFrom}
        setTripSupBlFrom={setTripSupBlFrom}
      />

      <div className="mt-6 flex justify-end gap-2">
        <button
          type="reset"
          className="rounded bg-red-500 px-4 py-2 font-bold text-white"
          onClick={handleReset}
        >
          {t("tripSupplierBills.reset")}
        </button>
        <button
          className="rounded bg-green-500 px-4 py-2 font-bold text-white hover:bg-green-700"
          onClick={handleSubmit}
        >
          {t("tripSupplierBills.submit")}
        </button>
      </div>
    </div>
  );
}
