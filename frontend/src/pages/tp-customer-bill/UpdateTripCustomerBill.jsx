import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import TripCustomerBillUpdate from "./from/TripCustomerBillUpdate";
import BackButton from "@/components/ui/BackButton.jsx";
import { useTranslation } from "react-i18next";

// Services
import TripServices from "@/services/TripServices";
import DealerService from "@/services/DealerService";
import AccountLedgerNameService from "@/services/AccountLedgerNameService";
import TripCustomerBillService from "@/services/TripCustomerBillService";

export default function UpdateTripCustomerBill() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();

  const [tripCusBlFrom, setTripCusBlFrom] = useState({
    trip_id: "",
    customer_id: "",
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
  const [customers, setCustomers] = useState([]);
  const [heads, setHeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const tripService = new TripServices();
  const dealerService = new DealerService();
  const accountLedgerNameService = new AccountLedgerNameService();
  const tripCustomerBillService = new TripCustomerBillService();

  // 🔹 Load dropdown data (trip, customer)
  useEffect(() => {
    (async () => {
      try {
        const [tData, sData, hData] = await Promise.all([
          tripService.getAll2(),
          dealerService.getCustomerPartnerDealList(),
          accountLedgerNameService.getAllIncomeNames(),
        ]);

        setTrips(
          (tData?.data || []).map((i) => ({
            label: i.tripTitle,
            value: i.id,
          })),
        );

        const cusList = Array.isArray(sData)
          ? sData
          : sData?.mergedData || sData?.data || [];
        setCustomers(
          cusList.map((item) => ({ label: item.tradeName, value: item.id })),
        );
        setHeads(
          (Array.isArray(hData) ? hData : []).map((i) => ({
            label: i.name,
            value: i.id,
          })),
        );
      } catch (error) {
        console.error("Error loading dropdown data:", error);
        toast.error(t("tripCustomerBills.options_load_error"));
      }
    })();
  }, []);

  // 🔹 Load existing area data for update
  useEffect(() => {
    (async () => {
      try {
        const res = await tripCustomerBillService.getOne(id);
        const data = res?.data || res;

        setTripCusBlFrom({
          trip_id: data.trip?.id ?? data.trip_id ?? "",
          customer_id: data.customer?.id ?? data.customer_id ?? "",
          head_id: data.accountLedgerName?.id ?? data.head?.id ?? data.head_id ?? "",
          date: data.date ? String(data.date).slice(0, 10) : "",
          voucher_number: data.voucher_number || "",
          amount: data.amount || "",
          note: data.note || "",
          // cr_by: data.cr_by || "",
          // app_by: data.app_by || "",
          // status: data.status || "pending",
        });
      } catch (err) {
        console.error("❌ Error loading data:", err);
        toast.error(t("tripCustomerBills.edit_load_error"));
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  // 🔹 Handle Update Submit
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (submitting) return;
    setSubmitting(true);
    try {
      const payload = { ...tripCusBlFrom };
      await tripCustomerBillService.update(id, payload);
      toast.success(t("tripCustomerBills.updated_successfully"));
      navigate("/trip-customer-bills");
    } catch (error) {
      console.error("Error updating:", error);
      toast.error(t("tripCustomerBills.update_error"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="my-2 flex justify-end gap-4">
        <BackButton link="/trip-customer-bills" />
      </div>

      {loading ? (
        <div className="p-10 text-center text-slate-400 dark:text-slate-300">
          {t("tripCustomerBills.loading_details")}
        </div>
      ) : (
        <TripCustomerBillUpdate
          trips={trips}
          customers={customers}
          heads={heads}
          tripCusBlFrom={tripCusBlFrom}
          setTripCusBlFrom={setTripCusBlFrom}
        />
      )}

      <div className="mt-6 flex justify-end gap-2">
        <button
          className="rounded bg-green-500 px-4 py-2 font-bold text-white hover:bg-green-700"
          onClick={handleUpdate}
          disabled={loading || submitting}
        >
          {submitting ? t("tripCustomerBills.updating") : t("tripCustomerBills.update")}
        </button>
      </div>
    </div>
  );
}
