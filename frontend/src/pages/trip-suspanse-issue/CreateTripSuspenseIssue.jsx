import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";

// 🧩 Services
import TripSuspenseIssueService from "@/services/TripSuspenseIssueService";
import TripServices from "@/services/TripServices";
import TpVehiclesService from "@/services/TpVehiclesService";
import EmployeeService from "@/services/EmployeeService";
import AccountLedgerNameService from "@/services/AccountLedgerNameService";

// 🧩 Form Component
import TripSuspenseIssueForm from "./From/TripSuspenseIssueForm";
import BankListService from "@/services/BankListService";
import BackButton from "@/components/ui/BackButton.jsx";
import { useTranslation } from "react-i18next";

const svc = new TripSuspenseIssueService();
const tripSvc = new TripServices();
const vehicleSvc = new TpVehiclesService();
const employeeSvc = new EmployeeService();
const accHeadSvc = new AccountLedgerNameService();
const payHeadSvc = new BankListService();

export default function CreateTripSuspenseIssue() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    trip_id: "",
    vehicle_id: "",
    driver_id: "",
    voucher_number: "",
    issue_date: "",
    advance_amount: "",
    payment_method: "",
    account_head: "",
    paymentHead_id: "",
    purpose: "",
  });

  const [trips, setTrips] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [heads, setHeads] = useState([]);

  const [bankList, setBankList] = useState([]);
  const [filteredHeads, setFilteredHeads] = useState([]);

  // 🔹 Load dropdown data
  useEffect(() => {
    (async () => {
      try {
        const [tripRes, vehicleRes, empRes, hData] = await Promise.all([
          tripSvc.getAll2(),
          vehicleSvc.getAll(),
          employeeSvc.getSalesEmpList(),
          payHeadSvc.getBankList(),
        ]);

        // 🟢 Trips dropdown
        const tripData = Array.isArray(tripRes?.data) ? tripRes.data : [];
        setTrips(
          tripData.map((item) => ({
            label: item.tripTitle,
            value: item.id,
          })),
        );

        // 🟢 Vehicles dropdown
        const vehicleData = Array.isArray(vehicleRes?.data)
          ? vehicleRes.data
          : vehicleRes;
        setVehicles(
          (vehicleData || []).map((v) => ({
            label: v.tVehicleNo || v.vehicle_number,
            value: v.id,
          })),
        );

        // 🟢 Drivers dropdown (filtered by Production Farm)
        const empData = Array.isArray(empRes?.data) ? empRes.data : empRes;

        const filteredDrivers = (empData || [])
          .filter(
            (e) =>
              e.departmentName &&
              e.departmentName.toLowerCase() === "production farm",
          )
          .map((e) => ({
            label: `${e.employeeName}`,
            value: e.id,
          }));

        setDrivers(filteredDrivers);
        // setHeads(hData.map((i) => ({ label: i.shortName, value: i.id })));
        setBankList(hData);
        setFilteredHeads([]);
      } catch (err) {
        console.error("❌ Failed to load dropdown data:", err);
      }
    })();
  }, []);

  // p method wise p head
  useEffect(() => {
    if (!form.payment_method) {
      setFilteredHeads([]);
      return;
    }

    let type = "";

    if (form.payment_method === "Cash") {
      type = "Cash";
    } else if (form.payment_method === "Mobile Banking") {
      type = "Mobile Banking";
    } else if (form.payment_method === "Current Account") {
      type = "Current Account";
    }

    const filtered = bankList.filter((b) => b.bankaAccountType === type);

    const formatted = filtered.map((b) => ({
      // label: `${b.bankName} - ${b.accountNo}`,
      label: `${b.bankName}`,
      value: b.id,
    }));

    setFilteredHeads(formatted);
  }, [form.payment_method, bankList]);

  useEffect(() => {
    if (!form.trip_id) return;

    const fetchTrip = async () => {
      try {
        const data = await tripSvc.getOne(form.trip_id);

        setForm((prev) => ({
          ...prev,
          vehicle_id: data?.vehicle?.vehicle?.id || "",
          driver_id: data?.vehicle?.driver?.employeeId || "",
          voucher_number: data?.tripCode || "",
          issue_date: data?.startDateTime?.split("T")[0] || "",
          // advance_amount: data?.suspenseIssues?.[0]?.advance_amount || "",
          // payment_method: data?.suspenseIssues?.[0]?.payment_method || "",
          // account_head: data?.suspenseIssues?.[0]?.account_head || "",
          // purpose: data?.suspenseIssues?.[0]?.purpose || "",
        }));
      } catch (error) {
        console.error(error);
      }
    };

    fetchTrip();
  }, [form.trip_id]);

  // 🔹 Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        advance_amount: parseFloat(form.advance_amount || 0),
      };

      await svc.create(payload);
      toast.success(t("tripSuspenseIssues.created_successfully"));
      navigate("/trip-suspense-issues");
    } catch (error) {
      console.error("❌ Submit failed:", error);
      toast.error(t("tripSuspenseIssues.create_failed"));
    }
  };

  // 🔹 Reset Form
  const handleReset = () =>
    setForm({
      trip_id: "",
      vehicle_id: "",
      driver_id: "",
      voucher_number: "",
      issue_date: "",
      advance_amount: "",
      payment_method: "",
      account_head: "",
      paymentHead_id: "",
      purpose: "",
    });

  return (
    <div>
      <div className="my-2 flex justify-end gap-4">
        <BackButton link={"/trip-suspense-issues"} />
      </div>

      <TripSuspenseIssueForm
        form={form}
        setForm={setForm}
        trips={trips}
        vehicles={vehicles}
        drivers={drivers}
        // heads={heads}
        heads={filteredHeads}
      />

      <div className="mt-6 flex justify-end gap-2">
        <button
          type="reset"
          className="rounded bg-red-500 px-4 py-2 font-bold text-white"
          onClick={handleReset}
        >
          {t("tripSuspenseIssues.reset")}
        </button>

        <button
          className="rounded bg-green-500 px-4 py-2 font-bold text-white hover:bg-green-700"
          onClick={handleSubmit}
        >
          {t("tripSuspenseIssues.submit")}
        </button>
      </div>
    </div>
  );
}
