import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import TripSuspenseIssueService from "@/services/TripSuspenseIssueService";
import permissions from "@/constant/permissions";
import { useDispatch } from "react-redux";
import { handleSidebarCollapsed } from "@/store/layout";
import TripSuspenseIssueFilter from "./TripSuspenseIssueFilter";
import TripServices from "@/services/TripServices";
import TpVehiclesService from "@/services/TpVehiclesService";
import SuspanseInfoTable from "@/pages/trip-suspanse-issue/SuspanseInfoTable.jsx";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import SusStatusUpdateFrom from "@/pages/trip-suspanse-issue/From/SusStatusUpdateFrom.jsx";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";

const svc = new TripSuspenseIssueService();
const tripService = new TripServices();
const tpVehiclesService = new TpVehiclesService();

const actions = [
  {
    name: "view",
    labelKey: "tripSuspenseIssues.view",
    icon: "heroicons-outline:eye",
    value: "view",
    permission: permissions.tripSuspenseIssue.read,
  },
  {
    name: "status",
    labelKey: "tripSuspenseIssues.status_action",
    icon: "heroicons-outline:cog",
    value: "status",
    permission: permissions.tripSuspenseIssue.status,
  },
  {
    name: "edit",
    labelKey: "tripSuspenseIssues.edit",
    icon: "heroicons:pencil-square",
    value: "edit",
    permission: permissions.tripSuspenseIssue.update,
  },
  {
    name: "delete",
    labelKey: "tripSuspenseIssues.delete",
    icon: "heroicons-outline:trash",
    value: "delete",
    permission: permissions.tripSuspenseIssue.delete,
  },
];
export default function TripSuspenseIssueIndex() {
  const { t } = useTranslation();
  const statusOptions = [
    {
      label: t("tripSuspenseIssues.pending"),
      value: "pending",
      status: "pending",
    },
    {
      label: t("tripSuspenseIssues.approved"),
      value: "approved",
      status: "approved",
    },
    {
      label: t("tripSuspenseIssues.declined"),
      value: "declined",
      status: "declined",
    },
  ];
  const [tsData, setTsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [print, setPrint] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [searchFromData, setSearchFromData] = useState({
    trip_id: "",
    vehicle_id: "",
    paymentHead_id: "",
    driver_id: "",
    status: "",
    start_date: "",
    end_date: "",
  });
  const [pagination, setPagination] = useState({
    first: 0,
    rows: 25,
    page: 0,
    totalRecords: 0,
  });
  const [res, setRes] = useState(null);

  const [selected, setSelected] = useState({ action: "", data: "" });
  const searchFromDataRef = useRef(searchFromData);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // ============================================================
  // Dropdowns Data
  // ============================================================
  const [tripList, setTripList] = useState([]);
  const [vehicleList, setVehicleList] = useState([]);
  const [statusData, setStatusData] = useState([]);

  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    return () => dispatch(handleSidebarCollapsed(false));
  }, [dispatch]);

  useEffect(() => {
    searchFromDataRef.current = searchFromData;
  }, [searchFromData]);

  // ============================================================
  // Dropdowns Data
  // ============================================================
  useEffect(() => {
    const loadDropdowns = async () => {
      try {
        const [trips, vehicles] = await Promise.all([
          tripService.getAll2(),
          tpVehiclesService.getAll(),
        ]);

        setTripList(
          (trips || []).map((t) => ({ label: t.tripTitle, value: t.id })),
        );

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

  // ============================================================
  // Fetch Suspense Issue List
  // ============================================================
  const fetchSuspenseIssues = useCallback(
    async (page = 1, limit = 50, filters = searchFromDataRef.current) => {
      try {
        setLoading(true);
        setReloading(true);
        const res = await svc.getAll(
          filters.trip_id,
          filters.vehicle_id,
          filters.paymentHead_id,
          filters.driver_id,
          filters.status,
          filters.start_date,
          filters.end_date,
          page,
          limit,
        );

        setRes(res);

        const { data, total, current_page, per_page, totalStatus } = res;

        setTsData(data);
        setStatusData(totalStatus);
        setPagination({
          first: (current_page[0] - 1) * limit,
          rows: per_page?.[0] || limit,
          page: current_page[0] - 1,
          totalRecords: total[0],
        });
        setReloading(false);
      } catch (error) {
        console.error("❌ Failed to fetch suspense issues:", error);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    fetchSuspenseIssues();
  }, [fetchSuspenseIssues]);

  // ============================================================
  // Search Handler
  // ============================================================
  const handleSearch = () => {
    fetchSuspenseIssues(1, pagination.rows, searchFromData);
  };

  // ============================================================
  // Reset Handler
  // ============================================================
  const handleReset = () => {
    const cleared = {
      trip_id: "",
      vehicle_id: "",
      paymentHead_id: "",
      driver_id: "",
      status: "",
      start_date: "",
      end_date: "",
    };
    setSearchFromData(cleared);
    fetchSuspenseIssues(1, pagination.rows, cleared);
  };

  // ============================================================
  // Action Handler
  // ============================================================
  const handleAction = async (value, id) => {
    const action = value;
    const data = id;

    console.log(action, data);
    setSelected({ action, data });

    if (action === "view") navigate(`/ts-issue-details/${data?.id}`);
    if (action === "edit") navigate(`/update-ts-issue/${data?.id}`);

    await handleSweetAction({
      value: action,
      service: svc,
      id: data.id,
      onSuccess: ({ id }) => {
        setTsData((prev) => prev.filter((v) => v.id !== id));
      },
    });
  };

  const handlePrint = () => setPrint(!print);

  // ============================================================
  // Reload Handler
  // ============================================================
  const handleReload = async () => {
    setReloading(true);
    await fetchSuspenseIssues();
    setReloading(false);
  };

  // ============================================================
  // Update Status Locally
  // ============================================================
  const updateVehicleStatusLocally = (id, newStatus) => {
    setTsData((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v)),
    );
  };

  return (
    <div className="p-4">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
          {t("tripSuspenseIssues.title")}
        </h2>
      </div>

      <TripSuspenseIssueFilter
        filters={searchFromData}
        setFilters={setSearchFromData}
        onSearch={handleSearch}
        onReset={handleReset}
        tripList={tripList}
        vehicleList={vehicleList}
        handlePrint={handlePrint}
        print={print}
        addPermission={permissions.tripSuspenseIssue.create}
        printPermission={permissions.tripSuspenseIssue.print}
      />

      <div className="flex justify-between">
        <h2 className="mb-4 text-2xl font-semibold">
          {t("tripSuspenseIssues.title")}
        </h2>
        {reloading && <SpinnerSquare />}

        <div className="flex items-center gap-2">
          <div>
            <p>
              {t("tripSuspenseIssues.total_advance")}: ৳
              {res?.totalAdvanceAmount}
            </p>
          </div>
          <div className="pr-2">
            <StatusCountCards options={statusOptions} data={statusData} />{" "}
          </div>
          <ReloadButton reloading={reloading} onClick={handleReload} />
        </div>
      </div>

      {/* Table */}
      {print ? (
        <PrintTable
          total="suspense"
          data={tsData}
          defultTable={false}
          documentTitle={"Trip Suspense Issues"}
          displayTitle={t("tripSuspenseIssues.document_title")}
        />
      ) : (
        <SuspanseInfoTable
          actions={actions}
          data={tsData}
          handleAction={handleAction}
          tripSupplierBillService={svc}
          statusOptions={statusOptions}
          handleReload={handleReload}
          onStatusUpdated={updateVehicleStatusLocally}
        />
      )}

      {/* ✅ Pagination */}
      <TailwindPagination
        pagination={pagination}
        loadDeliveries={(page, rows) =>
          fetchSuspenseIssues(page, rows, searchFromData)
        }
      />

      {/* Status Modal */}
      {selected?.action === "status" && (
        <SusStatusUpdateFrom
          title={t("tripSuspenseIssues.update_status")}
          selected={selected}
          setSelected={setSelected}
          service={svc}
          statusOptions={statusOptions}
          onStatusUpdated={updateVehicleStatusLocally}
          handleReload={handleReload}
        />
      )}
    </div>
  );
}
