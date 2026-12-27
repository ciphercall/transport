import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import TripFrom from "./from/TripFrom";
import VehicleFrom from "./from/VehicleFrom";
import ClientFrom from "./from/ClientFrom";

import { validateFormFields } from "./from/formValidation";

import TripServices from "@/services/TripServices";
import CargoFrom from "./from/CargoFrom";
import EmployeeService from "@/services/EmployeeService.js";
import TpVehiclesService from "@/services/TpVehiclesService.js";
import DealerService from "@/services/DealerService.js";
import AccountLedgerNameService from "@/services/AccountLedgerNameService.js";
import SettingAreaService from "@/services/SettingAreaService.js";
import { PlusIcon } from "@heroicons/react/16/solid";
import Card from "@/pages/Trips/Card.jsx";
import { useTranslation } from "react-i18next";

export default function Index() {
  const { t } = useTranslation("translation", { keyPrefix: "tripBookingPage" });
  const [isReset, setIsReset] = useState(false);
  const navigate = useNavigate();

  const [validationErrors, setValidationErrors] = useState({
    trip: {},
    vehicle: {},
    client: {},
  });

  // =========================================================================
  // Trip From
  // =========================================================================
  const [tripFromData, setTripFromData] = useState({
    companyId: 1,
    tripType: "company",
    challanNumber: "0",
    tripTitle: "",
    orderNo: "0",
    gatePassNo: "0",
    startDateTime: new Date().toISOString(),
    unloadDateTime: "",
    tripSuspensAmount: "",
    loadPointIds: [],
    unloadPointIds: [],
    loadPointName: [],
    unloadPointName: [],
    note: "",
  });

  // =========================================================================
  // Vehicle From
  // =========================================================================
  const [vehicleFromData, setVehicleFromData] = useState({
    vehicleArrangement: "ownVehicle",
    vehicleId: "",
    outsideVehicleType: "",
    outsideVehicleSize: "",
    opening_fuel_is_full: false,
    opening_fuel_qty: "",
    tank_capacity: "",
    vehicleNumber: "",
    tripSuspensAmount: "",
    odometerStart: "",
    odometerEnd: "",
    outsideDriverInfo: "",
    outsideHelperInfo: "",
    driverId: "",
    helperId: "",
    supplierBill: [],
  });

  // =========================================================================
  // Client From
  // =========================================================================
  const [clientFromData, setClientFromData] = useState({
    clients: [
      {
        customerId: "",
        referenceName: "",
        referencePhone: "",
        tripType: "up",
        loadPointIds: [],
        unloadPointIds: [],
        loadPointName: [],
        unloadPointName: [],
        note: "",
        ClientBill: [
          {
            head_id: "",
            date: new Date().toISOString().split("T")[0],
            voucher_number: "0",
            phone: "",
            amount: "0",
          },
        ],
      },
    ],
  });

  // =========================================================================
  // Trip Suspense Issues
  // =========================================================================
  const [tripSuspenseIssues, setTripSuspenseIssues] = useState({
    trip_id: "",
    client_id: "",
    driver_id: "",
    vehicle_id: "",
    voucher_number: "",
    issue_date: "",
    advance_amount: "",
    payment_method: "",
    account_head: "",
    purpose: "",
    journal_id: "",
  });

  const [cargoData, setCargoData] = useState({
    goods: "",
    qty: "0",
    unitId: 6,
    productIds: [],
  });

  const [employees, setEmployees] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [heads, setHeads] = useState([]);
  const [areas, setAreas] = useState([]);

  // =========================================================================
  // Fetch Data
  // =========================================================================
  const fetchData = async () => {
    try {
      const employeeService = new EmployeeService();
      const tpVehiclesService = new TpVehiclesService();
      const dealerService = new DealerService();
      const accountLedgerNameService = new AccountLedgerNameService();
      const settingAreaService = new SettingAreaService();

      const employeesResponse = await employeeService.getSalesEmpList();
      const tpVehiclesResponse = await tpVehiclesService.getAll();
      const dealerResponse = await dealerService.getDealList();
      const accountLedgerNameResponse = await accountLedgerNameService.getAll();
      const settingAreaResponse = await settingAreaService.getAll();

      setEmployees(employeesResponse);
      setVehicles(tpVehiclesResponse?.data);
      setDealers(dealerResponse);
      setHeads(accountLedgerNameResponse);
      setAreas(settingAreaResponse?.mergedData);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // =========================================================================
  // Trip Suspense Issues
  // =========================================================================
  useEffect(() => {
    setTripSuspenseIssues((prev) => ({
      ...prev,
      advance_amount: tripFromData.tripSuspensAmount,
    }));
  }, [tripFromData.tripSuspensAmount]);

  // =========================================================================
  // Auto-sync tripFromData load/unload points into first client
  // =========================================================================
  useEffect(() => {
    setClientFromData((prev) => {
      const updatedClients = [...prev.clients];

      console.log("updatedClients", updatedClients);
      updatedClients[0] = {
        ...updatedClients[0],
        loadPointIds: tripFromData.loadPointIds,
        unloadPointIds: tripFromData.unloadPointIds,
        loadPointName: tripFromData.loadPointName, // ✅ add this
        unloadPointName: tripFromData.unloadPointName, // ✅ add this
      };
      return { ...prev, clients: updatedClients };
    });
  }, [
    tripFromData.loadPointIds,
    tripFromData.unloadPointIds,
    tripFromData.loadPointName, // ✅ add to deps
    tripFromData.unloadPointName, // ✅ add to deps
  ]);

  // =========================================================================
  // Generate Trip Points
  // =========================================================================
  const generateTripPoints = (tripFromData) => {
    const loadPoints = tripFromData.loadPointIds.map((id, index) => ({
      point_type: "load",
      area_id: id,
      loadUnloadSequence: index + 1,
      reach_time: new Date(tripFromData.startDateTime)
        .toISOString()
        .slice(0, 19),
      leave_time: new Date(
        new Date(tripFromData.startDateTime).getTime() + 30 * 60000,
      )
        .toISOString()
        .slice(0, 19),
      note: `Loaded goods from Area ${id}`,
      status: "active",
    }));

    const unloadPoints = tripFromData.unloadDateTime
      ? tripFromData.unloadPointIds.map((id, index) => ({
          point_type: "unload",
          area_id: id,
          loadUnloadSequence: index + 1,
          reach_time: new Date(
            new Date(tripFromData.unloadDateTime).getTime() +
              index * 2 * 3600000,
          )
            .toISOString()
            .slice(0, 19),
          leave_time: new Date(
            new Date(tripFromData.unloadDateTime).getTime() +
              (index * 2 + 1) * 3600000,
          )
            .toISOString()
            .slice(0, 19),
          note: `Unloaded goods at Area ${id}`,
          status: "active",
        }))
      : [];

    return [...loadPoints, ...unloadPoints];
  };

  // =========================================================================
  // Handle Add Customer ✅ Add new client
  // =========================================================================
  const handleAddCustomer = () => {
    setClientFromData((prev) => ({
      ...prev,
      clients: [
        ...prev.clients,
        {
          customerId: "",
          referenceName: "",
          referencePhone: "",
          note: "",
          ClientBill: [
            {
              head_id: "",
              date: new Date().toISOString().split("T")[0],
              voucher_number: "",
              phone: "",
              amount: "",
            },
          ],
        },
      ],
    }));
  };

  // =========================================================================
  // Handle Delete Customer
  // =========================================================================
  const handleDeleteCustomer = (index) => {
    setClientFromData((prev) => ({
      ...prev,
      clients: prev.clients.filter((_, i) => i !== index),
    }));
  };

  // =========================================================================
  // Update single client by index (supports functional updater from child)
  // =========================================================================
  const handleClientChange = (index, updated) => {
    setClientFromData((prev) => {
      const newClients = [...prev.clients];
      newClients[index] =
        typeof updated === "function" ? updated(newClients[index]) : updated;
      return { ...prev, clients: newClients };
    });
  };

  // =========================================================================
  // Handle Submit all data for backend
  // =========================================================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    const errors = validateFormFields(
      tripFromData,
      vehicleFromData,
      clientFromData,
      cargoData,
      t,
    );
    setValidationErrors(errors);

    const allErrors = [
      ...Object.values(errors.trip),
      ...Object.values(errors.vehicle),
      ...Object.values(errors.client),
      ...Object.values(errors.cargo),
    ];

    if (allErrors.length > 0) {
      allErrors.forEach((err) => toast.error(err));
      return;
    }

    const payload = {
      ...tripFromData,
      ...vehicleFromData,
      // ✅ Send full clients array
      clients: clientFromData.clients.map((client) => ({
        customerId: client.customerId,
        tripType: client.tripType,
        referenceName: client.referenceName,
        referencePhone: client.referencePhone,
        loadPointIds: client.loadPointIds,
        unloadPointIds: client.unloadPointIds,
        loadPointName: client.loadPointName,
        unloadPointName: client.unloadPointName,
        note: client.note,
        ClientBill: client.ClientBill?.map((bill) => ({
          customer_id: client.customerId,
          head_id: bill.head_id,
          date: bill.date,
          voucher_number: bill.voucher_number,
          phone: client.referencePhone,
          amount: bill.amount,
          note: client.note,
        })),
      })),
      cargo: cargoData,
      tripPoints: generateTripPoints(tripFromData),
    };

    console.log("Form Payload:", payload);

    try {
      const tripServices = new TripServices();
      const res = await tripServices.create(payload);

      // if (res.status === 200 ) {
      toast.success(t("createdSuccess"));
      navigate("/trip-information");
      handleReset();
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error(t("submitError"));
    }
  };

  // =========================================================================
  // Handle Reset all data
  // =========================================================================
  const handleReset = () => {
    setTripFromData({
      companyId: 1,
      tripType: "company",
      challanNumber: "0",
      tripTitle: "",
      orderNo: "0",
      gatePassNo: "0",
      startDateTime: new Date().toISOString(),
      unloadDateTime: "",
      tripSuspensAmount: "",
      loadPointIds: [],
      unloadPointIds: [],
      loadPointName: [],
      unloadPointName: [],
      note: "",
    });
    setVehicleFromData({
      vehicleArrangement: "ownVehicle",
      vehicleId: "",
      opening_fuel_is_full: true,
      opening_fuel_qty: "",
      tank_capacity: "",
      outsideVehicleType: "",
      outsideVehicleSize: "",
      vehicleNumber: "",
      tripSuspensAmount: "",
      odometerStart: "",
      odometerEnd: "",
      outsideDriverInfo: "",
      outsideHelperInfo: "",
      driverId: "",
      helperId: "",
      supplierBill: [],
    });
    setClientFromData({
      clients: [
        {
          customerId: "",
          referenceName: "",
          referencePhone: "",
          note: "",
          loadPointIds: [],
          unloadPointIds: [],
          loadPointName: [],
          unloadPointName: [],
          ClientBill: [
            {
              head_id: "",
              date: new Date().toISOString().split("T")[0],
              voucher_number: "0",
              amount: "0",
            },
          ],
        },
      ],
    });
    setCargoData({
      goods: "",
      qty: "0",
      unitId: 6,
      productIds: [],
    });
    setIsReset(true);
    setValidationErrors({ trip: {}, vehicle: {}, client: {} });
  };

  return (
    <form onSubmit={handleSubmit}>
      <TripFrom
        tripFromData={tripFromData}
        setTripFromData={setTripFromData}
        validation={validationErrors.trip}
        areas={areas}
      />

      <CargoFrom
        cargoData={cargoData}
        setCargoData={setCargoData}
        validation={validationErrors.cargo}
      />

      <VehicleFrom
        vehicleFromData={vehicleFromData}
        setVehicleFromData={setVehicleFromData}
        validation={validationErrors.vehicle}
        isReset={isReset}
        employees={employees}
        vehicles={vehicles}
        dealers={dealers}
        heads={heads}
      />

      <Card title={t("customerInformation")} className="mt-10 space-y-4 shadow-lg">
        {/* ✅ Render each client as its own MaintenanceFrom */}
        {clientFromData.clients.map((client, index) => (
          <ClientFrom
            key={index}
            index={index}
            clientFromData={client}
            setClientFromData={(updated) => handleClientChange(index, updated)}
            validation={validationErrors.client}
            isReset={isReset}
            dealers={dealers}
            heads={heads}
            tripFromData={tripFromData}
            showDelete={clientFromData.clients.length > 1}
            onDelete={() => handleDeleteCustomer(index)}
            isFirstClient={index === 0}
          />
        ))}

        {/* ✅ Add Customer Button */}
        <button
          type="button"
          onClick={handleAddCustomer}
          className="mx-auto mt-4 flex gap-2 rounded-full border border-green-500 bg-green-500 p-2 text-white hover:bg-green-600"
        >
          {t("addCustomer")} <PlusIcon className="h-6 w-6" />
        </button>

        <div className="mt-5 flex justify-end gap-4">
          <button
            type="button"
            onClick={handleReset}
            className="rounded bg-red-500 px-6 py-2 text-white hover:bg-red-600"
          >
            {t("reset")}
          </button>
          <button
            type="submit"
            className="rounded bg-green-500 px-6 py-2 text-white hover:bg-green-600"
          >
            {t("submit")}
          </button>
        </div>
      </Card>
    </form>
  );
}
