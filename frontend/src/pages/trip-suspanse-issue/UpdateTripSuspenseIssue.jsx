import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";

// 🧩 Services
import TripSuspenseIssueService from "@/services/TripSuspenseIssueService";
import TripServices from "@/services/TripServices";
import TpVehiclesService from "@/services/TpVehiclesService";
import EmployeeService from "@/services/EmployeeService";
import AccountLedgerNameService from "@/services/AccountLedgerNameService";
import BankListService from "@/services/BankListService";

// 🧩 Form
import TripSuspenseIssueUpdate from "./From/TripSuspenseIssueUpdate";
import { useTranslation } from "react-i18next";

export default function UpdateTripSuspenseIssue() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const svc = new TripSuspenseIssueService();
  const tripSvc = new TripServices();
  const vehicleSvc = new TpVehiclesService();
  const employeeSvc = new EmployeeService();
  const accHeadSvc = new AccountLedgerNameService();
  const payHeadSvc = new BankListService();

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

        const tripData = Array.isArray(tripRes?.data) ? tripRes.data : [];
        setTrips(
          tripData.map((item) => ({
            label: item.tripTitle,
            value: item.id,
          })),
        );

        const vehicleData = Array.isArray(vehicleRes?.data)
          ? vehicleRes.data
          : vehicleRes;
        setVehicles(
          (vehicleData || []).map((v) => ({
            label: v.tVehicleNo || v.vehicle_number,
            value: v.id,
          })),
        );

        // 🔹 Filter only Production Farm employees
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
        console.error("❌ Failed to load dropdowns:", err);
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

  // 🔹 Load existing record for update
  useEffect(() => {
    (async () => {
      try {
        const res = await svc.getOne(id);
        const data = res?.data || res;

        setForm({
          trip_id: data.trip?.id || "",
          vehicle_id: data.vehicle?.id || "",
          driver_id: data.employee?.employeeId || "",
          voucher_number: data.voucher_number || "",
          issue_date: data.issue_date ? data.issue_date.split("T")[0] : "",
          advance_amount: data.advance_amount || "",
          payment_method: data.payment_method || "",
          // account_head: data.account_head || "",
          account_head: data.accountLedgerName?.id || "",
          paymentHead_id: data.bank?.id || "",
          purpose: data.purpose || "",
        });
      } catch (err) {
        console.error("❌ Error loading Trip Suspense Issue:", err);
        toast.error(t("tripSuspenseIssues.load_failed"));
      }
    })();
  }, [id]);

  // 🔹 Handle Update
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        advance_amount: parseFloat(form.advance_amount || 0),
      };
      await svc.update(id, payload);
      toast.success(t("tripSuspenseIssues.updated_successfully"));
      navigate("/trip-suspense-issues");
    } catch (error) {
      console.error("❌ Update failed:", error);
      toast.error(t("tripSuspenseIssues.update_failed"));
    }
  };

  return (
    <div>
      <div className="my-2 flex justify-end gap-4">
        <Link to="/trip-suspense-issues">
          <Button
            icon="heroicons:arrow-left"
            className="btn-sm bg-primary-500 text-white"
          />
        </Link>
      </div>

      <TripSuspenseIssueUpdate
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
          className="rounded bg-green-500 px-4 py-2 font-bold text-white hover:bg-green-700"
          onClick={handleUpdate}
        >
          {t("tripSuspenseIssues.update")}
        </button>
      </div>
    </div>
  );
}
