import React, { useEffect, useState, useMemo } from "react";
import SideSettings from "@/components/partials/settings/SideSettings.jsx";
import { useGlobalStore } from "@/store/globalStore";
import { PencilSquareIcon } from "@heroicons/react/16/solid";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import VehicleItemMovementsService from "@/services/VehicleItemMovementsService.js";
import TStoreRequestService from "@/services/TStoreRequestService.js";
import { sectorLabel } from "@/services/SectorService.js";

const tvMaintenanceJobService = new VehicleItemMovementsService();
const tStoreRequestService = new TStoreRequestService();

export default function StoreRequestSidebar() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reloading, setReloading] = useState(false);
  const [search, setSearch] = useState("");

  const setGlobal = useGlobalStore((state) => state.setGlobal);
  const addReqId = useGlobalStore((state) => state.addReqId);

  const fetchJobs = async () => {
    try {
      const res = await tStoreRequestService.getAll();
      setRows(res?.data || []);

      console.log("res12345", res);

      console.log("1234", res);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchJobs();
      setLoading(false);
    })();
  }, []);

  const handleReload = async () => {
    setReloading(true);
    await fetchJobs();
    setSearch("");
    setReloading(false);
  };

  const timeAndDate = (value) => {
    if (!value) return "-";
    return new Date(value).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });
  };

  // ✅ FILTER (SHOW ALL WHEN EMPTY)
  const filteredRows = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return rows;

    return rows.filter((job) => {
      const jobNo = job.job_no?.toLowerCase() || "";
      const title = job.job_title?.toLowerCase() || "";
      const vehicleNo = job.vehicle?.tVehicleNo?.toLowerCase() || "";
      const rawDate = job.job_date || "";
      const formattedDate = job.job_date
        ? timeAndDate(job.job_date).toLowerCase()
        : "";

      return (
        jobNo.includes(q) ||
        title.includes(q) ||
        vehicleNo.includes(q) ||
        rawDate.includes(q) ||
        formattedDate.includes(q)
      );
    });
  }, [rows, search]);

  return (
    <SideSettings
      className="fixed top-[20%] z-[888] flex translate-y-1/2 rotate-90 transform bg-red-600 ltr:right-0 ltr:rounded-b ltr:md:right-[-6px]"
      poweredBy="request-sidebar"
      width="w-[300px] md:w-[500px]"
      reloading={reloading}
      handleReload={handleReload}
    >
      <div className="w-full">
        {/* SEARCH */}
        <div className="flex items-center justify-between gap-2 py-4">
          {reloading ? (
            <SpinnerSquare />
          ) : (
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search job / vehicle / title / date"
              className="w-full max-w-xs rounded border bg-transparent px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          )}

          <ReloadButton reloading={reloading} onClick={handleReload} />
        </div>

        <div className="bg-white dark:bg-gray-800">
          {loading ? (
            <div className="p-3 text-center">Loading...</div>
          ) : (
            <div className="max-h-screen overflow-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-100 dark:bg-gray-700/40">
                  <tr>
                    <th className="border-b px-3 py-2 text-left">Req No</th>
                    <th className="border-b px-3 py-2 text-left">Company</th>
                    <th className="border-b px-3 py-2 text-left">Sector</th>
                    <th className="border-b px-3 py-2 text-left">Status</th>
                    <th className="border-b px-3 py-2 text-left">Act</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-3 py-4 text-center text-gray-500"
                      >
                        No jobs found
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((job) => (
                      <tr
                        key={job.id}
                        className="transition hover:bg-green-600/40 dark:hover:bg-green-600/30"
                      >
                        <td className="px-3 py-2">{job?.reqNo}</td>
                        <td className="px-3 py-2">{job?.company?.nameEn}</td>
                        <td className="px-3 py-2">{sectorLabel(job?.sector, job?.sector?.name || "—")}</td>
                        <td className="px-3 py-2">{job.status}</td>
                        <td className="px-3 py-2">
                          <button
                            onClick={() => {
                              setGlobal("reqId", job.id);
                              addReqId(job.id);
                            }}
                          >
                            <PencilSquareIcon className="h-5 w-5 text-green-600 hover:text-green-700" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </SideSettings>
  );
}
