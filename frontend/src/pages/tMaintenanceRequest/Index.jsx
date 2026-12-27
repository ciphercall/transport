import { useState, useEffect } from "react";
import TVMaintenanceRequestService from "@/services/TVMaintenanceRequestService.js";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import StatusUpdateFrom from "@/components/common/StatusUpdateFrom.jsx";
import SearchFrom from "@/pages/tMaintenanceRequest/from/SearchFrom.jsx";
import RequestTable from "@/pages/tMaintenanceRequest/RequestTable.jsx";
import { actions } from "./action";
import PrintTable from "@/pages/tMaintenanceRequest/print/PrintTable.jsx";
import { MaintenanceRequestPrintCols } from "@/pages/tMaintenanceRequest/print/MaintenanceRequestPrintCols.js";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import { DataNotFound } from "@/components/DataNotFound.jsx";
import { useDispatch } from "react-redux";
import { handleSidebarCollapsed } from "@/store/layout";
import permissions from "@/constant/permissions";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const maintenanceRequestService = new TVMaintenanceRequestService();

export default function Index() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const statusOptions = [
    { label: t("maintenanceRequest.valid"), value: "valid", status: "valid" },
    {
      label: t("maintenanceRequest.expired"),
      value: "expired",
      status: "expired",
    },
    {
      label: t("maintenanceRequest.pending"),
      value: "pending",
      status: "pending",
    },
    {
      label: t("maintenanceRequest.unknown"),
      value: "unknown",
      status: "unknown",
    },
  ];
  const [requestData, setRequestData] = useState([]);
  const [print, setPrint] = useState(false);
  const [pagination, setPagination] = useState({
    first: 0,
    rows: 25,
    page: 0,
    totalRecords: 0,
  });
  const [res, setRes] = useState({});

  // ============================================================
  // Search From Data
  // ============================================================
  const [searchFromData, setSearchFromData] = useState({
    vehicle_id: "",
    issue_type: "",
    status: "",
    workshop_id: "",
    driver_id: "",
    request_id: "",
    part_id: "",
    start_date: "",
    end_date: "",
  });

  const [selected, setSelected] = useState({ data: null, action: null });
  const [reloading, setReloading] = useState(false);
  const [statusData, setStatusData] = useState([]);

  // ============================================================
  // Fetch Request Data
  // ============================================================
  const fetchRequestData = async (
    page = 1,
    limit = 25,
    filters = searchFromData,
  ) => {
    try {
      setReloading(true);
      const res = await maintenanceRequestService.getAll(
        filters.vehicle_id,
        filters.issue_type,
        filters.status,
        filters.workshop_id,
        filters.driver_id,
        filters.request_id,
        filters.part_id,
        filters.start_date,
        filters.end_date,
        page,
        limit,
      );

      setRes(res);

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

  // ============================================================
  // Handle Search Button Click
  // ============================================================
  const handleSearch = () => {
    fetchRequestData(1, pagination.rows, searchFromData);
  };

  // ============================================================
  // Handle Clear Search
  // ============================================================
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

  // ============================================================
  // Handle Reload
  // ============================================================
  const handleReload = async () => {
    setReloading(true);
    await fetchRequestData();
    setReloading(false);
  };

  // ============================================================
  // Handle Modal Action
  // ============================================================
  const handleModalAction = async (action, id) => {
    console.log(action, id);

    switch (action) {
      case "status":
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
        navigate(`/update-request/${id?.id}`);
        break;

      case "view":
        navigate(`/request-info/${id?.id}`);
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

  // ============================================================
  // Handle Click
  // ============================================================
  // const handleClick = () => {
  //   setModalTitle("Create Maintenance Request");
  //   setModalContent(
  //     <Create handleReload={handleReload} setShow={setShow} poweredBy="add" />,
  //   );
  //   setShow(true);
  // };

  // ============================================================
  // Handle Print
  // ============================================================
  const handlePrint = () => setPrint(!print);

  // ============================================================
  // Update Status Locally
  // ============================================================
  const updateStatusLocally = (id, newStatus) => {
    setRequestData((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v)),
    );
  };

  // ============================================================
  // Auto Sidebar Collapse
  // ============================================================
  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    return () => dispatch(handleSidebarCollapsed(false));
  }, [dispatch]);

  return (
    <div>
      {/* --------------------------- 🔍 Search Component --------------------- */}
      <SearchFrom
        print={print}
        handlePrint={handlePrint}
        // handleClick={handleClick}
        handleSearch={handleSearch}
        handleClear={handleClear}
        fromData={searchFromData}
        setFromData={setSearchFromData}
        statusOptions={statusOptions}
        addPermission={permissions.maintenanceRequest.create}
        printPermission={permissions.maintenanceRequest.print}
      />

      {/* ---------------------------- Reload for data --------------------- */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold sm:text-2xl">
            {t("maintenanceRequest.title")}
          </h2>
          {reloading && <SpinnerSquare />}
        </div>

        <div className="flex w-full flex-col gap-2 lg:w-auto lg:flex-row lg:items-center">
          <p className="text-sm sm:text-base">
            {t("maintenanceRequest.total_estimated_cost")}: ৳
            {res?.totalEstimatedCost} |
          </p>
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

      {/* ------------------------------ Tables --------------------------- */}
      {print ? (
        <PrintTable data={requestData} columns={MaintenanceRequestPrintCols} />
      ) : (
        <>
          {requestData?.length > 0 ? (
            <RequestTable
              data={requestData}
              handleAction={handleModalAction}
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

      {/*------------------------- 🔧 Status Update --------------------- */}
      <StatusUpdateFrom
        selected={selected}
        setSelected={setSelected}
        service={maintenanceRequestService}
        statusOptions={statusOptions}
        onStatusUpdated={updateStatusLocally}
        handleReload={handleReload}
      />
    </div>
  );
}
