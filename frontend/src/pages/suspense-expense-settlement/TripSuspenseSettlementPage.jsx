import { useEffect, useState, useMemo } from "react";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { Link, useNavigate } from "react-router-dom";
// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";

// 🧩 Components
import FilterSection from "./from/FilterSection";
import SuspenseTable from "./from/SuspenseTable";
import ExpenseTable from "./from/ExpenseTable";
import SettlementSummary from "./from/SettlementSummary";

// 🧩 Services
import TripSuspenseIssueService from "@/services/TripSuspenseIssueService";
import AccountLedgerNameService from "@/services/AccountLedgerNameService";
import TripSuspenseSettlementService from "@/services/TripSuspenseSettlementService";
import BankListService from "@/services/BankListService";
import TripExpenseService from "@/services/TripExpenseService";
import SettlementExp from "@/pages/suspense-expense-settlement/from/SettlementExp.jsx";
import FuelTable from "@/pages/suspense-expense-settlement/from/FuelTable";
import TripServices from "@/services/TripServices.js";
import { useGlobalStore } from "@/store/globalStore.js";
import BackButton from "@/components/ui/BackButton.jsx";
import { useTranslation } from "react-i18next";

const suspenseService = new TripSuspenseIssueService();
const expenseHeadService = new AccountLedgerNameService();
const settlementService = new TripSuspenseSettlementService();
const paymentHeadService = new BankListService();
const expenseService = new TripExpenseService();
const tripService = new TripServices();

export default function TripSuspenseSettlementPage() {
  const { t } = useTranslation("translation", {
    keyPrefix: "tripSettlements",
  });

  // 🔹 Global Store
  const settlementId = useGlobalStore((state) => state.settlementId);
  const clearSettlementIds = useGlobalStore(
    (state) => state.clearSettlementIds,
  );

  // 🔹 Filters
  const [filters, setFilters] = useState({
    trip_id: "",
    driver_id: "",
    vehicle_id: "",
  });
  const navigate = useNavigate();

  // 🔹 Dropdown Data
  const [trips, setTrips] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [expensesData, setExpensesData] = useState([]);
  const [fuelExpenses, setFuelExpenses] = useState([]);
  const [suspenses, setSuspenses] = useState([]);
  const [tripDataLoad, setTripDataLoad] = useState(false);

  // Auto Sidebar Collapsed
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  // 🔹 Expense Table
  const [expenseHeads, setExpenseHeads] = useState([]);
  const [paymentHeads, setPaymentHeads] = useState([]);
  const [expenses, setExpenses] = useState([]);

  // 🔹 Settlement Summary
  const advanceTotal = useMemo(
    () =>
      suspenses.reduce((sum, s) => sum + parseFloat(s.advance_amount || 0), 0),
    [suspenses],
  );
  const expenseTotal = useMemo(
    () => expenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0),
    [expenses],
  );
  const fuelExpenseTotal = useMemo(
    () =>
      fuelExpenses.reduce((sum, e) => sum + parseFloat(e.total_amount || 0), 0),
    [fuelExpenses],
  );
  const returnAmount = useMemo(
    () => advanceTotal - expenseTotal - fuelExpenseTotal,
    [advanceTotal, expenseTotal, fuelExpenseTotal],
  );
  const [settlement, setSettlement] = useState({
    date: dayjs().format("YYYY-MM-DD"),
    paymentMethod: "",
    paymentHead: "",
    note: "",
  });
  const [isSettlement, setIsSettlement] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Edit for the settlement
  useEffect(() => {
    const fetchSettlement = async () => {
      try {
        setLoading(true);

        const res = await settlementService.getOne(settlementId);
        console.log("res get one", res);

        // -----------------------------------
        // ✅ 1. FILTERS (trip / driver / vehicle)
        // -----------------------------------
        setFilters({
          trip_id: res?.trip?.id || "",
          driver_id: res?.employee?.employeeId || "", // ✅ FIXED
          vehicle_id: res?.vehicle?.id || "",
        });

        // -----------------------------------
        // ✅ 2. SUSPENSE
        // -----------------------------------
        if (Array.isArray(res?.suspense) && res.suspense.length > 0) {
          setSuspenses(res.suspense);
        } else {
          // fallback (important for calculation)
          setSuspenses([
            {
              id: null,
              trip_id: res?.trip?.id,
              driver_id: res?.employee?.employeeId,
              vehicle_id: res?.vehicle?.id,
              advance_amount: res?.advance_amount || "0.00",
            },
          ]);
        }

        // -----------------------------------
        // ✅ 3. EXPENSES (MAIN FIX)
        // -----------------------------------
        const mappedExpenses = (res?.expense || []).map((e) => ({
          ...e,
          isNew: false,

          // 🔥 UI mapping (IMPORTANT)
          expenseHead: e.expense_head_id,
          paymentMethod: e.payment_method,
          voucherNumber: e.voucher_number,
        }));

        setExpenses(mappedExpenses); // used in table/edit
        setExpensesData(res.expense || []); // optional raw data

        // -----------------------------------
        // ✅ 4. FUEL
        // -----------------------------------
        setFuelExpenses(res?.fuel_details || []);

        // -----------------------------------
        // ✅ 5. SETTLEMENT FORM
        // -----------------------------------
        setSettlement({
          date: res?.settlement_date
            ? dayjs(res.settlement_date).format("YYYY-MM-DD")
            : dayjs().format("YYYY-MM-DD"),

          // auto detect type
          paymentMethod:
            Number(res?.cash_return_received) > 0
              ? "cash"
              : Number(res?.cash_paid_to_driver) > 0
                ? "cash"
                : "",

          paymentHead:
            res?.payableLedger?.id || res?.receivableLedger?.id || "",

          note: res?.note || "",
        });

        const SettlementSwitch =
          res?.payableLedger?.id || res?.receivableLedger?.id;

        console.log("SettlementSwitch", SettlementSwitch);
        // enable settlement mode
        setIsSettlement(SettlementSwitch);
      } catch (err) {
        console.error("❌ Failed to load settlement:", err);
        toast.error(t("load_settlement_failed"));
      } finally {
        setLoading(false);
      }
    };

    if (settlementId) fetchSettlement();
  }, [settlementId, t]);

  // 🔹 Initial Dropdown Load
  useEffect(() => {
    (async () => {
      try {
        const [tripRes, driverRes, vehicleRes, expHeadRes, paymentHeadRes] =
          await Promise.all([
            suspenseService.approvedTrips(),
            suspenseService.approvedDrivers(),
            suspenseService.approvedVehicles(),
            expenseHeadService.getAllExpenseNames(),
            paymentHeadService.getBankList(),
          ]);

        const StatusPending = tripRes.filter(
          (t) => t?.settlementStatus === "pending",
        );
        const NotPending = tripRes.filter(
          (t) => t?.settlementStatus !== "pending",
        );

        setTrips(settlementId ? StatusPending : NotPending);
        setDrivers(driverRes);
        setVehicles(vehicleRes);
        setExpenseHeads(
          (expHeadRes || []).map((e) => ({ label: e.name, value: e.id })),
        );

        setPaymentHeads(
          (paymentHeadRes || []).map((p) => ({
            label: p.bankName || p.name,
            value: p.id,
          })),
        );
      } catch (err) {
        console.error("❌ Failed to load dropdowns:", err);
      }
    })();
  }, [settlementId, tripDataLoad]);

  // 🔹 Search Handler
  const handleSearch = async () => {
    try {
      setLoading(true);

      const res = await suspenseService.searchSuspenses(filters);
      const expRes = await expenseService.getAll(filters.trip_id);
      const fuelRes = await tripService.getTripFuelDetailsOnly(filters.trip_id);
      setSuspenses(res);
      setExpensesData(expRes.data);
      setFuelExpenses(fuelRes.data);
    } catch (err) {
      toast.error(t("load_suspense_failed"));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Reset Handler
  const handleReset = () => {
    setFilters({ trip_id: "", driver_id: "", vehicle_id: "" });
    setSuspenses([]); // suspense list clear
    clearSettlementIds();
    setIsSettlement(false);
  };

  // 🔹 Expense Formatted
  const formattedExpenses = expenses.map((e) => ({
    id: e.isNew ? "" : e.id || null, // ✅ 핵심 fix

    date: e.date,
    expense_head_id: e.expenseHead,
    payment_method: e.paymentMethod,
    paymentHead_id: e.paymentHead_id || "",

    amount: Number(e.amount || 0),
    note: e.note || "",

    voucherNumber: e.voucherNumber || "",
  }));

  // 🔹 Submit
  const handleSubmit = async () => {
    try {
      setTripDataLoad(true);
      if (suspenses.length === 0) {
        toast.warn(t("no_suspense_found"));
        setTripDataLoad(false);
        return;
      }
      if (isSettlement) {
        let newErrors = {};

        if (!settlement.paymentMethod) {
          toast.warn(t("payment_type_required"));
          newErrors.paymentMethod = t("payment_type_required");
        }

        if (!settlement.paymentHead) {
          toast.warn(t("payment_head_required"));
          newErrors.paymentHead = t("payment_head_required");
        }

        if (Object.keys(newErrors).length > 0) {
          setErrors(newErrors);
          setTripDataLoad(false);
          return;
        }
      }

      const first = suspenses[0];

      const receivableAmount = returnAmount > 0 ? Number(returnAmount) : 0; //new add
      const payableAmountFinal =
        returnAmount < 0 ? Math.abs(Number(returnAmount)) : 0; //new add

      let receivable_id = null;
      let payable_id = null;

      // if (returnAmount > 0) {
      //   receivable_id = Number(settlement.paymentHead);
      // } else if (returnAmount < 0) {
      //   payable_id = Number(settlement.paymentHead);
      // }   //old

      if (receivableAmount > 0) {
        receivable_id = Number(settlement.paymentHead) || null;
      } else if (payableAmountFinal > 0) {
        payable_id = Number(settlement.paymentHead) || null;
      }

      const payload = {
        trip_id: first.trip_id || filters.trip_id || null,
        driver_id: first.driver_id || filters.driver_id || null,
        vehicle_id: first.vehicle_id || filters.vehicle_id || null,

        // suspenses: suspenses.map((s) => s.id), // ✅ multiple ids যদি লাগে  //old

        suspenses: suspenses.map((s) => ({
          id: s.id,
        })), //new add

        // not fount data

        // cash_return_received: returnAmount > 0 ? returnAmount : 0,  //old
        // cash_paid_to_driver: returnAmount < 0 ? returnAmount : 0,  //old

        cash_return_received: receivableAmount, //new add
        cash_paid_to_driver: payableAmountFinal, //new add
        driver_due_carried: 0,
        driver_payable_carried: 0,
        receivable_id: receivable_id,
        payable_id: payable_id,

        advance_amount: advanceTotal,
        expense_total: expenseTotal,

        // return_amount: returnAmount, //old
        // payable_amount: 0,  //old

        return_amount: receivableAmount, //new add
        payable_amount: payableAmountFinal, //new add

        note: settlement.note,
        settlement_date: settlement.date,

        // ✅ FIXED
        expenses: formattedExpenses,

        // ✅ NEW
        // fuels: fuelExpenses.map((f) => f.id), //old

        fuels: fuelExpenses.map((f) => ({
          id: f.id,
        })), //new add
      };

      console.log("✅ FINAL PAYLOAD:", payload);

      if (settlementId) {
        await settlementService.update(settlementId, payload);
      } else {
        await settlementService.create(payload);
      }
      // await settlementSvc.create(payload);

      toast.success(
        settlementId ? t("settlement_updated") : t("settlement_created"),
      );
      // navigate("/expense-settles-index");

      setTripDataLoad(false);
      // reset
      setSuspenses([]);
      setExpenses([]);
      handleReset();
    } catch (err) {
      console.error("❌ Settlement failed:", err);
      toast.error(t("settlement_save_failed"));
      setTripDataLoad(false);
    }
  };

  // --------------------------------------Auto Sidebar Collapsed--------------------------------------------
  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    setIsDarkMode(
      window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches,
    );
    return () => {
      dispatch(handleSidebarCollapsed(false));
    };
  }, [dispatch]);

  return (
    <div className="space-y-6">
      <div className="my-2 flex justify-end gap-4">
        <BackButton link="/expense-settles-index" />
      </div>
      <FilterSection
        filters={filters}
        setFilters={setFilters}
        trips={trips}
        drivers={drivers}
        vehicles={vehicles}
        onSearch={handleSearch}
        onReset={handleReset}
      />

      {suspenses.length > 0 && (
        <>
          <SuspenseTable
            suspenses={suspenses}
            advanceTotal={advanceTotal}
            filters={filters}
          />
          <FuelTable suspenses={fuelExpenses} advanceTotal={advanceTotal} />
          <SettlementExp
            key={settlementId || "create"} // ✅ must have this
            data={expensesData}
            onClose={() => setExpenses([])}
            handleReload={handleSearch}
            expenses={expenses}
            setExpenses={setExpenses}
            settlementId={settlementId}
            loading={loading}
          />
          <SettlementSummary
            settlement={settlement}
            setSettlement={setSettlement}
            advanceTotal={advanceTotal}
            expenseTotal={expenseTotal}
            fuelExpenseTotal={fuelExpenseTotal}
            returnAmount={returnAmount}
            isSettlement={isSettlement}
            settlementId={settlementId}
            setIsSettlement={setIsSettlement}
            errors={errors}
            setErrors={setErrors}
            onSubmit={handleSubmit}
          />
        </>
      )}
    </div>
  );
}
