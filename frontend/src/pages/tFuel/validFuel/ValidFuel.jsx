import { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal.jsx";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import StatusUpdateFrom from "@/components/common/StatusUpdateFrom.jsx";
import SearchFrom from "@/pages/tFuel/from/SearchFrom.jsx";
import FuelView from "@/components/printing/ViewPrint.jsx";
import { useNavigate } from "react-router-dom";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import {
  fuelPrintCols,
  validFuelPrintCols,
} from "@/pages/tFuel/FuelPrintCols.jsx";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import { Printing, View } from "@/pages/tFuel/ViewOrPrinting.jsx";
import permissions from "@/constant/permissions.js";

import { useDispatch } from "react-redux";
import { handleSidebarCollapsed } from "@/store/layout.js";
import { DataNotFound } from "@/components/DataNotFound.jsx";
import TransportReportService from "@/services/TransportReportService.js";
import ValidReportTable from "@/pages/tFuel/validFuel/ValidReportTable.jsx";
import FuelIssueService from "@/services/FuelIssueService.js";
import { useTranslation } from "react-i18next";

const fuelIssueService = new FuelIssueService();

export default function ValidFuel() {
  const { t } = useTranslation();
  const statusOptions = [
    { label: t("fuelIssuePage.valid"), value: "valid" },
    { label: t("fuelIssuePage.expired"), value: "expired" },
    { label: t("fuelIssuePage.pending"), value: "pending" },
    { label: t("fuelIssuePage.unknown"), value: "unknown" },
  ];
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [fuelData, setFuelData] = useState([]);
  const [print, setPrint] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [pagination, setPagination] = useState({
    first: 0,
    rows: 25,
    page: 0,
    totalRecords: 0,
  });

  // =========================================================================
  // Search From Data
  // =========================================================================
  const [searchFromData, setSearchFromData] = useState({
    product_id: "",
    station_id: "",
    trip_id: "",
    vehicle_id: "",
    driver_id: "",
    group_by: "",
    start: "",
    end: "",
  });
  const [res, setRes] = useState({})

  const [show, setShow] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalContent, setModalContent] = useState(null);
  const [selected, setSelected] = useState({ data: null, action: null });

  // =========================================================================
  // Fetch Fuel Issues
  // =========================================================================
  const fetchFuelIssues = async (
    page = 1,
    limit = 25,
    filters = searchFromData,
  ) => {
    setReloading(true);

    try {
      const res = await TransportReportService.FuelIssueReport({
        product_id: filters.product_id,
        station_id: filters.station_id,
        trip_id: filters.trip_id,
        vehicle_id: filters.vehicle_id,
        driver_id: filters.driver_id,
        group_by: filters.group_by,
        startDate: filters.start,
        endDate: filters.end,
      });

      setRes(res);

      const data = res?.groups || [];

      setFuelData(data);

      setPagination({
        first: 0,
        rows: limit,
        page: 0,
        totalRecords: data.length,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setReloading(false);
    }
  };

  useEffect(() => {
    fetchFuelIssues();
  }, []);

  // =========================================================================
  // Handle Clear
  // =========================================================================
  const handleClear = () => {
    const cleared = {
      product_id: "",
      station_id: "",
      trip_id: "",
      vehicle_id: "",
      driver_id: "",
      group_by: "",
      start: "",
      end: "",
    };
    setSearchFromData(cleared);
    fetchFuelIssues(1, pagination.rows, cleared);
  };

  // =========================================================================
  // Handle Modal Action
  // =========================================================================
  const handleModalAction = async (action, row) => {
    switch (action) {
      case "status":
        setModalTitle(t("fuelIssuePage.update_status"));
        setSelected({ data: row, action });
        break;

      case "delete":
        await handleSweetAction({
          value: "delete",
          service: fuelIssueService,
          id: row?.id,
        });
        fetchFuelIssues(pagination.page + 1, pagination.rows);
        break;

      case "edit":
        setModalTitle(t("fuelIssuePage.edit"));
        navigate(`/update-fuel/${row?.id}`);
        setShow(true);
        fetchFuelIssues(pagination.page + 1, pagination.rows);
        break;

      case "view":
        setModalTitle(t("fuelIssuePage.view"));
        setModalContent(
          <FuelView
            documentTitle={t("fuelIssuePage.fuel_information")}
            data={row}
            view={<View data={row} />}
          >
            <Printing data={row} />
          </FuelView>,
        );
        setShow(true);
        break;

      default:
        console.warn("Unknown action:", action);
    }
  };

  // =========================================================================
  // Update Vehicle Status Locally
  // =========================================================================
  const updateVehicleStatusLocally = (id, newStatus) => {
    setFuelData((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v)),
    );
  };

  // =========================================================================
  // Handle Search
  // =========================================================================
  const handleSearch = () =>
    fetchFuelIssues(1, pagination.rows, searchFromData);

  // =========================================================================
  // Auto Sidebar Collapse
  // =========================================================================
  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    return () => dispatch(handleSidebarCollapsed(false));
  }, [dispatch]);


  // =========================================================================
  // Handle Print
  // =========================================================================
  const handlePrint = () => {
    setPrint(!print);
  };

  // =========================================================================
  // Handle Reload
  // =========================================================================
  const handleReload = async () => {
    setReloading(true);
    await fetchFuelIssues();
    setReloading(false);
  };

  console.log("res", res);

  return (
    <div>
      {/* ------------------------- Search From ------------------------- */}
      <SearchFrom
        fromData={searchFromData}
        setFromData={setSearchFromData}
        handleSearch={handleSearch}
        onClear={handleClear}
        handlePrint={handlePrint}
        print={print}
        type="valid"
        printBtn={true}
        statusOptions={statusOptions}
        addPermission={permissions.fuel.create}
        printPermission={permissions.fuel.print}
      />

      {/* ------------------------- Reload for data ------------------------- */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold sm:text-2xl">
            {t("fuelIssuePage.valid_report")}
          </h2>
          {reloading && <SpinnerSquare />}
        </div>
        <div className="flex w-full items-start gap-2 lg:w-auto lg:items-center">
          <div className="flex flex-1 flex-wrap items-center gap-2 text-sm sm:text-base lg:flex-none">
            <p>{t("fuelIssuePage.total_qty")}: {res.summary?.totalFuelQty}L | </p>
            <p>{t("fuelIssuePage.total_cost_summary")}: ৳{res.summary?.totalFuelCost} | </p>
          </div>
          <div className="shrink-0">
            <ReloadButton reloading={reloading} onClick={handleReload} />
          </div>
        </div>
      </div>

      {/* ------------------------- Print Table ------------------------- */}
      {print ? (
        <PrintTable
          footer={"footer"}
          total="validFuel"
          data={fuelData}
          customTable="validFuel"
          poweredBy="validFuel"
          documentTitle={t("fuelIssuePage.valid_list")}
          displayTitle={t("fuelIssuePage.valid_list")}
          columns={validFuelPrintCols}
        />
      ) : (
        <>
          {fuelData?.length > 0 ? (
            <ValidReportTable
              data={fuelData}
              handleAction={handleModalAction}
              setShow={setShow}
              type="valid"
            />
          ) : (
            <DataNotFound />
          )}
        </>
      )}

      {/* ------------------------- Pagination ------------------------- */}
      <TailwindPagination
        pagination={pagination}
        loadDeliveries={(page, rows) =>
          fetchFuelIssues(page, rows, searchFromData)
        }
      />

      {/* ------------------------- Modal ------------------------- */}
      <Modal
        activeModal={show}
        onClose={() => setShow(false)}
        title={modalTitle}
        centered
        className="max-w-xl rounded-xl md:max-w-2xl xl:max-w-4xl"
        labelClass="hidden"
      >
        {modalContent}
      </Modal>

      {/* ------------------------- Status Update ------------------------- */}
      <StatusUpdateFrom
        selected={selected}
        setSelected={setSelected}
        // service={fuelIssueService}
        statusOptions={statusOptions}
        title={modalTitle}
        handleReload={handleReload}
        onStatusUpdated={updateVehicleStatusLocally}
      />
    </div>
  );
}
