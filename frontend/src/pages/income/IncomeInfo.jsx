import { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import TIncomeService from "@/services/TIncomeService";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import { actions } from "@/pages/income/action.js";
import IncomeSearch from "@/pages/income/from/IncomeSearch.jsx";
import IncomeTable from "@/pages/income/IncomeTable.jsx";
import IncomeForm from "@/pages/income/from/IncomeFrom.jsx";
import View from "@/pages/income/View.jsx";
import StatusUpdateFrom from "@/components/common/StatusUpdateFrom.jsx";
import clsx from "clsx";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import { PrintColumns } from "./PrintCol";
import TripServices from "@/services/TripServices";
import DealerService from "@/services/DealerService";
import EmployeeService from "@/services/EmployeeService";
import TpVehiclesService from "@/services/TpVehiclesService";
import AccountLedgerNameService from "@/services/AccountLedgerNameService";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import permissions from "@/constant/permissions";

const incomeService = new TIncomeService();

const statusOptions = [
  { label: "Valid", value: "valid" },
  { label: "Expired", value: "expired" },
  { label: "Pending", value: "pending" },
  { label: "Unknown", value: "unknown" },
];

export default function IncomeInfo() {
  // Auto Sidebar Collapsed
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  const [income, setIncome] = useState([]);
  const [reloading, setReloading] = useState(false);
  const [pagination, setPagination] = useState({
    first: 0,
    rows: 50,
    page: 0,
    totalRecords: 0,
  });

  const [searchFromData, setSearchFromData] = useState({
    trip_id: "",
    customer_id: "",
    driver_id: "",
    vehicle_id: "",
    start: "",
    end: "",
    status: "",
  });

  const [show, setShow] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalContent, setModalContent] = useState(null);
  const [selected, setSelected] = useState({ data: null, action: null });
  const [print, setPrint] = useState(false);

  // 🔹 filter DropdownData
  const [tripList, setTripList] = useState([]);
  const [customerList, setCustomerList] = useState([]);
  const [driverList, setDriverList] = useState([]);
  const [vehicleList, setVehicleList] = useState([]);
  const [headList, setHeadList] = useState([]);

  const tripService = new TripServices();
  const dealerService = new DealerService();
  const employeeService = new EmployeeService();
  const tpVehiclesService = new TpVehiclesService();
  const accountLedgerNameService = new AccountLedgerNameService();

  useEffect(() => {
    const loadDropdowns = async () => {
      try {
        const [trips, customers, drivers, vehicles, heads] = await Promise.all([
          tripService.getAll2(),
          dealerService.getCustomerPartnerDealList(),
          employeeService.getSalesEmpList(),
          tpVehiclesService.getAll(),
          accountLedgerNameService.getAllIncomeNames(),
        ]);

        const tripList = Array.isArray(trips?.data) ? trips.data : [];
        const formattedTrips = tripList.map((t) => ({
          label: t.tripTitle,
          value: t.id,
        }));

        const mergedCustomers = Array.isArray(customers)
          ? customers
          : customers?.mergedData || customers?.data || [];

        const formattedCustomers = mergedCustomers.map((s) => ({
          label: `${s.tradeName} (${s.dealerCode})`,
          value: s.id,
        }));

        // 🟢 Drivers dropdown (filtered by Production Farm)
        const empData = Array.isArray(drivers?.data) ? drivers.data : drivers;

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

        const formattedVehicles = (vehicles?.data || []).map((v) => ({
          label: v.tVehicleNo,
          value: v.id,
        }));

        setHeadList(heads.map((i) => ({ label: i.name, value: i.id })));
        setTripList(formattedTrips);
        setCustomerList(formattedCustomers);
        setDriverList(filteredDrivers);
        setVehicleList(formattedVehicles);
      } catch (err) {
        console.error("Failed to load dropdowns:", err);
      }
    };

    loadDropdowns();
  }, []);

  // 🔹 Fetch paginated & filtered documents
  const fetchIncome = async (
    page = 1,
    limit = 25,
    filters = searchFromData,
  ) => {
    try {
      const res = await incomeService.getAll(
        filters.trip_id,
        filters.customer_id,
        filters.driver_id,
        filters.vehicle_id,
        filters.status,
        filters.start,
        filters.end,
        page,
        limit,
      );

      console.log(res);

      const { data, total, current_page } = res;

      setIncome(data);

      setPagination({
        first: (current_page - 1) * limit,
        rows: limit,
        page: current_page - 1,
        totalRecords: total,
      });
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchIncome();
  }, []);

  // 🔍 Handle Search Button Click
  const handleSearch = () => {
    fetchIncome(1, pagination.rows, searchFromData);
  };

  // 🧾 Handle Clear Search (optional)
  const handleClear = () => {
    setSearchFromData({
      trip_id: "",
      customer_id: "",
      driver_id: "",
      vehicle_id: "",
      status: "",
      start: "",
      end: "",
    });
    fetchIncome(1, pagination.rows, {
      trip_id: "",
      customer_id: "",
      driver_id: "",
      vehicle_id: "",
      status: "",
      start: "",
      end: "",
    });
  };

  // ----------------------------- Reload for data ------------------------
  const handleReload = async () => {
    setReloading(true);
    await fetchIncome();
    setReloading(false);
  };

  const handleModalAction = async (action, id) => {
    console.log(action, id);

    switch (action) {
      case "status":
        setModalTitle("Update Status");
        setSelected({ data: id, action });
        break;

      case "delete":
        await handleSweetAction({
          value: "delete",
          service: incomeService,
          id: id?.id,
          onSuccess: ({ id }) => {
            setIncome((prev) => prev.filter((v) => v.id !== id));
          },
        });
        fetchIncome(pagination.page + 1, pagination.rows);
        break;

      case "edit":
        setModalTitle("Edit Income");
        setModalContent(
          <IncomeForm
            handleReload={handleReload}
            setShow={setShow}
            poweredBy="edit"
            data={id}
          />,
        );
        setShow(true);
        break;

      case "view":
        setModalTitle("Income View");
        setModalContent(<View data={id} />);
        setSelected({ data: id, action });
        setShow(true);
        break;

      // case "add":
      //   setModalTitle("Add Document");
      //   setModalContent(
      //     <IncomeForm setShow={setShow} poweredBy="add" data={id} />,
      //   );
      //   setShow(true);
      //   break;

      default:
        console.warn("Unknown action:", action);
    }
  };

  const handleClick = () => {
    setModalTitle("Add Income");
    setModalContent(
      <IncomeForm
        handleReload={handleReload}
        setShow={setShow}
        poweredBy="add"
      />,
    );
    setShow(true);
  };

  // ---------------------------------------- dynamic status update ------------------------------------------------
  const updateVehicleStatusLocally = (id, newStatus) => {
    setIncome((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v)),
    );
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

  const handlePrint = () => setPrint(!print);

  return (
    <div>
      {/* 🔍 Search Component */}
      <IncomeSearch
        statusOptions={statusOptions}
        fromData={searchFromData}
        setFromData={setSearchFromData}
        handleSearch={handleSearch}
        handleClear={handleClear}
        handleClick={handleClick}
        handlePrint={handlePrint}
        print={print}
        tripList={tripList}
        customerList={customerList}
        driverList={driverList}
        vehicleList={vehicleList}
        addPermission={permissions.incomeInfo.create}
        printPermission={permissions.incomeInfo.print}
      />

      {/* Reload for data */}
      <div className="flex justify-between">
        <h2 className="mb-4 text-2xl font-semibold">Incomes Info</h2>
        {reloading && <SpinnerSquare />}
        <ReloadButton reloading={reloading} onClick={handleReload} />
      </div>

      {/* 🧾 Table or Print */}
      {print ? (
        <PrintTable total={"income"} data={income} columns={PrintColumns} />
      ) : (
        <IncomeTable
          actions={actions}
          setShow={setShow}
          poweredBy
          data={income}
          handleAction={handleModalAction}
        />
      )}

      {/* ✅ Pagination */}
      <TailwindPagination
        pagination={pagination}
        loadDeliveries={(page, rows) => fetchIncome(page, rows, searchFromData)}
      />

      {/* 🧩 Modal */}
      <Modal
        activeModal={show}
        onClose={() => setShow(false)}
        title={modalTitle}
        centered
        className={clsx(
          "max-w-xl rounded-xl",
          selected?.action === "view"
            ? "max-w-xl md:max-w-2xl"
            : "max-w-2xl md:max-w-4xl",
        )}
        labelClass="hidden"
      >
        {modalContent}
      </Modal>

      {/*🔧 Status Update */}
      <StatusUpdateFrom
        selected={selected}
        setSelected={setSelected}
        service={incomeService}
        statusOptions={statusOptions}
        onStatusUpdated={updateVehicleStatusLocally}
      />
    </div>
  );
}
