import React, { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import MaintenanceForm from "@/pages/t-products-requests/from/RequestFrom.jsx";
import StatusUpdateForm from "@/pages/tp-vehicle/from/StatusUpdateFrom.jsx";
import SearchFrom from "@/pages/t-products-requests/from/SearchFrom.jsx";
import ItemMovementsTable from "@/pages/t-products-requests/ItemMovementsTable.jsx";
import { useNavigate } from "react-router-dom";
import TStoreRequestService from "@/services/TStoreRequestService";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import { itemMovementsPrintCols } from "@/pages/t-products-requests/ItemMovementsPrintCols.jsx";
import { DataNotFound } from "@/components/DataNotFound.jsx";
// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import permissions from "@/constant/permissions";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";

const tStoreRequestService = new TStoreRequestService();

export default function MaintenancePage() {
  const { t } = useTranslation("translation", { keyPrefix: "productStoreRequestPage" });
  const statusOptions = [
    "draft", "pending", "checked", "approved", "rejected", "partially_issued",
    "issued", "received", "closed", "canceled",
  ].map((status) => ({ label: t(`statuses.${status}`), value: status, status }));
  // Auto Sidebar Collapsed
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  const navigate = useNavigate();
  const [maintenance, setMaintenance] = useState([]);
  const [productRequestData, setProductRequestData] = useState([]);
  const [print, setPrint] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [pagination, setPagination] = useState({
    first: 0,
    rows: 25,
    page: 0,
    totalRecords: 0,
  });

  const [searchFormData, setSearchFormData] = useState({
    from_vehicle_id: "",
    to_vehicle_id: "",
    trx_code: "",
    trx_type: "",
    sector_id: "",
    vehicle_id: "",
    maintenance_job_id: "",
    request_type: "",
    status: "",
    start_date: "",
    end_date: "",
  });

  const [show, setShow] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalContent, setModalContent] = useState(null);
  const [selected, setSelected] = useState({ data: null, action: null });
  const [statusData, setStatusData] = useState([]);

  // =========================================================================
  // Fetch paginated & filtered maintenance jobs
  // =========================================================================
  const fetchMaintenance = async (
    sector_id,
    vehicle_id,
    maintenance_job_id,
    request_type,
    status,
    start_date,
    end_date,
    page = 1,
    limit = 25,
    filters = searchFormData,
  ) => {
    try {
      setReloading(true);
      const res = await tStoreRequestService.getAll(
        filters.sector_id,
        filters.vehicle_id,
        filters.maintenance_job_id,
        filters.request_type,
        filters.status,
        filters.start_date,
        filters.end_date,
        page,
        limit,
      );

      const { data, total, current_page, totalStatus } = res;

      setMaintenance(data);
      setProductRequestData(data);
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
    fetchMaintenance();
  }, []);

  // =========================================================================
  // Handle Search
  // =========================================================================
  const handleSearch = () => {
    fetchMaintenance(1, pagination.rows, searchFormData);
  };

  // =========================================================================
  // Handle Clear
  // =========================================================================
  const handleClear = () => {
    setSearchFormData({
      vehicle_id: "",
      mechanic_id: "",
      status: "",
    });
    fetchMaintenance(1, pagination.rows, {
      vehicle_id: "",
      mechanic_id: "",
      status: "",
    });
  };

  // =========================================================================
  // Handle Modal Action
  // =========================================================================
  const handleModalAction = async (action, id) => {
    switch (action) {
      case "status":
        setModalTitle(t("updateStatus"));
        setSelected({ data: id, action });
        break;

      case "delete":
        await handleSweetAction({
          value: "delete",
          service: tStoreRequestService,
          id: id?.id,
        });
        fetchMaintenance(pagination.page + 1, pagination.rows);
        break;

      case "view":
        navigate(`/product-store-request/${id?.id}`);
        break;

      default:
        console.warn("Unknown action:", action);
    }
  };

  // =========================================================================
  // Handle Print
  // =========================================================================
  const handlePrint = () => setPrint(!print);

  // =========================================================================
  // Update Vehicle Status Locally
  // =========================================================================
  const updateVehicleStatusLocally = (id, newStatus) => {
    setMaintenance((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v)),
    );
  };

  // =========================================================================
  // Handle Reload
  // =========================================================================
  const handleReload = async () => {
    setReloading(true);
    await fetchMaintenance();
    setReloading(false);
  };

  // =========================================================================
  // Auto Sidebar Collapsed
  // =========================================================================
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
        print={print}
        handlePrint={handlePrint}
        fromData={searchFormData}
        setFromData={setSearchFormData}
        statusOptions={statusOptions}
        handleSearch={handleSearch}
        handleClear={handleClear}
        handleReload={handleReload}
        data={maintenance}
        addPermission={permissions.maintenance.create}
        printPermission={permissions.maintenance.print}
      />

      {/* Reload for data */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold sm:text-2xl">
            {t("title")}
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
        <PrintTable
          data={maintenance}
          columns={itemMovementsPrintCols}
          customTable="request"
          poweredBy="request"
          documentTitle={t("title")}
          total={"request"}
        />
      ) : (
        <>
          {maintenance?.length > 0 ? (
            <ItemMovementsTable
              data={maintenance}
              handleAction={handleModalAction}
              setShow={setShow}
              poweredBy="maintenance"
            />
          ) : (
            <DataNotFound />
          )}
        </>
      )}

      <TailwindPagination
        pagination={pagination}
        loadDeliveries={(page, rows) =>
          fetchMaintenance(page, rows, searchFormData)
        }
      />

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

      <StatusUpdateForm
        selected={selected}
        setSelected={setSelected}
        service={tStoreRequestService}
        statusOptions={statusOptions}
        onStatusUpdated={updateVehicleStatusLocally}
        title={t("updateStatus")}
      />
    </div>
  );
}
