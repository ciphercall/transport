import { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
// import TVMaintenanceRequestService from "@/services/TVMaintenanceRequestService.js";
import IssueTypeService from "@/services/IssueTypeService.js";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import View from "@/pages/tMaintenanceIssueTypes/View.jsx";
import StatusUpdateFrom from "@/components/common/StatusUpdateFrom.jsx";
import SearchFrom from "@/pages/tMaintenanceIssueTypes/from/SearchFrom.jsx";
import Create from "@/pages/tMaintenanceIssueTypes/Create.jsx";
import IssueTypesTable from "@/pages/tMaintenanceIssueTypes/IssueTypesTable.jsx";
import { actions } from "./action";
import PrintTable from "@/pages/tMaintenanceIssueTypes/print/PrintTable.jsx";
import { IssueTypePrintCols } from "@/pages/tMaintenanceIssueTypes/print/IssueTypePrintCols.js";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import { DataNotFound } from "@/components/DataNotFound.jsx";
import { useDispatch } from "react-redux";
import { handleSidebarCollapsed } from "@/store/layout";
import permissions from "@/constant/permissions";
import { useTranslation } from "react-i18next";

// const maintenanceRequestService = new TVMaintenanceRequestService();
const issueTypeService = new IssueTypeService();

export default function Index() {
  const { t } = useTranslation();
  const statusOptions = [
    { label: t("issueTypePage.valid"), value: "valid" },
    { label: t("issueTypePage.expired"), value: "expired" },
    { label: t("issueTypePage.pending"), value: "pending" },
    { label: t("issueTypePage.unknown"), value: "unknown" },
  ];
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
    code: "",
    name: "",
    category: "",
    company_id: "",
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
    setReloading(true);
    try {
      const res = await issueTypeService.getAll(
        filters.code,
        filters.name,
        filters.category,
        filters.company_id,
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
      setReloading(false);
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
        setModalTitle(t("issueTypePage.update_status"));
        setSelected({ data: id, action });
        break;

      case "delete":
        await handleSweetAction({
          value: "delete",
          service: issueTypeService,
          id: id?.id,
        });
        fetchRequestData(pagination.page + 1, pagination.rows);
        break;

      case "edit":
        setModalTitle(t("issueTypePage.edit"));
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
        setModalTitle(t("issueTypePage.view"));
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
    setModalTitle(t("issueTypePage.create"));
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
        <h2 className="mb-4 text-2xl font-semibold">{t("issueTypePage.title")}</h2>
        {reloading && <SpinnerSquare />}
        <ReloadButton reloading={reloading} onClick={handleReload} />
      </div>

      {/* ---------- Tables ---------- */}
      {print ? (
        <PrintTable
          total={false}
          data={requestData}
          columns={IssueTypePrintCols}
        />
      ) : (
        <>
          {requestData?.length > 0 ? (
            <IssueTypesTable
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
        service={issueTypeService}
        statusOptions={statusOptions}
        onStatusUpdated={updateStatusLocally}
      />
    </div>
  );
}
