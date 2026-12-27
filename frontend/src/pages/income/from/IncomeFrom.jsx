import { useEffect, useState } from "react";
import TIncomeService from "@/services/TIncomeService";
import { toast } from "react-toastify";
import {
  DatePickerField,
  InputField,
  LabelField,
  SelectField,
  TextareaField,
} from "@/components/ui/FromField.jsx";
import { paymentMethodList } from "@/data/selectDemoData.js";
import TripServices from "@/services/TripServices";
import DealerService from "@/services/DealerService";
import EmployeeService from "@/services/EmployeeService";
import TpVehiclesService from "@/services/TpVehiclesService";
import AccountLedgerNameService from "@/services/AccountLedgerNameService";
import BankListService from "@/services/BankListService";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";

const tvDocService = new TIncomeService();

export default function IncomeForm({ setShow, data, poweredBy, handleReload }) {
  const {
    tripsData,
    vehiclesData,
    employeesData,
    customerData,
    incomesAllData,
    bankListsData,
    fetchData,
  } = useGlobalData();

  useEffect(() => {
    if (tripsData.length === 0) fetchData("trips");
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (employeesData.length === 0) fetchData("employees");
    if (customerData.length === 0) fetchData("customers");
    if (incomesAllData.length === 0) fetchData("incomeNames");
    if (bankListsData.length === 0) fetchData("bankLists");
  }, []);

  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    trip_id: "",
    customer_id: "",
    vehicle_id: "",
    driver_id: "",
    voucher_number: "",
    income_date: "",
    income_head_id: "",
    income_amount: "",
    payment_method: "",
    paymentHead_id: "",
    note: "",
  });

  const [trips, setTrips] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [tVehicles, setTVehicles] = useState([]);
  const [heads, setHeads] = useState([]);

  const [bankList, setBankList] = useState([]);
  const [filteredPayHeads, setFilteredPayHeads] = useState([]);

  const tripService = new TripServices();
  const dealerService = new DealerService();
  const employeeService = new EmployeeService();
  const tpVehiclesService = new TpVehiclesService();
  const accountLedgerNameService = new AccountLedgerNameService();
  const payHeadSvc = new BankListService();

  useEffect(() => {
    (async () => {
      try {
        const [tData, cData, dData, vData, hData, phData] = await Promise.all([
          tripService.getAll2(),
          dealerService.getCustomerPartnerDealList(),
          employeeService.getSalesEmpList(),
          tpVehiclesService.getAll(),
          accountLedgerNameService.getAllIncomeNames(),
          payHeadSvc.getBankList(),
        ]);

        setTrips(
          (tData?.data || []).map((i) => ({
            label: i.tripTitle,
            value: i.id,
          })),
        );

        const suppList = Array.isArray(cData)
          ? cData
          : cData?.mergedData || cData?.data || [];
        setCustomers(
          suppList.map((item) => ({ label: item.tradeName, value: item.id })),
        );

        // 🟢 Drivers dropdown (filtered by Production Farm)
        const empData = Array.isArray(dData?.data) ? dData.data : dData;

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

        const vehicleData = Array.isArray(vData?.data) ? vData.data : vData;
        setTVehicles(
          (vehicleData || []).map((v) => ({
            label: v.tVehicleNo,
            value: v.id,
          })),
        );

        setHeads(hData.map((i) => ({ label: i.name, value: i.id })));

        setBankList(phData);
        setFilteredPayHeads([]);
      } catch (error) {
        console.error("Error loading dropdown data:", error);
      }
    })();
  }, []);

  // pMethod wise pHead
  useEffect(() => {
    if (!formData.payment_method) {
      setFilteredPayHeads;
    }

    let type = "";

    if (formData.payment_method === "Cash") {
      type = "Cash";
    } else if (formData.payment_method === "Mobile Banking") {
      type = "Mobile Banking";
    } else if (formData.payment_method === "Current Account") {
      type = "Current Account";
    }

    const filtered = bankList.filter((b) => b.bankaAccountType === type);

    const formatted = filtered.map((b) => ({
      // label: `${b.bankName} - ${b.accountNo}`,
      label: `${b.bankName}`,
      value: b.id,
    }));

    setFilteredPayHeads(formatted);
  }, [formData.payment_method, bankList]);

  // ✅ Prefill form when editing
  useEffect(() => {
    if (poweredBy === "edit" && data) {
      setFormData({
        trip_id: data.trip?.id || "",
        customer_id: data.customer?.id || "",
        driver_id: data.employee?.id || "",
        vehicle_id: data.vehicle?.id || "",
        voucher_number: data.voucher_number || "",
        income_date: data.income_date || "",
        income_head_id: data.incomeHead?.id || "",
        income_amount: data.income_amount || "",
        payment_method: data.payment_method || "",
        paymentHead_id: data.bank?.id || "",
        note: data.note || "",
      });
    }
  }, [poweredBy, data]);

  // ✅ Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // ✅ Handle date field
  const handleDateChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // ✅ Validation
  const validate = () => {
    const newErrors = {};
    if (!formData.voucher_number)
      newErrors.voucher_number = "Voucher number is required";
    if (!formData.income_date) newErrors.income_date = "Income date required";
    if (!formData.income_head_id)
      newErrors.income_head_id = "Please select an income head";
    if (!formData.income_amount)
      newErrors.income_amount = "Please enter income amount";
    if (!formData.payment_method)
      newErrors.payment_method = "Please select a payment method";

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fill all required fields!");
      return false;
    }
    return true;
  };

  // ✅ Submit handler
  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      const payload = { ...formData };

      if (poweredBy === "edit" && data?.id) {
        await tvDocService.update(data.id, payload);
        handleReload();
        toast.success("Income updated successfully!");
      } else {
        await tvDocService.create(payload);
        handleReload();
        toast.success("Income added successfully!");
      }

      setShow(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to save income record!");
    }
  };

  console.log("formData", formData);
  return (
    <div>
      {/* Input Fields */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
        <div>
          <LabelField>Trip</LabelField>
          <SelectField
            id="trip_id"
            name="trip_id"
            options={tripsData}
            value={formData.trip_id || ""}
            onChange={handleChange}
            className={errors.trip_id ? "border-red-500" : ""}
          />
        </div>
        <div>
          <LabelField>Customer</LabelField>
          <SelectField
            id="customer_id"
            name="customer_id"
            options={customerData}
            value={formData.customer_id || ""}
            onChange={handleChange}
            className={errors.customer_id ? "border-red-500" : ""}
          />
        </div>
        <div>
          <LabelField>Driver</LabelField>
          <SelectField
            id="driver_id"
            name="driver_id"
            options={employeesData}
            value={formData.driver_id || ""}
            onChange={handleChange}
            className={errors.driver_id ? "border-red-500" : ""}
          />
        </div>
        <div>
          <LabelField>Vehicle</LabelField>
          <SelectField
            id="vehicle_id"
            name="vehicle_id"
            options={vehiclesData}
            value={formData.vehicle_id || ""}
            onChange={handleChange}
            className={errors.vehicle_id ? "border-red-500" : ""}
          />
        </div>
        <div>
          <LabelField>Voucher Number</LabelField>
          <InputField
            type="text"
            name="voucher_number"
            placeholder="Enter voucher number..."
            value={formData.voucher_number}
            onChange={handleChange}
            className={errors.voucher_number ? "border-red-500" : ""}
          />
          {errors.voucher_number && (
            <p className="text-xs text-red-500">{errors.voucher_number}</p>
          )}
        </div>

        <div>
          <LabelField>Income Date</LabelField>
          <DatePickerField
            name="income_date"
            value={formData.income_date}
            onChange={(date) => handleDateChange("income_date", date)}
          />
          {errors.income_date && (
            <p className="text-xs text-red-500">{errors.income_date}</p>
          )}
        </div>
        <div>
          <LabelField>Payment Method</LabelField>
          <SelectField
            name="payment_method"
            options={paymentMethodList}
            value={formData.payment_method}
            // onChange={handleChange}
            onChange={(e) => {
              handleChange(e);
              setForm((prev) => ({
                ...prev,
                paymentHead_id: "", // ✅ reset Payment Head
              }));
            }}
            className={errors.payment_method ? "border-red-500" : ""}
          />
          {errors.payment_method && (
            <p className="text-xs text-red-500">{errors.payment_method}</p>
          )}
        </div>
        {/* bank Head */}
        <div>
          <LabelField>Payment Head</LabelField>
          <SelectField
            id="paymentHead_id"
            name="paymentHead_id"
            options={bankListsData}
            value={formData.paymentHead_id || ""}
            onChange={handleChange}
            className={errors.paymentHead_id ? "border-red-500" : ""}
          />
        </div>
        <div>
          <LabelField>Income Head</LabelField>
          <SelectField
            id="income_head_id"
            name="income_head_id"
            options={incomesAllData}
            value={formData.income_head_id || ""}
            onChange={handleChange}
            className={errors.income_head_id ? "border-red-500" : ""}
          />
          {errors.income_head_id && (
            <p className="text-xs text-red-500">{errors.income_head_id}</p>
          )}
        </div>

        <div>
          <LabelField>Income Amount</LabelField>
          <InputField
            type="number"
            name="income_amount"
            placeholder="Enter amount..."
            value={formData.income_amount}
            onChange={handleChange}
            className={errors.income_amount ? "border-red-500" : ""}
          />
          {errors.income_amount && (
            <p className="text-xs text-red-500">{errors.income_amount}</p>
          )}
        </div>

        <div>
          <LabelField>Note</LabelField>
          <TextareaField
            name="note"
            placeholder="Enter note..."
            value={formData.note}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-8 flex justify-end gap-4">
        <button
          onClick={() => setShow(false)}
          className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
        >
          Cancel
        </button>

        <button
          onClick={handleSubmit}
          className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
        >
          {poweredBy === "edit" ? "Update" : "Submit"}
        </button>
      </div>
    </div>
  );
}
