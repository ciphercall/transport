import { useState, useEffect } from "react";
import DocView from "@/pages/tp-vehicle/view/DocView.jsx";
import Modal from "@/components/ui/Modal";
import DocumentForm from "@/pages/tp-vehicle/from/DocumentForm.jsx";
import TVDocService from "@/services/TVDocService";
import StatusUpdateFrom from "@/components/common/StatusUpdateFrom.jsx";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import DocSingleView from "@/pages/tp-vehicle/view/DocSingleView.jsx";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import DocSearch from "@/pages/tp-vehicle/from/DocSearch.jsx";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import { DocPrintCols } from "@/pages/tp-vehicle/prints/DocPrintCols.js";
import TpVehiclesService from "@/services/TpVehiclesService";
import { useDispatch } from "react-redux";
import { handleSidebarCollapsed } from "@/store/layout";
import permissions from "@/constant/permissions";
import { useTranslation } from "react-i18next";

const tvDocService = new TVDocService();

const actions = [
  {
    name: "status",
    icon: "heroicons-outline:cog",
    value: "status",
    permission: permissions.vehiclesDocuments.status,
  },
  {
    name: "edit",
    icon: "heroicons:pencil-square",
    value: "edit",
    permission: permissions.vehiclesDocuments.update,
  },
  {
    name: "view",
    icon: "heroicons-outline:eye",
    value: "view",
    permission: permissions.vehiclesDocuments.read,
  },
  {
    name: "delete",
    icon: "heroicons-outline:trash",
    value: "delete",
    permission: permissions.vehiclesDocuments.delete,
  },
];

export default function VehiclesDocuments() {
  const { t } = useTranslation("translation", {
    keyPrefix: "vehicleDocumentsPage",
  });
  const statusOptions = ["valid", "expired", "pending", "unknown"].map(
    (status) => ({ label: t(status), value: status, status }),
  );
  const printKeys = {
    id: "id",
    vehicleId: "vehicle_id",
    vehicleNo: "vehicle_no",
    type: "type",
    docNo: "document_no",
    issueDate: "issue_date",
    expiryDate: "expiry_date",
    reminderDaysBefore: "days_before",
    reference: "reference",
    notes: "notes",
    status: "status",
  };
  const translatedPrintColumns = DocPrintCols.map((column) => ({
    ...column,
    label: t(printKeys[column.key], { defaultValue: column.label }),
  }));
  // Auto Sidebar Collapsed
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();
  const [documents, setDocuments] = useState([]);
  const [pagination, setPagination] = useState({
    first: 0,
    rows: 25,
    page: 0,
    totalRecords: 0,
  });

  const [searchFromData, setSearchFromData] = useState({
    vehicleId: "",
    type: "",
    status: "",
    start_date: "",
    end_date: "",
  });

  const [show, setShow] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalContent, setModalContent] = useState(null);
  const [selected, setSelected] = useState({ data: null, action: null });
  const [print, setPrint] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [statusData, setStatusData] = useState([]);

  // =========================================================================
  // Load Filter Dropdown Data
  // =========================================================================
  const [vehicleList, setVehicleList] = useState([]);
  const tpVehiclesService = new TpVehiclesService();

  // =========================================================================
  // Load Dropdowns
  // =========================================================================
  useEffect(() => {
    const loadDropdowns = async () => {
      try {
        const [vehicles] = await Promise.all([tpVehiclesService.getAll()]);

        setVehicleList(
          (vehicles?.data || []).map((v) => ({
            label: v.tVehicleNo,
            value: v.id,
          })),
        );
      } catch (err) {
        console.error("Failed to load dropdowns:", err);
      }
    };

    loadDropdowns();
  }, []);

  // =========================================================================
  // Fetch Documents
  // =========================================================================
  const fetchDocuments = async (
    page = 1,
    limit = 25,
    filters = searchFromData,
  ) => {
    try {
      setReloading(true);
      const res = await tvDocService.getAll(
        filters.vehicleId,
        filters.type,
        filters.status,
        filters.start_date,
        filters.end_date,
        page,
        limit,
      );

      const { data, total, current_page, totalStatus } = res;

      setDocuments(data);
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
    fetchDocuments();
  }, []);

  // =========================================================================
  // Handle Search
  // =========================================================================
  const handleSearch = () => {
    fetchDocuments(1, pagination.rows, searchFromData);
  };

  // =========================================================================
  // Handle Clear Search
  // =========================================================================
  const handleClear = () => {
    setSearchFromData({ vehicleId: "", type: "", status: "" });
    fetchDocuments(1, pagination.rows, { vehicleId: "", type: "", status: "" });
  };

  // =========================================================================
  // Handle Reload
  // =========================================================================
  const handleReload = async () => {
    setReloading(true);
    await fetchDocuments();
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
          service: tvDocService,
          id: id?.id,
          onSuccess: ({ id }) => {
            setDocuments((prev) => prev.filter((v) => v.id !== id));
          },
        });
        fetchDocuments(pagination.page + 1, pagination.rows);
        break;

      case "edit":
        setModalTitle(t("edit_document"));
        setModalContent(
          <DocumentForm
            handleReload={handleReload}
            setShow={setShow}
            poweredBy="edit"
            data={id}
          />,
        );
        setShow(true);
        break;

      case "view":
        setModalTitle(t("view_document"));
        setModalContent(<DocSingleView data={id} />);
        setShow(true);
        break;

      // case "add":
      //   setModalTitle("Add Document");
      //   setModalContent(
      //     <DocumentForm
      //       handleReload={handleReload}
      //       setShow={setShow}
      //       poweredBy="add"
      //       data={id}
      //     />,
      //   );
      //   setShow(true);
      //   break;

      default:
        console.warn("Unknown action:", action);
    }
  };

  // =========================================================================
  // Handle Print
  // =========================================================================
  const handlePrint = () => setPrint(!print);

  // =========================================================================
  // Update Status Locally
  // =========================================================================
  const updateVehicleStatusLocally = (id, newStatus) => {
    setDocuments((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v)),
    );
  };

  // =========================================================================
  // Handle Add Document
  // =========================================================================
  const handleClick = () => {
    setModalTitle(t("add_document"));
    setModalContent(
      <DocumentForm
        handleReload={handleReload}
        setShow={setShow}
        poweredBy="add"
      />,
    );
    setShow(true);
  };

  // =========================================================================
  // Auto Sidebar Collapsed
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

  return (
    <div>
      {/* 🔍 Search Component */}
      <DocSearch
        statusOptions={statusOptions}
        fromData={searchFromData}
        setFromData={setSearchFromData}
        handleSearch={handleSearch}
        handleClear={handleClear}
        handlePrint={handlePrint}
        handleClick={handleClick}
        vehicleList={vehicleList}
        print={print}
        addBtn={true}
        printBtn={true}
        addPermission={permissions.vehiclesDocuments.create}
        printPermission={permissions.vehiclesDocuments.print}
      />

      {/* ✅ Document Table & print */}
      {print ? (
        <PrintTable
          data={documents}
          columns={translatedPrintColumns}
          documentTitle={t("title")}
        />
      ) : (
        <DocView
          actions={actions}
          setShow={setShow}
          poweredBy
          documents={documents}
          handleAction={handleModalAction}
          reloading={reloading}
          handleReload={handleReload}
          statusOptions={statusOptions}
          statusData={statusData}
        />
      )}

      {/* ✅ Pagination */}
      <TailwindPagination
        pagination={pagination}
        loadDeliveries={(page, rows) =>
          fetchDocuments(page, rows, searchFromData)
        }
      />

      {/* 🧩 Modal */}
      <Modal
        activeModal={show}
        onClose={() => setShow(false)}
        title={modalTitle}
        centered
        className="max-w-xl rounded-xl md:max-w-2xl xl:max-w-5xl"
        labelClass="hidden"
      >
        {modalContent}
      </Modal>

      {/* 🔧 Status Update */}
      <StatusUpdateFrom
        selected={selected}
        setSelected={setSelected}
        service={tvDocService}
        statusOptions={statusOptions}
        onStatusUpdated={updateVehicleStatusLocally}
      />
    </div>
  );
}
