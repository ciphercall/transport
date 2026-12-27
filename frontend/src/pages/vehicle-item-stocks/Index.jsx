import { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import View from "@/pages/vehicle-item-stocks/View.jsx";
import StatusUpdateFrom from "@/components/common/StatusUpdateFrom.jsx";
import SearchFrom from "@/pages/vehicle-item-stocks/from/SearchFrom.jsx";
import Create from "@/pages/vehicle-item-stocks/Create.jsx";
import { actions } from "./action";
import PrintTable from "@/pages/vehicle-item-stocks/print/PrintTable.jsx";
import { ItemStockPrintCols } from "./print/ItemStockPrintCols.js";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import { DataNotFound } from "@/components/DataNotFound.jsx";
import { useDispatch } from "react-redux";
import { handleSidebarCollapsed } from "@/store/layout";
import permissions from "@/constant/permissions";
import VehicleItemStockService from "@/services/VehicleItemStockService.js";
import ItemStockTable from "@/pages/vehicle-item-stocks/ItemStockTable.jsx";
import { gradients } from "@/pages/vehicle-product/GradientsColor.js";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";

const vehicleItemStockService = new VehicleItemStockService();

export default function Index() {
  const { t } = useTranslation("translation", { keyPrefix: "itemStocksPage" });
  const statusOptions = [
    { label: t("active"), value: "active", status: "active" },
    { label: t("inactive"), value: "inActive", status: "inActive" },
  ];
  const printKeys = {
    status: "status",
    id: "id",
    usageType: "usage_type",
    qty: "quantity",
    "company.nameEn": "company",
    "vehicle.tVehicleNo": "vehicle",
    "product.productName": "product",
    "category.name": "category",
    "subCategory.subCategoryName": "sub_category",
    "childCategory.childCategoryName": "child_category",
    cr_by: "created_by",
    app_by: "approved_by",
    created_at: "created_at",
  };
  const translatedPrintColumns = ItemStockPrintCols.map((column) => ({
    ...column,
    label: t(printKeys[column.key], { defaultValue: column.label }),
  }));
  const dispatch = useDispatch();
  const [requestData, setRequestData] = useState([]);
  const [print, setPrint] = useState(false);
  const [pagination, setPagination] = useState({
    first: 0,
    rows: 25,
    page: 0,
    totalRecords: 0,
  });

  const [searchFromData, setSearchFromData] = useState({
    vehicleId: "",
    categoryId: "",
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
  const [reloading, setReloading] = useState(false);
  const [statusData, setStatusData] = useState([]);

  // =========================================================================
  // Fetch Request Data
  // =========================================================================
  const fetchRequestData = async (
    page = 1,
    limit = 25,
    filters = searchFromData,
  ) => {
    try {
      setReloading(true);
      const res = await vehicleItemStockService.getAll(
        filters.vehicleId,
        filters.categoryId,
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

      const { data, total, current_page } = res;

      setRequestData(data?.rows);
      setStatusData(data?.meta.totalStatus);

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
    fetchRequestData();
  }, []);

  // =========================================================================
  // Handle Search button click
  // =========================================================================
  const handleSearch = () => {
    fetchRequestData(1, pagination.rows, searchFromData);
  };

  // =========================================================================
  // Handle Clear button click
  // =========================================================================
  const handleClear = () => {
    const cleared = {
      trip_id: "",
      driver_id: "",
      income_date: "",
      status: "",
    };
    setSearchFromData(cleared);
    fetchRequestData(1, pagination.rows, cleared);
  };

  // =========================================================================
  // Handle Reload
  // =========================================================================
  const handleReload = async () => {
    setReloading(true);
    await fetchRequestData();
    setReloading(false);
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
          service: vehicleItemStockService,
          id: id?.id,
        });
        fetchRequestData(pagination.page + 1, pagination.rows);
        break;

      case "edit":
        setModalTitle(t("edit_stock"));
        setModalContent(
          <Create
            setShow={setShow}
            handleReload={handleReload}
            poweredBy="edit"
            data={id}
          />,
        );
        setShow(true);
        fetchRequestData(pagination.page + 1, pagination.rows);
        break;

      case "view":
        setModalTitle(t("view_stock"));
        setModalContent(<View data={id} />);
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

  // =========================================================================
  // Handle Create button click
  // =========================================================================
  const handleClick = () => {
    setModalTitle(t("create_stock"));
    setModalContent(
      <Create handleReload={handleReload} setShow={setShow} poweredBy="add" />,
    );
    setShow(true);
  };

  // =========================================================================
  // Handle Print
  // =========================================================================
  const handlePrint = () => setPrint(!print);

  // =========================================================================
  // Update Status Locally
  // =========================================================================
  const updateStatusLocally = (id, newStatus) => {
    setRequestData((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v)),
    );
  };

  // =========================================================================
  // Handle Sidebar Collapse
  // =========================================================================
  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    return () => dispatch(handleSidebarCollapsed(false));
  }, [dispatch]);

  // =========================================================================
  // Get Random Gradient
  // =========================================================================
  const getRandomGradient = () =>
    gradients[Math.floor(Math.random() * gradients.length)];

  return (
    <div>
      {/* 🔍 Search Component */}
      <SearchFrom
        print={print}
        handlePrint={handlePrint}
        handleClick={handleClick}
        handleSearch={handleSearch}
        handleClear={handleClear}
        fromData={searchFromData}
        setFromData={setSearchFromData}
        statusOptions={statusOptions}
        addPermission={permissions.maintenanceRequest.create}
        printPermission={permissions.maintenanceRequest.print}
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

      {/* ---------- Tables ---------- */}
      {print ? (
        <PrintTable data={requestData} columns={translatedPrintColumns} />
      ) : (
        <>
          {requestData?.length > 0 ? (
            <ItemStockTable
              data={requestData}
              handleAction={handleModalAction}
              setShow={setShow}
              poweredBy="maintenance"
              actions={actions}
              gradientsColor={getRandomGradient()}
            />
          ) : (
            <DataNotFound />
          )}
        </>
      )}

      {/* ✅ Pagination */}
      <TailwindPagination
        pagination={pagination}
        loadDeliveries={(page, rows) =>
          fetchRequestData(page, rows, searchFromData)
        }
      />

      {/* 🧩 Modal */}
      <Modal
        activeModal={show}
        onClose={() => setShow(false)}
        title={modalTitle}
        centered
        className="max-w-2xl rounded-xl md:max-w-3xl xl:max-w-5xl"
        labelClass="hidden"
      >
        {modalContent}
      </Modal>

      {/*🔧 Status Update */}
      <StatusUpdateFrom
        selected={selected}
        setSelected={setSelected}
        service={vehicleItemStockService}
        statusOptions={statusOptions}
        onStatusUpdated={updateStatusLocally}
      />
    </div>
  );
}
