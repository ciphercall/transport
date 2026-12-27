import React, { useCallback, useEffect, useRef, useState } from "react";
import FilterSection from "./components/FilterSection";
import TripSuspenseSettlementService from "@/services/TripSuspenseSettlementService"; // for dropdowns

// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import {
  SuspenseSettlementCols,
  filtersTitles,
} from "@/pages/suspense-expense-settlement/SupspenseExpenseCols.jsx";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import { DataNotFound } from "@/components/DataNotFound.jsx";
import permissions from "@/constant/permissions";
import SuspenseExpTable from "@/pages/suspense-expense-settlement/SuspenseExpTable.jsx";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import { useNavigate } from "react-router-dom";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import Modal from "@/components/ui/Modal.jsx";
import StatusUpdateForm from "@/pages/tp-vehicle/from/StatusUpdateFrom.jsx";
import MaintenanceForm from "@/pages/maintenance/from/MaintenanceFrom.jsx";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";

const tripSettlementService = new TripSuspenseSettlementService();

export default function TripSettlementIndex() {
  const { t } = useTranslation();
  const statusOptions = [
    {
      label: t("tripSettlements.pending"),
      value: "pending",
      status: "pending",
    },
    {
      label: t("tripSettlements.approved"),
      value: "approved",
      status: "approved",
    },
    {
      label: t("tripSettlements.settled"),
      value: "settled",
      status: "settled",
    },
    {
      label: t("tripSettlements.declined"),
      value: "declined",
      status: "declined",
    },
  ];
  // Auto Sidebar Collapsed
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  const navigate = useNavigate();
  const [settlementData, setSettlementData] = useState([]);
  const [print, setPrint] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [pagination, setPagination] = useState({
    first: 0,
    rows: 25,
    page: 0,
    totalRecords: 0,
  });

  const [searchFormData, setSearchFormData] = useState({
    trip_id: "",
    driver_id: "",
    vehicle_id: "",
    status: "",
    start_date: "",
    end_date: "",
  });
  const searchFormDataRef = useRef(searchFormData);
  const [statusData, setStatusData] = useState([]);
  const [res, setRes] = useState({});

  const [show, setShow] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalContent, setModalContent] = useState(null);
  const [selected, setSelected] = useState({ data: null, action: null });

  // ============================================================
  // Fetch Settled
  // ============================================================
  useEffect(() => {
    searchFormDataRef.current = searchFormData;
  }, [searchFormData]);

  const fetchSettlement = useCallback(
    async (page = 1, limit = 50, filters = searchFormDataRef.current) => {
      try {
        setReloading(true);
        const res = await tripSettlementService.getAll(
          filters.trip_id,
          filters.driver_id,
          filters.vehicle_id,
          filters.status,
          filters.start_date,
          filters.end_date,
          page,
          limit,
        );

        setRes(res);

        const { data, total, current_page, per_page, totalStatus } = res;

        setSettlementData(data);
        setStatusData(totalStatus);

        setPagination({
          first: (current_page[0] - 1) * limit,
          rows: per_page?.[0] || limit,
          page: current_page[0] - 1,
          totalRecords: total[0],
        });
        setReloading(false);
      } catch (err) {
        console.error(err);
      }
    },
    [],
  );

  useEffect(() => {
    fetchSettlement();
  }, [fetchSettlement]);

  // ============================================================
  // Search Handler
  // ============================================================
  const handleSearch = () => {
    fetchSettlement(1, pagination.rows, searchFormData);
  };

  // ============================================================
  // Clear Search
  // ============================================================
  const handleClear = () => {
    const cleared = {
      trip_id: "",
      driver_id: "",
      vehicle_id: "",
      status: "",
      start_date: "",
      end_date: "",
    };
    setSearchFormData(cleared);
    fetchSettlement(1, pagination.rows, cleared);
  };

  // ============================================================
  // Modal Action
  // ============================================================
  const handleModalAction = async (action, id) => {
    console.log(action, id);

    switch (action) {
      case "status":
        setModalTitle(t("tripSettlements.update_status"));
        setSelected({ data: id, action });
        break;

      case "delete":
        await handleSweetAction({
          value: "delete",
          service: tripSettlementService,
          id: id?.id,
        });
        fetchSettlement(pagination.page + 1, pagination.rows);
        break;

      case "view":
        navigate(`/expense-settles-index/${id?.id}`);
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
  // Status Update Locally
  // ============================================================
  const updateVehicleStatusLocally = (id, newStatus) => {
    setSettlementData((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v)),
    );
  };

  // ============================================================
  // Handle Reload
  // ============================================================
  const handleReload = async () => {
    setReloading(true);
    await fetchSettlement();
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
      <FilterSection
        filters={searchFormData}
        setFilters={setSearchFormData}
        onSearch={handleSearch}
        print={print}
        handlePrint={handlePrint}
        onReset={handleClear}
        addPermission={permissions.exSettle.create}
        printPermission={permissions.exSettle.print}
      />

      {/* Reload for data */}
      <div className="flex flex-wrap justify-between">
        <h2 className="text-2xl font-semibold">{t("tripSettlements.title")}</h2>
        {reloading && <SpinnerSquare />}

        <div className="flex items-center gap-2">
          <div className="pr-2">
            <StatusCountCards options={statusOptions} data={statusData} />{" "}
          </div>
          <ReloadButton reloading={reloading} onClick={handleReload} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-2 text-sm">
        <p>
          {t("tripSettlements.total_advance")}: ৳{res?.totalAdvanceAmount}{" "}
          |{" "}
        </p>
        <p>
          {t("tripSettlements.total_expense")}: ৳{res?.totalExpenseAmount}{" "}
          |{" "}
        </p>
        <p>
          {t("tripSettlements.total_fuel")}: ৳{res?.totalFuelAmount} |{" "}
        </p>
        <p>
          {t("tripSettlements.total_used")}: ৳{res?.totalUsedAmount}
        </p>
      </div>

      {print ? (
        <PrintTable
          data={settlementData}
          columns={SuspenseSettlementCols.map((column) => {
            const translationKeys = {
              id: "id",
              settlement_date: "date",
              tripDisplay: "trip",
              loadUnload: "load_unload",
              carried: "driver_carried",
              "employee.employeeName": "driver",
              "vehicle.tVehicleNo": "vehicle",
              advance_amount: "advance",
              expense_total: "expense",
              fuel_total: "fuel",
              return_amount: "return",
              payable_amount: "payable",
              status: "status",
              details: "expense_details",
            };
            return {
              ...column,
              label: t(
                `tripSettlements.${translationKeys[column.key] || column.key}`,
                { defaultValue: column.label },
              ),
            };
          })}
          customTable="settlement"
          poweredBy="settlement"
          documentTitle="Settlement List"
          displayTitle={t("tripSettlements.document_title")}
          total={"settlement"}
          filters={searchFormData}
          filtersTitles={filtersTitles.map((item) => ({
            ...item,
            label: t(
              item.key === "start_date"
                ? "tripInformationPage.start_date"
                : "tripInformationPage.end_date",
            ),
          }))}
          footer
        />
      ) : (
        <>
          {settlementData?.length > 0 ? (
            <SuspenseExpTable
              data={settlementData}
              handleAction={handleModalAction}
              setShow={setShow}
              poweredBy="settlement"
            />
          ) : (
            <DataNotFound />
          )}
        </>
      )}

      <TailwindPagination
        pagination={pagination}
        loadDeliveries={(page, rows) =>
          fetchSettlement(page, rows, searchFormData)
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
        service={tripSettlementService}
        statusOptions={statusOptions}
        onStatusUpdated={updateVehicleStatusLocally}
        title={t("tripSettlements.update_status")}
        showSettlementSummary
      />
    </div>
  );
}
