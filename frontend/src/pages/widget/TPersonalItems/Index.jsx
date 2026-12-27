import { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import TVMaintenanceRequestService from "@/services/TVMaintenanceRequestService.js";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import View from "@/pages/tMaintenanceRequest/View.jsx";
import StatusUpdateFrom from "@/components/common/StatusUpdateFrom.jsx";
import SearchFrom from "@/pages/tMaintenanceRequest/from/SearchFrom.jsx";
import Create from "@/pages/tMaintenanceRequest/Create.jsx";
import WorkshopTable from "@/pages/tWorkshop/WorkshopTable.jsx";
import { actions } from "./action";
import PrintTable from "@/pages/tMaintenanceRequest/print/PrintTable.jsx";
import { MaintenanceRequestPrintCols } from "@/pages/tMaintenanceRequest/print/MaintenanceRequestPrintCols.js";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import { DataNotFound } from "@/components/DataNotFound.jsx";
import { useDispatch } from "react-redux";
import { handleSidebarCollapsed } from "@/store/layout";
import permissions from "@/constant/permissions";

const maintenanceRequestService = new TVMaintenanceRequestService();

const statusOptions = [
  { label: "Valid", value: "valid" },
  { label: "Expired", value: "expired" },
  { label: "Pending", value: "pending" },
  { label: "Unknown", value: "unknown" },
];

export default function index() {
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
    vehicle_id: "",
    issue_type: "",
    status: "",
  });

  const [show, setShow] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalContent, setModalContent] = useState(null);
  const [selected, setSelected] = useState({ data: null, action: null });
  const [reloading, setReloading] = useState(false);

  // 🔹 Fetch paginated & filtered documents
  const fetchRequestData = async (
    page = 1,
    limit = 25,
    filters = searchFromData,
  ) => {
    try {
      const res = await maintenanceRequestService.getAll(
        filters.vehicle_id,
        filters.issue_type,
        filters.status,
        page,
        limit,
      );

      const { data, total, current_page } = res;

      setRequestData(data);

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

  console.log("pagination", pagination);

  useEffect(() => {
    fetchRequestData();
  }, []);

  // 🔍 Handle Search Button Click
  const handleSearch = () => {
    fetchRequestData(1, pagination.rows, searchFromData);
  };

  // 🧾 Handle Clear Search (optional)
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

  // ----------------------------- Reload for data ------------------------
  const handleReload = async () => {
    setReloading(true);
    await fetchRequestData();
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
          service: maintenanceRequestService,
          id: id?.id,
        });
        fetchRequestData(pagination.page + 1, pagination.rows);
        break;

      case "edit":
        setModalTitle("Edit Request");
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
        setModalTitle("Maintenance Request View");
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

  const handleClick = () => {
    setModalTitle("Create Maintenance Request");
    setModalContent(
      <Create handleReload={handleReload} setShow={setShow} poweredBy="add" />,
    );
    setShow(true);
  };

  const handlePrint = () => setPrint(!print);

  // ---------------------------------------- dynamic status update ------------------------------------------------
  const updateStatusLocally = (id, newStatus) => {
    setRequestData((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v)),
    );
  };

  console.log("requestData", requestData);

  // -------------------------------------- Auto Sidebar Collapse ----------------------------------
  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    return () => dispatch(handleSidebarCollapsed(false));
  }, [dispatch]);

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
      <div className="flex justify-between">
        <h2 className="mb-4 text-2xl font-semibold">Request issue</h2>
        {reloading && <SpinnerSquare />}
        <ReloadButton reloading={reloading} onClick={handleReload} />
      </div>

      {/* ---------- Tables ---------- */}
      {print ? (
        <PrintTable data={requestData} columns={MaintenanceRequestPrintCols} />
      ) : (
        <>
          {requestData?.length > 0 ? (
            <WorkshopTable
              data={requestData}
              handleAction={handleModalAction}
              setShow={setShow}
              poweredBy="maintenance"
              actions={actions}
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
        service={maintenanceRequestService}
        statusOptions={statusOptions}
        onStatusUpdated={updateStatusLocally}
      />
    </div>
  );
}
