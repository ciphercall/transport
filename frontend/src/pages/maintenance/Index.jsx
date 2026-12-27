import React, { useCallback, useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import TVMaintenanceJobService from "@/services/TVMaintenanceJobService";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import MaintenanceForm from "@/pages/maintenance/from/MaintenanceFrom.jsx";
import StatusUpdateForm from "@/pages/tp-vehicle/from/StatusUpdateFrom.jsx";
import SearchFrom from "@/pages/maintenance/from/SearchFrom.jsx";
import MaintenanceTable from "@/pages/maintenance/MaintenanceTable.jsx";
import { useNavigate } from "react-router-dom";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import { maintenancePrintCols } from "@/pages/maintenance/MaintenancePrintCols.jsx";
import { DataNotFound } from "@/components/DataNotFound.jsx";
// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import permissions from "@/constant/permissions";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";

const tvMaintenanceJobService = new TVMaintenanceJobService();

export default function MaintenancePage() {
  const { t } = useTranslation("translation", {
    keyPrefix: "maintenanceList",
  });
  const statusOptions = [
    { label: t("status_open"), value: "open", status: "open" },
    {
      label: t("status_in_progress"),
      value: "in_progress",
      status: "in_progress",
    },
    {
      label: t("status_completed"),
      value: "completed",
      status: "completed",
    },
    { label: t("status_billed"), value: "billed", status: "billed" },
  ];
  const translatedPrintColumns = maintenancePrintCols.map((column) => ({
    ...column,
    label: column.labelKey ? t(column.labelKey) : column.label,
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
    sector_id: "",
    vehicle_id: "",
    mechanic_id: "",
    workshop_id: "",
    issue_type: "",
    productType: "",
    product_id: "",
    status: "",
    start_date: "",
    end_date: "",
  });
  const [res, setRes] = useState({});

  const [show, setShow] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalContent, setModalContent] = useState(null);
  const [selected, setSelected] = useState({ data: null, action: null });
  const [statusData, setStatusData] = useState([]);

  // ============================================================
  // Fetch Maintenance
  // ============================================================
  const fetchMaintenance = useCallback(
    async (page = 1, limit = 25, filters = {}) => {
      try {
        setReloading(true);
        const res = await tvMaintenanceJobService.getAll(
          filters.sector_id,
          filters.vehicle_id,
          filters.mechanic_id,
          filters.workshop_id,
          filters.issue_type,
          filters.productType,
          filters.product_id,
          filters.status,
          filters.start_date,
          filters.end_date,
          page,
          limit,
        );

        setRes(res);

        const { mergedData: data, total, current_page, totalStatus } = res;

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
    },
    [],
  );

  useEffect(() => {
    fetchMaintenance();
  }, [fetchMaintenance]);

  // ============================================================
  // Handle Search
  // ============================================================
  const handleSearch = () => {
    fetchMaintenance(1, pagination.rows, searchFormData);
  };

  // ============================================================
  // Handle Clear
  // ============================================================
  const handleClear = () => {
    setSearchFormData({
      sector_id: "",
      vehicle_id: "",
      mechanic_id: "",
      status: "",
    });
    fetchMaintenance(1, pagination.rows, {
      sector_id: "",
      vehicle_id: "",
      mechanic_id: "",
      status: "",
    });
  };

  // ============================================================
  // Handle Modal Action
  // ============================================================
  const handleModalAction = async (action, id) => {
    switch (action) {
      case "status":
        setModalTitle(t("update_status"));
        setSelected({ data: id, action });
        break;

      case "delete":
        await handleSweetAction({
          value: "delete",
          service: tvMaintenanceJobService,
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

  // ============================================================
  // Handle Print
  // ============================================================
  const handlePrint = () => setPrint(!print);

  // ============================================================
  // Update Vehicle Status Locally
  // ============================================================
  const updateVehicleStatusLocally = (id, newStatus) => {
    setMaintenance((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v)),
    );
  };

  // ============================================================
  // Handle Reload
  // ============================================================
  const handleReload = async () => {
    setReloading(true);
    await fetchMaintenance();
    setReloading(false);
  };

  // ============================================================
  // Auto Sidebar Collapsed
  // ============================================================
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
  }, [dispatch]);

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
        addPermission={permissions.maintenance.create}
        printPermission={permissions.maintenance.print}
      />

      {/* Reload for data */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold sm:text-2xl">{t("title")}</h2>
          {reloading && <SpinnerSquare />}
        </div>

        <div className="flex w-full flex-col gap-2 lg:w-auto lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base">
            <p>
              {t("total_price")}: {res?.totalPrice} |{" "}
            </p>
            <p>
              {t("total_quantity")}: {res?.totalQuantity}
            </p>
          </div>
          <div className="flex w-full items-start gap-2 lg:w-auto lg:items-center">
            <div className="min-w-0 flex-1 lg:flex-none lg:pr-2">
              <StatusCountCards
                options={statusOptions}
                data={statusData}
              />{" "}
            </div>
            <div className="shrink-0">
              <ReloadButton reloading={reloading} onClick={handleReload} />
            </div>
          </div>
        </div>
      </div>

      {print ? (
        <PrintTable
          data={maintenance}
          columns={translatedPrintColumns}
          customTable="maintenance"
          poweredBy={t("maintenance")}
          documentTitle={t("document_title")}
          total={"maintenance"}
        />
      ) : (
        <>
          {maintenance?.length > 0 ? (
            <MaintenanceTable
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
        service={tvMaintenanceJobService}
        statusOptions={statusOptions}
        onStatusUpdated={updateVehicleStatusLocally}
        title={t("update_maintenance_status")}
      />
    </div>
  );
}
