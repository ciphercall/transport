import React, { useEffect, useState } from "react";
import TripPointService from "@/services/TripPointService.js";
import TripServices from "@/services/TripServices";

import TripPointFilter from "./TripPointFilter.jsx";
import { useNavigate } from "react-router-dom";
import permissions from "@/constant/permissions";
// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import TripPointTable from "@/pages/trip-points/TripPointTable.jsx";
import StatusUpdateFrom from "@/components/common/StatusUpdateFrom.jsx";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import { TripPointPrintCols } from "@/pages/trip-points/TripPointPrintCols.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";

const svc = new TripPointService();

// =========================================================================
// Actions
// =========================================================================
const actions = [
  {
    name: "view",
    icon: "heroicons-outline:eye",
    value: "view",
    permission: permissions.tripPoint.read,
  },
  {
    name: "status",
    icon: "heroicons-outline:cog",
    value: "status",
    permission: permissions.tripPoint.status,
  },
  {
    name: "edit",
    icon: "heroicons:pencil-square",
    value: "edit",
    permission: permissions.tripPoint.update,
  },
  {
    name: "delete",
    icon: "heroicons-outline:trash",
    value: "delete",
    permission: permissions.tripPoint.delete,
  },
];

export default function TripPointIndex() {
  const { t } = useTranslation("translation", { keyPrefix: "tripPointsPage" });
  const statusOptions = [
    { label: t("active"), value: "active", status: "active" },
    { label: t("inactive"), value: "inactive", status: "inactive" },
  ];
  // Auto Sidebar Collapsed
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [print, setPrint] = useState(false);
  const dispatch = useDispatch();
  const [reloading, setReloading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    trip_id: "",
    point_type: "",
    status: "",
    search: "",
  });
  const [selected, setSelected] = useState({
    value: "",
    id: "",
  });
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(20);
  const [tpData, setTpData] = useState(null);
  const [statusData, setStatusData] = useState([]);

  // 🔹 filter DropdownData
  const [tripList, setTripList] = useState([]);

  const tripService = new TripServices();

  // =========================================================================
  // Dropdowns
  // =========================================================================
  useEffect(() => {
    const loadDropdowns = async () => {
      try {
        const [trips] = await Promise.all([tripService.getAll2()]);

        const tripList = Array.isArray(trips?.data) ? trips.data : [];
        const formattedTrips = tripList.map((t) => ({
          label: t.tripTitle,
          value: t.id,
        }));

        setTripList(formattedTrips);
      } catch (err) {
        console.error("Failed to load dropdowns:", err);
      }
    };

    loadDropdowns();
  }, []);

  // =========================================================================
  // Fetch Points
  // =========================================================================
  const fetchPoints = async () => {
    try {
      setLoading(true);
      setReloading(true);
      const { mergedData, total, totalStatus } = await svc.getAll(
        filters.trip_id,
        filters.point_type,
        filters.status,
        page,
        limit,
      );
      setTpData(mergedData);
      setTotal(total);
      setStatusData(totalStatus);
      setReloading(false);
    } catch (error) {
      console.error("Failed to load setting areas:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPoints();
  }, [page]);

  // =========================================================================
  // Search for all Trip Points
  // =========================================================================
  const handleSearch = () => {
    setPage(1);
    fetchPoints();
  };

  // =========================================================================
  // Reset
  // =========================================================================
  const handleReset = () => {
    setFilters({ trip_id: "", point_type: "", status: "", search: "" });
    setPage(1);
    fetchPoints();
  };

  // =========================================================================
  // Total Pages
  // =========================================================================
  const totalPages = Math.ceil(total / limit);
  // -------------------------------------- Action Handler -----------------------------------------
  const handleAction = async (action, data) => {
    setSelected({ action, data });

    if (action === "view") navigate(`/trip-point-details/${data.id}`);
    if (action === "edit") navigate(`/update-trip-point/${data.id}`);
    if (action === "send") navigate("/create-trip-point");

    await handleSweetAction({
      value: action,
      service: svc,
      id: data.id,
      onSuccess: ({ id }) => {
        setTpData((prev) => prev.filter((v) => v.id !== id));
      },
    });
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

  const handlePrint = () => setPrint(!print);

  // =========================================================================
  // Reload for Trip Points
  // =========================================================================
  const handleReload = async () => {
    setReloading(true);
    await fetchPoints();
    setReloading(false);
  };

  // =========================================================================
  // Update Vehicle Status Locally
  // =========================================================================
  const updateVehicleStatusLocally = (id, newStatus) => {
    setTpData((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v)),
    );
  };

  return (
    <div className="py-4">
      {/* ---------- Header ---------- */}
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
          {t("tripPoints")}
        </h2>
      </div>

      {/* ---------- Filter Section ---------- */}
      <TripPointFilter
        filters={filters}
        setFilters={setFilters}
        onSearch={handleSearch}
        onReset={handleReset}
        handlePrint={handlePrint}
        print={print}
        addPermission={permissions.tripPoint.create}
        printPermission={permissions.tripPoint.print}
      />

      {/* Reload for data */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold sm:text-2xl">
            {t("tripPointInfo")}
          </h2>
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

      {/* ---------- Table ---------- */}
      {print ? (
        <PrintTable
          documentTitle={t("tripPoints")}
          data={tpData}
          columns={TripPointPrintCols.map((column) => ({
            ...column,
            label: t(column.labelKey),
          }))}
        />
      ) : (
        <TripPointTable
          actions={actions}
          data={tpData}
          handleAction={handleAction}
        />
      )}

      {/* ---------- Pagination ---------- */}
      {totalPages > 1 && (
        <div className="mt-5 flex items-center justify-between">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {t("pagination", { page, totalPages, total })}
          </p>

          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className={`rounded-md border px-3 py-1 ${
                page === 1
                  ? "border-gray-700 text-gray-400"
                  : "border-gray-500 text-gray-100 hover:bg-gray-700"
              }`}
            >
              {t("previous")}
            </button>

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className={`rounded-md border px-3 py-1 ${
                page === totalPages
                  ? "border-gray-700 text-gray-400"
                  : "border-gray-500 text-gray-100 hover:bg-gray-700"
              }`}
            >
              {t("next")}
            </button>
          </div>
        </div>
      )}

      {/* Status Update Modal */}
      <StatusUpdateFrom
        selected={selected}
        setSelected={setSelected}
        tpData={tpData}
        service={svc}
        statusOptions={statusOptions}
        onStatusUpdated={updateVehicleStatusLocally}
      />
    </div>
  );
}
