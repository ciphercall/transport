import React, { useEffect, useMemo, useState } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import ReactSelect from "react-select";
import Flatpickr from "react-flatpickr";
import DataTable from "react-data-table-component";
import { useSelector, useDispatch } from "react-redux";
import initTheme from "@/components/ui/data-table-component/CustomTheme";
import ExportCSV from "@/components/ui/data-table-component/ExportCSV";
import customStyles from "@/components/ui/data-table-component/CustomStyles";
import TripServices from "@/services/TripServices";
import TpVehiclesService from "@/services/TpVehiclesService";
import AccountLedgerNameService from "@/services/AccountLedgerNameService";
import EmployeeService from "@/services/EmployeeService";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import { handleSidebarCollapsed } from "@/store/layout";
import { FiRotateCw } from "react-icons/fi";
import dayjs from "dayjs";
import { Link } from "react-router-dom";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import QSURL from "@/services/QSURL";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";

const getStatusOptions = (t) => [
  { label: t("tripFuelDetailsPage.statuses.all"), value: "all", status: "all" },
  { label: t("tripFuelDetailsPage.statuses.approved"), value: "approved", status: "approved" },
  { label: t("tripFuelDetailsPage.statuses.declined"), value: "declined", status: "declined" },
  { label: t("tripFuelDetailsPage.statuses.valid"), value: "valid", status: "valid" },
  { label: t("tripFuelDetailsPage.statuses.pending"), value: "pending", status: "pending" },
];

const TripFuelDetailIndex = () => {  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { darkMode } = useSelector((state) => state.layout);
  const { vehiclesData, employeesData, fetchData } = useGlobalData();
  const [statusData, setStatusData] = useState([]);

  useEffect(() => {
    // if (vehiclesData.length === 0) fetchData("vehicles");
    if (employeesData.length === 0) fetchData("employees");
  }, []);

  initTheme();

  const [fuelDetails, setFuelDetails] = useState([]);
  const [getLoading, setGetLoading] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [res, setRes] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(100);

  // dropdown options
  const [trips, setTrips] = useState([]);
  const [heads, setHeads] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);

  // filters
  // filterTrip    → single   { value, label } | null
  // filterHead    → single   { value, label } | null
  // filterDriver  → multi    [{ value, label }]
  // filterVehicle → multi    [{ value, label }]
  const [filterTrip, setFilterTrip] = useState(null);
  const [filterHead, setFilterHead] = useState(null);
  const [filterDriver, setFilterDriver] = useState([]);
  const [filterVehicle, setFilterVehicle] = useState([]);
  const [filterStatus, setFilterStatus] = useState("");
  const [start, setStart] = useState(null);
  const [end, setEnd] = useState(dayjs());

  // ── helpers ────────────────────────────────────────────────────────────────
  // Extract the scalar/array values the service expects
  const tripId = () => filterTrip?.value ?? "";
  const headId = () => filterHead?.value ?? "";
  const driverIds = () => (filterDriver ?? []).map((d) => d.value);
  const vehicleIds = () => (filterVehicle ?? []).map((d) => d.value);

  // ── columns ────────────────────────────────────────────────────────────────
  const COLUMNS = [
    {
      name: t("tripFuelDetailsPage.status"),
      selector: (row) => row?.status,
      sortable: true,
      width: "8rem",
      cell: (row) => {
        const status = row?.status || "";
        const base =
          "inline-block rounded-full px-2 py-1 text-xs font-semibold capitalize";
        const cls =
          status === "approved"
            ? "bg-success-100 text-success-700 dark:bg-success-500/20 dark:text-success-300"
            : status === "declined"
              ? "bg-danger-100 text-danger-700 dark:bg-danger-500/20 dark:text-danger-300"
              : "bg-warning-100 text-warning-700 dark:bg-warning-500/20 dark:text-warning-300";
        return <span className={`${base} ${cls}`}>{t(`tripFuelDetailsPage.statuses.${status || "pending"}`)}</span>;
      },
    },
    {
      name: t("tripFuelDetailsPage.ids"),
      selector: (r) => r?.id_text || r?.id,
      sortable: true,
      width: "7rem",
    },
    {
      name: t("tripFuelDetailsPage.entries"),
      selector: (r) => r?.entries,
      sortable: true,
      width: "7rem",
    },
    {
      name: t("tripFuelDetailsPage.date"),
      selector: (r) => r?.fuel_date,
      sortable: true,
      wrap: true,
      width: "9rem",
      format: (r) =>
        r?.fuel_date ? dayjs(r.fuel_date).format("MMMM D, YYYY") : "",
    },
    {
      name: t("tripFuelDetailsPage.voucherNo"),
      selector: (r) => r?.voucher_no,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("tripFuelDetailsPage.trip"),
      selector: (r) => r?.trip,
      sortable: true,
      wrap: true,
      width: "12rem",
    },
    {
      name: t("tripFuelDetailsPage.fuelHead"),
      selector: (r) => r?.account_head_name,
      sortable: true,
      wrap: true,
      width: "12rem",
    },
    {
      name: t("tripFuelDetailsPage.driver"),
      selector: (r) => r?.driver_name,
      sortable: true,
      wrap: true,
      width: "12rem",
    },
    {
      name: t("tripFuelDetailsPage.vehicle"),
      selector: (r) => r?.vehicle_name,
      sortable: true,
      wrap: true,
      width: "11rem",
    },
    {
      name: t("tripFuelDetailsPage.fuelQty"),
      selector: (r) => r?.fuel_qty,
      sortable: true,
      wrap: true,
      width: "8rem",
    },
    {
      name: t("tripFuelDetailsPage.unitPrice"),
      selector: (r) => r?.unit_price,
      sortable: true,
      wrap: true,
      width: "8rem",
    },
    {
      name: t("tripFuelDetailsPage.totalAmount"),
      selector: (r) => r?.total_amount,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("tripFuelDetailsPage.odometer"),
      selector: (r) => r?.odometer,
      sortable: true,
      wrap: true,
      width: "8rem",
    },
    {
      name: t("tripFuelDetailsPage.sourceType"),
      selector: (r) => r?.source_type,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("tripFuelDetailsPage.paymentSource"),
      selector: (r) => r?.payment_source,
      sortable: true,
      wrap: true,
      width: "10rem",
    },
    {
      name: t("tripFuelDetailsPage.note"),
      selector: (r) => r?.note,
      sortable: true,
      wrap: true,
      width: "12rem",
    },
    {
      name: t("tripFuelDetailsPage.authBy"),
      sortable: true,
      wrap: true,
      width: "10rem",
      cell: (row) => (
        <div>
          <span className="text-purple-700 dark:text-purple-400">
            C: {row?.crBy || "-"}
          </span>
          <br />
          <span className="text-green-700 dark:text-green-400">
            A: {row?.appBy || "-"}
          </span>
        </div>
      ),
    },
  ].map((col) => ({ ...col, center: true }));

  const columns = COLUMNS;

  // ── data fetching ──────────────────────────────────────────────────────────
  async function getAll(
    tripId = "",
    headId = "",
    driverId = [], // always string[]
    vehicleId = [], // always string[]
    status = "",
    startDate = null,
    endDate = null,
    page = 1,
    limit = rowsPerPage,
  ) {
    setGetLoading(true);
    setReloading(true);
    try {
      const startStr = startDate ? dayjs(startDate).format("YYYY-MM-DD") : "";
      const endStr = endDate ? dayjs(endDate).format("YYYY-MM-DD") : "";

      const result = await new TripServices().getTripFuelDetailsOnly(
        tripId,
        headId,
        driverId,
        vehicleId,
        status,
        startStr,
        endStr,
        page,
        limit,
      );

      setRes(result);
      setFuelDetails(result?.data || []);
      // setCurrentPage(1);
      setCurrentPage(result?.current_page || page);
      setStatusData(result?.tripFuelTotalStatus || []);
    } catch (err) {
      console.error(err);
    }
    setGetLoading(false);
    setReloading(false);
  }

  async function getSupplements() {
    try {
      const [tripData, hdData, empData, vehData] = await Promise.all([
        new TripServices().getRawTrips(),
        new AccountLedgerNameService().getAllExpenseNames(),
        new EmployeeService().getSalesEmpList(),
        new TpVehiclesService().getActiveVehicleRaw(),
      ]);

      const tripList = Array.isArray(tripData)
        ? tripData
        : Array.isArray(tripData?.data)
          ? tripData.data
          : [];

      setTrips(
        tripList.map((trip) => ({
          value: trip?.id,
          label: `${trip?.tripCode || ""} | ${trip?.tripTitle || ""} | ${
            trip?.vehicle?.tVehicleNo || t("tripFuelDetailsPage.noVehicle")
          }`,
        })),
      );

      setHeads(
        (hdData || []).map((h) => ({
          label: h?.name,
          value: h?.id,
        })),
      );

      setDrivers(
        (empData || []).map((e) => ({
          label: `${e?.employeeId}-${e?.employeeName}`,
          value: e?.employeeId,
        })),
      );

      setVehicles(
        (vehData || []).map((v) => ({
          label: `${v?.tVehicleNo || ""} | ${v?.numberPlate || ""}`,
          value: v?.id,
        })),
      );
    } catch (err) {
      console.error("getSupplements error:", err);
    }
  }

  useEffect(() => {
    getAll("", "", [], [], "", null, dayjs());
    getSupplements();
    dispatch(handleSidebarCollapsed(true));
    return () => dispatch(handleSidebarCollapsed(false));
  }, []);

  // ── derived data ───────────────────────────────────────────────────────────
  const data = useMemo(
    () =>
      (fuelDetails || []).map((item) => ({
        ...item,
        trip: `(${item?.trip?.trip_code})-${item?.trip?.tripTitle}`,
        account_head_name: item?.account_head?.name || "-",
        vehicle_name:
          item?.vehicle?.tVehicleNo ||
          item?.vehicle?.numberPlate ||
          item?.trip_vehicle?.tVehicleNo ||
          "-",
        driver_name:
          `${item?.driver?.employeeId || ""} ${item?.driver?.employeeName || ""}`.trim() ||
          "-",
      })),
    [fuelDetails],
  );

  const groupedData = useMemo(() => {
    const map = new Map();
    const toNum = (v) => Number(v || 0);

    (data || []).forEach((row) => {
      const key = [
        row?.trip_id || row?.trip?.id || "",
        row?.head_id || row?.account_head?.id || "",
        row?.driver_id || row?.driver?.id || "",
        row?.vehicle_id || row?.vehicle?.id || "",
        row?.fuel_date || "",
        row?.unit_price || "",
        row?.status || "",
      ].join("|");

      if (!map.has(key)) {
        map.set(key, {
          ...row,
          ids: [row?.id].filter(Boolean),
          voucherNos: [row?.voucher_no].filter(Boolean),
          entries: 1,
          fuel_qty: toNum(row?.fuel_qty),
          total_amount: toNum(row?.total_amount),
        });
      } else {
        const ex = map.get(key);
        ex.ids = [...new Set([...ex.ids, row?.id].filter(Boolean))];
        ex.voucherNos = [
          ...new Set([...ex.voucherNos, row?.voucher_no].filter(Boolean)),
        ];
        ex.entries += 1;
        ex.fuel_qty += toNum(row?.fuel_qty);
        ex.total_amount += toNum(row?.total_amount);
      }
    });

    return Array.from(map.values()).map((row) => ({
      ...row,
      id_text: row.ids.join(", "),
      voucher_no: row.voucherNos.join(", "),
      fuel_qty: Number(row.fuel_qty || 0).toFixed(2),
      total_amount: Number(row.total_amount || 0).toFixed(2),
    }));
  }, [data]);

  // ── handlers ───────────────────────────────────────────────────────────────
  const handleSearch = () => {
    getAll(
      tripId(),
      headId(),
      driverIds(),
      vehicleIds(),
      filterStatus,
      start,
      end,
    );
  };

  const handleReload = () => {
    getAll(
      tripId(),
      headId(),
      driverIds(),
      vehicleIds(),
      filterStatus,
      start,
      end,
    );
  };

  const handleResetFilters = async () => {
    setFilterTrip(null);
    setFilterHead(null);
    setFilterDriver([]);
    setFilterVehicle([]);
    setFilterStatus("");
    setStart(null);
    setEnd(dayjs());
    setCurrentPage(1);
    setRowsPerPage(50);
    await getAll("", "", [], [], "", null, dayjs());
  };

  // ── print URL ──────────────────────────────────────────────────────────────
  const printUrl = new QSURL("/_print/t-fuel-d-print")
    .append("filterTrip", tripId() ?? "")
    .append("filterHead", headId() ?? "")
    .append("filterDriver", driverIds().length ? driverIds().join(",") : "")
    .append("filterVehicle", vehicleIds().length ? vehicleIds().join(",") : "")
    .append("filterStatus", filterStatus ?? "")
    .append("start", start ? dayjs(start).format("YYYY-MM-DD") : "")
    .append("end", end ? dayjs(end).format("YYYY-MM-DD") : "")
    .get();

  console.log("satusData", statusData);

  // ── render ─────────────────────────────────────────────────────────────────
  return (
    <div>
      <h4>{t("tripFuelDetailsPage.searchTitle")}</h4>

      {/* Filters */}
      <div className="my-4 grid grid-cols-1 gap-2 rounded-xl border-[1px] border-primary-500 p-4 shadow-neutral-400 md:grid-cols-4">
        <div className="z-10">
          <label className="form-label">{t("tripFuelDetailsPage.trip")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={trips}
            value={filterTrip}
            onChange={setFilterTrip}
            placeholder={t("tripFuelDetailsPage.selectTrip")}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("tripFuelDetailsPage.fuelHead")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={heads}
            value={filterHead}
            onChange={setFilterHead}
            placeholder={t("tripFuelDetailsPage.selectFuelHead")}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("tripFuelDetailsPage.driver")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={drivers}
            value={filterDriver}
            onChange={setFilterDriver}
            isMulti
            placeholder={t("tripFuelDetailsPage.selectDriver")}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("tripFuelDetailsPage.vehicle")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={vehicles}
            value={filterVehicle}
            onChange={setFilterVehicle}
            isMulti
            placeholder={t("tripFuelDetailsPage.selectVehicle")}
          />
        </div>
        <Select
          label={t("tripFuelDetailsPage.status")}
          placeholder={t("tripFuelDetailsPage.selectStatus")}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          options={[
            { label: t("tripFuelDetailsPage.statuses.approved"), value: "approved" },
            { label: t("tripFuelDetailsPage.statuses.declined"), value: "declined" },
            { label: t("tripFuelDetailsPage.statuses.pending"), value: "pending" },
          ]}
          className="my-2"
        />
        <div>
          <label className="form-label">{t("tripFuelDetailsPage.startDate")}</label>
          <Flatpickr
            value={start}
            className="form-control py-2"
            onChange={(date) => setStart(date?.[0] || null)}
          />
        </div>
        <div>
          <label className="form-label">{t("tripFuelDetailsPage.endDate")}</label>
          <Flatpickr
            value={end}
            className="form-control py-2"
            onChange={(date) => setEnd(date?.[0] || null)}
          />
        </div>
        <div /> {/* spacer */}
        <div className="mt-2 flex flex-wrap items-end gap-2">
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-bl focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
            isLoading={getLoading}
            disabled={getLoading}
            onClick={handleSearch}
          >{t("tripFuelDetailsPage.search")}</Button>

          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 via-purple-600 to-purple-700 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-br focus:outline-none focus:ring-4 focus:ring-purple-300 dark:focus:ring-purple-800"
            onClick={handleResetFilters}
          >
            <FiRotateCw className="text-base" /> {t("tripFuelDetailsPage.reset")}
          </Button>
        </div>
      </div>

      {/* Print button */}
      <div className="my-2 flex justify-end gap-4">
        <Renderer permissions={[permissions.tripFuelDetails.print]}>
          <Link to={printUrl}>
            <Button
              text={t("tripFuelDetailsPage.print")}
              icon="heroicons:printer"
              className="btn-sm bg-success-600"
              textColor="text-black"
            />
          </Link>
        </Renderer>
      </div>

      {/* Summary row */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold sm:text-2xl">
            {t("tripFuelDetailsPage.infoTitle")}
          </h2>
          {reloading && <SpinnerSquare />}
        </div>
        <div className="flex w-full flex-col gap-2 lg:w-auto lg:flex-row lg:items-center lg:justify-end">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm sm:text-base">
            <p className="whitespace-nowrap">
              {t("tripFuelDetailsPage.totalQtyShort")}: {res?.totalFuelQty ?? 0}L
            </p>
            <p className="whitespace-nowrap">
              {t("tripFuelDetailsPage.totalCostShort")}: ৳
              {Number(res?.totalAmount ?? 0).toLocaleString("en-BD", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
          </div>
          <div className="flex w-full items-start gap-2 lg:w-auto lg:items-center">
            <div className="min-w-0 flex-1 lg:flex-none">
              <StatusCountCards options={getStatusOptions(t)} data={statusData} />
            </div>
            <div className="shrink-0">
              <ReloadButton reloading={reloading} onClick={handleReload} />
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <Card>
        <ExportCSV data={groupedData} label={t("tripFuelDetailsPage.export")} />
        <DataTable
          theme={darkMode ? "solarized" : "default"}
          title={t("tripFuelDetailsPage.manageTitle")}
          columns={columns}
          fixedHeader
          fixedHeaderScrollHeight="800px"
          data={groupedData}
          customStyles={customStyles}
          pagination
          paginationServer
          paginationPerPage={rowsPerPage}
          paginationRowsPerPageOptions={[100, 200, 300, 400]}
          // onChangeRowsPerPage={(n) => setRowsPerPage(n)}
          // onChangePage={(p) => setCurrentPage(p)}
          onChangeRowsPerPage={(n) => {
            setRowsPerPage(n);
            getAll(
              tripId(),
              headId(),
              driverIds(),
              vehicleIds(),
              filterStatus,
              start,
              end,
              1,
              n,
            );
          }}
          onChangePage={(p) => {
            getAll(
              tripId(),
              headId(),
              driverIds(),
              vehicleIds(),
              filterStatus,
              start,
              end,
              p,
              rowsPerPage,
            );
          }}
          paginationDefaultPage={currentPage}
          noDataComponent={t("tripFuelDetailsPage.noData")}
          paginationComponentOptions={{
            rowsPerPageText: t("tripFuelDetailsPage.rowsPerPage"),
            rangeSeparatorText: t("tripFuelDetailsPage.of"),
          }}
        />
      </Card>
    </div>
  );
};

export default TripFuelDetailIndex;
