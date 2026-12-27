import { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import View from "@/pages/tWorkshop/View.jsx";
import StatusUpdateFrom from "@/components/common/StatusUpdateFrom.jsx";
import SearchFrom from "@/pages/tWorkshop/from/SearchFrom.jsx";
import Create from "@/pages/tWorkshop/Create.jsx";
import WorkshopTable from "@/pages/tWorkshop/WorkshopTable.jsx";
import { actions } from "./action";
import PrintTable from "@/pages/tWorkshop/print/PrintTable.jsx";
import { WorkshopPrintCols } from "@/pages/tWorkshop/print/WorkshopPrintCols.js";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import { DataNotFound } from "@/components/DataNotFound.jsx";
import { useDispatch } from "react-redux";
import { handleSidebarCollapsed } from "@/store/layout";
import permissions from "@/constant/permissions";
import TWorkshopService from "@/services/TWorkshopService.js";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";

const tWorkshopService = new TWorkshopService();

export default function Index() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const statusOptions = [
    { label: t("workshopPage.active"), value: "active", status: "active" },
    { label: t("workshopPage.inactive"), value: "In Active", status: "inActive" },
  ];
  const [requestData, setRequestData] = useState([]);
  const [print, setPrint] = useState(false);
  const [pagination, setPagination] = useState({
    first: 0,
    rows: 50,
    page: 0,
    totalRecords: 0,
  });

  const [searchFromData, setSearchFromData] = useState({
    company_id: "",
    workshop_type: "",
    status: "",
  });

  const [show, setShow] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalContent, setModalContent] = useState(null);
  const [selected, setSelected] = useState({ data: null, action: null });
  const [reloading, setReloading] = useState(false);
  const [statusData, setStatusData] = useState([]);

  // =========================================================================
  // Fetch paginated & filtered documents
  // =========================================================================
  const fetchRequestData = async (
    page = 1,
    limit = 50,
    filters = searchFromData,
  ) => {
    try {
      setReloading(true);
      const res = await tWorkshopService.getAll(
        filters.company_id,
        filters.workshop_type,
        filters.status,
        page,
        limit,
      );

      console.log("res", res);

      const { data, total, current_page, totalStatus } = res;

      setRequestData(data);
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
    fetchRequestData();
  }, []);

  // =========================================================================
  // Handle Search Button Click
  // =========================================================================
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

  // =========================================================================
  // Handle Reload
  // =========================================================================
  const handleReload = async () => {
    setReloading(true);
    await fetchRequestData();
    setReloading(false);
  };

  // =========================================================================
  // Handle Modal Actions
  // =========================================================================
  const handleModalAction = async (action, id) => {
    switch (action) {
      case "status":
        setModalTitle(t("workshopPage.update_status"));
        setSelected({ data: id, action });
        break;

      case "delete":
        await handleSweetAction({
          value: "delete",
          service: tWorkshopService,
          id: id?.id,
        });
        fetchRequestData(pagination.page + 1, pagination.rows);
        break;

      case "edit":
        setModalTitle(t("workshopPage.edit"));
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
        setModalTitle(t("workshopPage.view"));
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
  // Handle Click
  // =========================================================================
  const handleClick = () => {
    setModalTitle(t("workshopPage.create"));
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
  // Auto Sidebar Collapsed
  // =========================================================================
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
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold sm:text-2xl">{t("workshopPage.title")}</h2>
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
        <PrintTable data={requestData} columns={WorkshopPrintCols} />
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
        service={tWorkshopService}
        statusOptions={statusOptions}
        onStatusUpdated={updateStatusLocally}
      />
    </div>
  );
}
