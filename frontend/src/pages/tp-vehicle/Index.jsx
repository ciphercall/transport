import { useEffect, useState } from "react";
import TripInfoTable from "./TripInfoTable";
import TpVehiclesService from "@/services/TpVehiclesService";
import { actions } from "./action";
import StatusUpdateFrom from "./from/StatusUpdateFrom";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import SearchFrom from "@/pages/tp-vehicle/from/SearchFrom.jsx";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import { useNavigate } from "react-router-dom";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import CompanyService from "@/services/CompanyService";
// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import { DataNotFound } from "@/components/DataNotFound.jsx";
import permissions from "@/constant/permissions";
import { PrintColumns } from "./PrintColumns";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";

// service instance
const tpVehiclesService = new TpVehiclesService();

export default function Index() {
  const { t } = useTranslation("translation", { keyPrefix: "vehicleInfoPage" });
  const statusOptions = [
    { label: t("active"), value: "active", status: "active" },
    { label: t("maintenance"), value: "maintenance", status: "maintenance" },
    { label: t("inactive"), value: "inactive", status: "inactive" },
    { label: t("retired"), value: "retired", status: "retired" },
  ];
  const printLabelKeys = {
    tVehicleNo: "vehicle_no",
    "company.nameEn": "company",
    "driver.employeeName": "driver",
    "helper.employeeName": "helper",
    "vehicleType.name": "vehicle_type",
    rent: "rent",
    color: "color",
    ownership: "ownership",
    status: "status",
    vehicleSize: "vehicle_size",
    fuelType: "fuel_types",
    vehicleCc: "vehicle_cc",
    purchaseDate: "purchase_date",
    regNo: "reg_no",
    numberPlate: "number_plate",
    chassisNumber: "chassis_number",
    engineNo: "engine_no",
    tyreSize: "tyre_size",
    bodyType: "body_type",
    capacity: "capacity",
    fuelTankCapacity: "fuel_tank_capacity",
    odometerUnit: "odometer_unit",
    currentOdometer: "current_odometer",
    totalKm: "total_km",
    totalFuel: "total_fuel",
    totalExp: "total_expense",
    notes: "notes",
  };
  const translatedPrintColumns = PrintColumns.map((column) => ({
    ...column,
    label: printLabelKeys[column.key]
      ? t(printLabelKeys[column.key])
      : column.label,
  }));
  // Auto Sidebar Collapsed
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();
  const [reloading, setReloading] = useState(false);

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState({ id: null, action: null });
  const [print, setPrint] = useState(false);
  const [statusData, setStatusData] = useState([]);
  const [searchData, setSearchData] = useState({
    tVehicleNo: "",
    vehicleSize: "",
    gpsDeviceId: "",
    vehicleModelId: "",
    vehicleTypeId: "",
    fuelType: "",
    ownership: "",
    status: "",
    purchaseDateFrom: "",
    purchaseDateTo: "",
    keyword: "",
  });

  const [pagination, setPagination] = useState({
    first: 0,
    rows: 25,
    page: 0,
    totalRecords: 0,
  });
  const navigate = useNavigate();

  // =========================================================================
  // Dropdowns (Company) for the filter
  // =========================================================================
  const [companyList, setCompanyList] = useState([]);
  const companyService = new CompanyService();
  useEffect(() => {
    const loadDropdowns = async () => {
      try {
        const [companies] = await Promise.all([companyService.getAll()]);

        const formattedCompanies = (companies || []).map((t) => ({
          label: t.nameEn,
          value: t.id,
        }));

        setCompanyList(formattedCompanies);
      } catch (err) {
        console.error("Failed to load dropdowns:", err);
      }
    };

    loadDropdowns();
  }, []);

  // =========================================================================
  // Fetch vehicles (runs on first load and search)
  // =========================================================================
  const fetchVehicles = async (page = 1, limit = 100, filters = searchData) => {
    setLoading(true);
    try {
      setReloading(true);
      const res = await tpVehiclesService.getAll(
        filters.tVehicleNo,
        filters.vehicleSize,
        filters.gpsDeviceId,
        filters.vehicleModelId,
        filters.vehicleModelId,
        filters.fuelType,
        filters.ownership,
        filters.status,
        filters.purchaseDateFrom,
        filters.purchaseDateTo,
        filters.keyword,
        page,
        limit,
      );

      const { data, total = 1, current_page, totalStatus } = res;

      setVehicles(data);
      setStatusData(totalStatus);

      setPagination({
        first: (current_page - 1) * limit,
        rows: limit,
        page: current_page - 1,
        totalRecords: total,
      });
      setReloading(false);
    } catch (error) {
      console.error("Failed to fetch vehicles:", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchVehicles();
  }, []);

  // =========================================================================
  // Handle search (called by SearchFrom)
  // =========================================================================
  const handleSearch = async () => {
    await fetchVehicles(1, pagination.rows, searchData);
  };

  // =========================================================================
  // Handle action (view, edit, delete)
  // =========================================================================
  const handleAction = async (value, data) => {
    setSelected({ data: data, action: value });

    if (value === "view") {
      navigate(`/vehicles-info/${data?.id}`);
      return;
    }

    if (value === "edit") {
      navigate(`/update-vehicle/${data?.id}`);
      return;
    }

    await handleSweetAction({
      value,
      service: tpVehiclesService,
      id: data?.id,
      onSuccess: ({ id }) => {
        setVehicles((prev) => prev.filter((v) => v.id !== id));
      },
    });
  };

  // =========================================================================
  // Handle Print
  // =========================================================================
  const handlePrint = () => setPrint(!print);

  // =========================================================================
  // Handle Reset
  // =========================================================================
  const handleReset = () => {
    setSearchData({
      id: "",
      vehicleModelId: "",
      gpsDeviceId: "",
      vehicleSize: "",
      vehicleTypeId: "",
      fuelType: "",
      ownership: "",
      status: "",
      purchaseDateFrom: "",
      purchaseDateTo: "",
      keyword: "",
    });

    fetchVehicles(1, pagination.rows, searchData);
  };

  // =========================================================================
  // Handle Auto Sidebar Collapsed
  // =========================================================================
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

  // =========================================================================
  // Update Vehicle Status Locally
  // =========================================================================
  const updateVehicleStatusLocally = (id, newStatus) => {
    setVehicles((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v)),
    );
  };

  // =========================================================================
  // Handle Reload
  // =========================================================================
  const handleReload = async () => {
    setReloading(true);
    await fetchVehicles();
    setReloading(false);
  };

  return (
    <div className="p-4">
      {/* 🔍 Search form */}
      <SearchFrom
        indexData={vehicles}
        fromData={searchData}
        setFromData={setSearchData}
        print={print}
        handlePrint={handlePrint}
        handleSearch={handleSearch} // pass the trigger
        handleReset={handleReset}
        addBtn={true}
        printBtn={true}
        companyList={companyList}
        addPermission={permissions.vehicleInfo.create}
        printPermission={permissions.vehicleInfo.print}
      />

      {/* Reload for data */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold sm:text-2xl">{t("title")}</h2>
          {reloading && <SpinnerSquare />}
        </div>

        <div className="flex w-full items-start gap-2 sm:w-auto sm:items-center">
          <div className="min-w-0 flex-1 sm:flex-none sm:pr-2">
            <StatusCountCards options={statusOptions} data={statusData} />{" "}
          </div>
          <div className="shrink-0">
            <ReloadButton reloading={reloading} onClick={handleReload} />
          </div>
        </div>
      </div>

      {/* 🧾 Table or Print */}
      {print ? (
        <PrintTable data={vehicles} columns={translatedPrintColumns} />
      ) : (
        <>
          {!vehicles.length > 0 ? (
            <DataNotFound />
          ) : (
            <TripInfoTable
              actions={actions}
              data={vehicles}
              handleAction={handleAction}
            />
          )}
        </>
      )}

      {/* ✅ Pagination */}
      <TailwindPagination
        pagination={pagination}
        loadDeliveries={(page, rows) => fetchVehicles(page, rows, searchData)}
      />

      {/* ⚙️ Status Update */}
      <StatusUpdateFrom
        service={tpVehiclesService}
        selected={selected}
        setSelected={setSelected}
        statusOptions={statusOptions}
        onStatusUpdated={updateVehicleStatusLocally}
      />
    </div>
  );
}
