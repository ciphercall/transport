import React, { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import StatusUpdateForm from "@/pages/tp-vehicle/from/StatusUpdateFrom.jsx";
import SearchFrom from "@/pages/vehicle-item-movements/from/SearchFrom.jsx";
import ItemMovementsTable from "@/pages/vehicle-item-movements/ItemMovementsTable.jsx";
import { useNavigate } from "react-router-dom";
import VehicleItemMovementsService from "@/services/VehicleItemMovementsService";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import { itemMovementsPrintCols } from "@/pages/vehicle-item-movements/ItemMovementsPrintCols.jsx";
import { DataNotFound } from "@/components/DataNotFound.jsx";
// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import permissions from "@/constant/permissions";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";

const vehicleItemMovementsService = new VehicleItemMovementsService();

// pending|approved|cancelled
export default function MaintenancePage() {
  const { t } = useTranslation("translation", {
    keyPrefix: "itemMovementsPage",
  });
  const statusOptions = ["pending", "approved", "cancelled"].map((status) => ({
    label: t(status),
    value: status,
    status,
  }));
  const printKeys = {
    id: "id",
    "company.nameEn": "company",
    "sector.name": "sector",
    "fromVehicle.tVehicleNo": "from_vehicle",
    "toVehicle.tVehicleNo": "to_vehicle",
    module: "module",
    trxCode: "trx_code",
    trxType: "trx_type",
    "totals.totalQty": "total_qty",
    "totals.totalAmount": "total_amount",
    grand_total: "grand_total",
    status: "status",
    "approvedBy.name": "approved_by",
    details: "used_parts",
  };
  const translatedPrintColumns = itemMovementsPrintCols.map((column) => ({
    ...column,
    label: t(printKeys[column.key], { defaultValue: column.label }),
  }));
  // Auto Sidebar Collapsed
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  const navigate = useNavigate();
  const [maintenance, setMaintenance] = useState([]);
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
    maintenance_job_id: "",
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
    from_vehicle_id,
    to_vehicle_id,
    trx_code,
    trx_type,
    maintenance_job_id,
    status,
    page = 1,
    limit = 25,
    filters = searchFormData,
  ) => {
    try {
      setReloading(true);
      const res = await vehicleItemMovementsService.getAll(
        filters.trx_code,
        filters.trx_type,
        filters.maintenance_job_id,
        filters.to_vehicle_id,
        filters.from_vehicle_id,
        filters.status,
        filters.start_date,
        filters.end_date,
        page,
        limit,
      );

      const { data, total, current_page, totalStatus } = res;

      setMaintenance(data);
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
        setModalTitle(t("update_status"));
        setSelected({ data: id, action });
        break;

      case "delete":
        await handleSweetAction({
          value: "delete",
          service: vehicleItemMovementsService,
          id: id?.id,
        });
        fetchMaintenance(pagination.page + 1, pagination.rows);
        break;

      case "view":
        navigate(`/maintenance-types/${id?.id}`);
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

      {print ? (
        <PrintTable
          data={maintenance}
          columns={translatedPrintColumns}
          customTable="maintenance"
          poweredBy="Maintenance"
          documentTitle={t("print_title")}
          total={"maintenance"}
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
        service={vehicleItemMovementsService}
        statusOptions={statusOptions}
        onStatusUpdated={updateVehicleStatusLocally}
        title={t("update_maintenance_status")}
      />
    </div>
  );
}
