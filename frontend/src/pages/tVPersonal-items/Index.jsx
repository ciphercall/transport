import React, { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import TVMaintenanceJobService from "@/services/TVMaintenanceJobService";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import StatusUpdateForm from "@/pages/tp-vehicle/from/StatusUpdateFrom.jsx";
import SearchFrom from "@/pages/tVPersonal-items/from/SearchFrom.jsx";
import { useNavigate } from "react-router-dom";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import { personalItemsPrintCols } from "@/pages/tVPersonal-items/PersonalItemsPrintCols.jsx";
import { DataNotFound } from "@/components/DataNotFound.jsx";
// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import permissions from "@/constant/permissions";
import VehicleItemStockService from "@/services/VehicleItemStockService.js";
import PersonalItemsTable from "@/pages/tVPersonal-items/PersonalItemsTable.jsx";
import View from "@/pages/tVPersonal-items/View.jsx";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";

const tvMaintenanceJobService = new TVMaintenanceJobService();
const vehicleItemStockService = new VehicleItemStockService();

export default function TVPersonalItems() {
  const { t } = useTranslation("translation", {
    keyPrefix: "personalItemsPage",
  });
  const statusOptions = [
    { label: t("active"), value: "active", status: "active" },
    { label: t("inactive"), value: "inactive", status: "inactive" },
  ];
  const printLabelKeys = {
    id: "id",
    "company.nameEn": "company",
    "vehicle.tVehicleNo": "vehicle_no",
    "category.name": "category",
    "subCategory.subCategoryName": "sub_category",
    "childCategory.childCategoryName": "child_category",
    "product.productName": "product_name",
    "product.productId": "product_code",
    usageType: "usage_type",
    qty: "quantity",
    status: "status",
    createdAt: "created_at",
    updatedAt: "updated_at",
  };
  const translatedPrintColumns = personalItemsPrintCols.map((column) => ({
    ...column,
    label: t(printLabelKeys[column.key], { defaultValue: column.label }),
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
    vehicleId: "",
    subCategoryId: "",
    childCategoryId: "",
    productId: "",
    usageType: "",
    status: "",
    startDate: "",
    endDate: "",
  });

  const [show, setShow] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalContent, setModalContent] = useState(null);
  const [selected, setSelected] = useState({ data: null, action: null });
  const [statusData, setStatusData] = useState([]);

  // =========================================================================
  // Fetch Maintenance
  // =========================================================================
  const fetchMaintenance = async (
    filters = searchFormData,
    page = 1,
    limit = 25,
  ) => {
    try {
      const res = await vehicleItemStockService.getPersonalItems(
        filters.vehicleId,
        filters.subCategoryId,
        filters.childCategoryId,
        filters.productId,
        filters.usageType,
        filters.status,
        filters.startDate,
        filters.endDate,
        page,
        limit,
      );

      const { rows = [], meta = {} } = res?.data || {};

      setMaintenance(rows);
      setStatusData(meta.totalStatus);

      setPagination({
        first: (meta.current_page - 1) * meta.per_page,
        rows: meta.per_page,
        page: meta.current_page - 1,
        totalRecords: meta.total,
      });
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
          service: tvMaintenanceJobService,
          id: id?.id,
        });
        fetchMaintenance(pagination.page + 1, pagination.rows);
        break;

      case "view":
        setModalTitle(t("view_title"));
        setModalContent(<View data={id} />);
        setShow(true);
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
  // Handle Auto Sidebar Collapsed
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
          customTable="personal items"
          poweredBy="personalItems"
          documentTitle={t("document_title")}
        />
      ) : (
        <>
          {maintenance?.length > 0 ? (
            <PersonalItemsTable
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
