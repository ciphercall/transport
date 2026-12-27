import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import TripSupplierBillUpdate from "./from/TripSupplierBillUpdate";
import BackButton from "@/components/ui/BackButton.jsx";
import { useTranslation } from "react-i18next";

// Services
import TripServices from "@/services/TripServices";
import DealerService from "@/services/DealerService";
import AccountLedgerNameService from "@/services/AccountLedgerNameService";
import TripSupplierBillService from "@/services/TripSupplierBillService";

export default function UpdateTripSupplierBill() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();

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
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const tripService = new TripServices();
  const dealerService = new DealerService();
  const accountLedgerNameService = new AccountLedgerNameService();
  const tripSupplierBillService = new TripSupplierBillService();

  // 🔹 Load dropdown data (trip, supplier)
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
        setHeads(
          (Array.isArray(hData) ? hData : []).map((i) => ({
            label: i.name,
            value: i.id,
          })),
        );
      } catch (error) {
        console.error("Error loading dropdown data:", error);
        toast.error(t("tripSupplierBills.options_load_error"));
      }
    })();
  }, []);

  // 🔹 Load existing area data for update
  useEffect(() => {
    (async () => {
      try {
        const res = await tripSupplierBillService.getOne(id);
        const data = res?.data || res;

        setTripSupBlFrom({
          trip_id: data.trip?.id ?? data.trip_id ?? "",
          supplierId: data.supplier?.id ?? data.supplierId ?? "",
          head_id:
            data.accountLedgerName?.id ?? data.head?.id ?? data.head_id ?? "",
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
        toast.error(t("tripSupplierBills.edit_load_error"));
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
      const payload = { ...tripSupBlFrom };
      await tripSupplierBillService.update(id, payload);
      toast.success(t("tripSupplierBills.updated_successfully"));
      navigate("/trip-supplier-bills");
    } catch (error) {
      console.error("Error updating:", error);
      toast.error(t("tripSupplierBills.update_error"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="my-2 flex justify-end gap-4">
        <BackButton link="/trip-supplier-bills" />
      </div>

      {loading ? (
        <div className="p-10 text-center text-slate-400 dark:text-slate-300">
          {t("tripSupplierBills.loading_details")}
        </div>
      ) : (
        <TripSupplierBillUpdate
          trips={trips}
          suppliers={suppliers}
          heads={heads}
          tripSupBlFrom={tripSupBlFrom}
          setTripSupBlFrom={setTripSupBlFrom}
        />
      )}

      <div className="mt-6 flex justify-end gap-2">
        <button
          className="rounded bg-green-500 px-4 py-2 font-bold text-white hover:bg-green-700"
          onClick={handleUpdate}
          disabled={loading || submitting}
        >
          {submitting
            ? t("tripSupplierBills.updating")
            : t("tripSupplierBills.update")}
        </button>
      </div>
    </div>
  );
}
