import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SettingAreaService from "@/services/SettingAreaService.js";
import SettingAreaFilter from "./SettingAreaFilter.jsx";
import { useDispatch } from "react-redux";
import { handleSidebarCollapsed } from "@/store/layout";
import StatusUpdateFrom from "@/components/common/StatusUpdateFrom.jsx";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import AreaInfoTable from "@/pages/setting-area/AreaInfoTable.jsx";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import { getSettingAreaPrintCols } from "@/pages/setting-area/SettingAreaPrintCols.jsx";
import { DataNotFound } from "@/components/DataNotFound.jsx";
import permissions from "@/constant/permissions";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";

const svc = new SettingAreaService();

const actions = [
  {
    name: "view",
    icon: "heroicons-outline:eye",
    value: "view",
    permission: permissions.settingArea.read,
  },
  {
    name: "status",
    icon: "heroicons-outline:cog",
    value: "status",
    permission: permissions.settingArea.status,
  },
  {
    name: "edit",
    icon: "heroicons:pencil-square",
    value: "edit",
    permission: permissions.settingArea.update,
  },
  {
    name: "delete",
    icon: "heroicons-outline:trash",
    value: "delete",
    permission: permissions.settingArea.delete,
  },
];

export default function SettingAreaIndex() {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "settingAreasPage",
  });
  const isBangla = i18n.resolvedLanguage?.startsWith("bn");
  const printColumns = getSettingAreaPrintCols(t, isBangla);
  const statusOptions = [
    { label: t("active"), value: "active", status: "active" },
    { label: t("inactive"), value: "inactive", status: "inactive" },
  ];
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [reloading, setReloading] = useState(false);
  const [print, setPrint] = useState(false);

  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: "",
    area_name_en: "",
    status: "",
  });

  const [selected, setSelected] = useState({
    action: "",
    data: "",
  });

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 50;

  const [areaData, setAreaData] = useState(null);
  const [areaNameEnList, setAreaNameEnList] = useState([]);
  const [statusData, setStatusData] = useState([]);

  // -------------------------------------- Load Dropdown List ------------------------------------
  useEffect(() => {
    const loadDropdowns = async () => {
      try {
        const { mergedData } = await svc.getAll();
        setAreaNameEnList(
          (mergedData || []).map((t) => ({
            label:
              (isBangla ? t.area_name_bn : t.area_name_en) || t.area_name_en,
            value: t.id,
          })),
        );
      } catch (err) {
        console.error("Dropdown load error:", err);
      }
    };
    loadDropdowns();
  }, [isBangla]);

  // -------------------------------------- Fetch Table Data ---------------------------------------
  const fetchAreas = async () => {
    try {
      setLoading(true);
      setReloading(true);

      const { mergedData, total, totalStatus } = await svc.getAll(
        filters.type,
        filters.area_name_en,
        filters.status,
        page,
        limit,
      );

      setAreaData(mergedData);
      setTotal(total);
      setStatusData(totalStatus);
      setReloading(false);
    } catch (error) {
      console.error("Fetch areas failed:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAreas();
  }, [page]);

  const handleSearch = () => {
    setPage(1);
    fetchAreas();
  };

  const handleReset = () => {
    setFilters({ type: "", area_name_en: "", status: "" });
    setPage(1);
    fetchAreas();
  };

  const totalPages = Math.ceil(total / limit);

  // -------------------------------------- Action Handler -----------------------------------------
  const handleAction = async (action, data) => {
    setSelected({ action, data });

    if (action === "view") navigate(`/setting-area-details/${data.id}`);
    if (action === "edit") navigate(`/update-setting-area/${data.id}`);
    if (action === "send") navigate("/create-setting-area");

    await handleSweetAction({
      value: action,
      service: svc,
      id: data.id,
      onSuccess: ({ id }) => {
        setAreaData((prev) => prev.filter((v) => v.id !== id));
      },
    });
  };

  // -------------------------------------- Auto Sidebar Collapse ----------------------------------
  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    return () => dispatch(handleSidebarCollapsed(false));
  }, [dispatch]);

  const handlePrint = () => setPrint(!print);

  // ----------------------------- Reload for data ------------------------
  const handleReload = async () => {
    setReloading(true);
    await fetchAreas();
    setReloading(false);
  };

  // ---------------------------------------- dynamic status update ------------------------------------------------
  const updateVehicleStatusLocally = (id, newStatus) => {
    setAreaData((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: newStatus } : v)),
    );
  };

  return (
    <div className="p-4">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
          {t("tripAreas")}
        </h2>
      </div>

      {/* Filters */}
      <SettingAreaFilter
        filters={filters}
        setFilters={setFilters}
        onSearch={handleSearch}
        onReset={handleReset}
        areaNameEnList={areaNameEnList}
        handlePrint={handlePrint}
        print={print}
        addPermission={permissions.settingArea.create}
        printPermission={permissions.settingArea.print}
      />

      {/* Reload for data */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold sm:text-2xl">
            {t("tripAreaInfo")}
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

      {print ? (
        <PrintTable
          data={areaData || []}
          columns={printColumns}
          documentTitle={t("tripAreas")}
          displayTitle={t("tripAreaReport")}
        />
      ) : (
        <>
          {areaData?.length > 0 ? (
            <AreaInfoTable
              actions={actions}
              data={areaData}
              handleAction={handleAction}
            />
          ) : (
            <DataNotFound />
          )}
        </>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-5 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            {t("pagination", { page, totalPages, total })}
          </p>

          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="rounded-md border px-3 py-1"
            >
              {t("previous")}
            </button>

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="rounded-md border px-3 py-1"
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
        areaData={areaData}
        service={svc}
        statusOptions={statusOptions}
        onStatusUpdated={updateVehicleStatusLocally}
      />
    </div>
  );
}
