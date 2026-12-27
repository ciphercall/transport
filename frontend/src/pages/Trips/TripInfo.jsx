import { useState, useEffect } from "react";
import TripServices from "@/services/TripServices";
import { useNavigate } from "react-router-dom";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import { DataNotFound } from "@/components/DataNotFound.jsx";
import TripInformationTable from "@/pages/Trips/TripInformationTable.jsx";
import SearchFrom from "@/pages/Trips/from/SearchFrom.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import TripPrint from "@/pages/Trips/TripPrint.jsx";
// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import permissions from "@/constant/permissions";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";

const tripServices = new TripServices();

export default function TripInfo() {
  const { t } = useTranslation();
  const statusOptions = [
    { label: t("tripInformationPage.draft"), value: "draft", status: "draft" },
    { label: t("tripInformationPage.booked"), value: "booked", status: "booked" },
    {
      label: t("tripInformationPage.in_transit"),
      value: "inTransit",
      status: "inTransit",
    },
    {
      label: t("tripInformationPage.delivered"),
      value: "delivered",
      status: "delivered",
    },
    {
      label: t("tripInformationPage.cancelled"),
      value: "cancelled",
      status: "cancelled",
    },
    {
      label: t("tripInformationPage.archived"),
      value: "archived",
      status: "archived",
    },
  ];

  // Auto Sidebar Collapsed
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  const navigate = useNavigate();
  const [tripData, setTripData] = useState([]);
  const [reloading, setReloading] = useState(false);
  const [print, setPrint] = useState(false);
  const [landscape, setLandscape] = useState(true);

  const [pagination, setPagination] = useState({
    first: 0,
    rows: 25,
    page: 0,
    totalRecords: 0,
  });

  const [searchFormData, setSearchFormData] = useState({
    status: "",
    tripId: "",
    tripName: "",
    vehicleId: "",
    vehicleName: "",
    customerId: "",
    customerName: "",
    supplierId: "",
    supplierName: "",
    driverId: "",
    driverName: "",
    startDate: "",
    endDate: "",
  });
  const [statusData, setStatusData] = useState([]);
  const [show, setShow] = useState(false);
  const [selected, setSelected] = useState({ data: null, action: null });

  // 🔹 Fetch paginated & filtered KMPL records
  const fetchTrip = async (page = 1, limit = 50) => {
    setReloading(true);
    try {
      const res = await tripServices.getAll2({
        status: searchFormData.status,
        tripTitle: searchFormData.tripId,
        vehicleId: searchFormData.vehicleId,
        customerId: searchFormData.customerId,
        supplierId: searchFormData.supplierId,
        driverId: searchFormData.driverId,
        startDate: searchFormData.startDate,
        endDate: searchFormData.endDate,
        page,
        limit,
      });

      const { data, total, current_page, totalStatus } = res;

      setTripData(data);
      setStatusData(totalStatus);
      setPagination({
        first: (current_page - 1) * limit,
        rows: limit,
        page: current_page - 1,
        totalRecords: total,
      });
      setReloading(false);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTrip();
  }, []);

  const handleSearch = () => {
    fetchTrip(1, pagination.rows, searchFormData);
  };

  const handleClear = () => {
    setSearchFormData({
      status: "",
      vehicleArrangement: "",
      tripType: "",
      voucherNumber: "",
      tripTitle: "",
      challanNumber: "",
      customerName: "",
    });

    fetchTrip();
  };

  // ----------------------------- Print ------------------------
  const handlePrint = () => setPrint(!print);

  // ----------------------------- Reload for data ------------------------
  const handleReload = async () => {
    setReloading(true);
    await fetchTrip();
    setReloading(false);
  };

  // --------------------------------------Auto Sidebar Collapsed--------------------------------------------
  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    // Detect dark mode based on a CSS class or theme setting
    setIsDarkMode(
      window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches,
    );
    return () => {
      dispatch(handleSidebarCollapsed(false));
    };
  }, []);

  return (
    <div>
      <SearchFrom
        searchData={searchFormData}
        setSearchData={setSearchFormData}
        handleSearch={handleSearch}
        handleClear={handleClear}
        handlePrint={handlePrint}
        statusOptions={statusOptions}
        data={tripData}
        print={print}
        addPermission={permissions.tripInformation.create}
        printPermission={permissions.tripInformation.print}
      />

      {/* Reload for data */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold sm:text-2xl">
            {t("tripInformationPage.title")}
          </h2>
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

      {print ? (
        <TripPrint
          landscape={landscape}
          setLandscape={setLandscape}
          data={tripData}
          searchFormData={searchFormData}
        />
      ) : (
        <>
          {tripData?.length > 0 ? (
            <TripInformationTable
              data={tripData}
              setSelected={setSelected}
              setShow={setShow}
              poweredBy="trip"
              handleReload={handleReload}
            />
          ) : (
            <DataNotFound />
          )}
        </>
      )}

      <TailwindPagination
        pagination={pagination}
        loadDeliveries={(page, rows) => fetchTrip(page, rows, searchFormData)}
      />

      {/*<StatusUpdateForm*/}
      {/*  selected={selected}*/}
      {/*  setSelected={setSelected}*/}
      {/*  service={tripServices}*/}
      {/*  statusOptions={statusOptions}*/}
      {/*  onStatusUpdated={updateTripStatusLocally}*/}
      {/*/>*/}
    </div>
  );
}
