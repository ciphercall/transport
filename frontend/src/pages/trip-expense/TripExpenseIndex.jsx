import React, { useState, useMemo, useEffect } from "react";
import Card from "@/components/ui/Card";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import ReactSelect from "react-select";
import Flatpickr from "react-flatpickr";
import { Link } from "react-router-dom";
import DataTable from "react-data-table-component";
import { useSelector, useDispatch } from "react-redux";
import initTheme from "@/components/ui/data-table-component/CustomTheme";
import ExportCSV from "@/components/ui/data-table-component/ExportCSV";
import customStyles from "@/components/ui/data-table-component/CustomStyles";
import UpdateExpenseStatus from "@/components/encaps/trip-expenses/UpdateExpenseStatus";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import dayjs from "dayjs";
import QSURL from "@/services/QSURL";
import { FiRotateCw } from "react-icons/fi";
import { handleSidebarCollapsed } from "@/store/layout";
import TripExpenseService from "@/services/TripExpenseService";
import TripServices from "@/services/TripServices";
import TpVehiclesService from "@/services/TpVehiclesService";
import AccountLedgerNameService from "@/services/AccountLedgerNameService";
import EmployeeService from "@/services/EmployeeService";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";

const TripExpenseIndex = () => {
  const { t } = useTranslation();
  const statusOptions = [
    { label: t("tripExpenses.all"), value: "all", status: "all" },
    {
      label: t("tripExpenses.authorized"),
      value: "authorized",
      status: "authorized",
    },
    { label: t("tripExpenses.pending"), value: "pending", status: "pending" },
  ];
  const dispatch = useDispatch();
  const { darkMode } = useSelector((s) => s.layout);

  initTheme();

  // ── pagination ─────────────────────────────────────────────────────────────
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(200);
  const [totalRows, setTotalRows] = useState(0);

  // ── data ───────────────────────────────────────────────────────────────────
  const [fpledgers, setFpLedgers] = useState([]);
  const [details, setDetails] = useState(null);
  const [res, setRes] = useState(null);
  const [getLoading, setGetLoading] = useState(false);
  const [reloading, setReloading] = useState(false);

  // ── dropdown options ───────────────────────────────────────────────────────
  const [trips, setTrips] = useState([]);
  const [heads, setHeads] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [statusData, setStatusData] = useState([]);

  // ── filters ────────────────────────────────────────────────────────────────
  // filterTrip   → single  { value, label } | null
  // filterHead   → single  { value, label } | null
  // filterDriver → multi   [{ value, label }]
  // filterVehicle→ multi   [{ value, label }]
  const [filterTrip, setFilterTrip] = useState(null);
  const [filterHead, setFilterHead] = useState(null);
  const [filterDriver, setFilterDriver] = useState([]);
  const [filterVehicle, setFilterVehicle] = useState([]);
  const [filterStatus, setFilterStatus] = useState("");
  const [start, setStart] = useState(null);
  const [end, setEnd] = useState(dayjs());

  // ── value helpers ──────────────────────────────────────────────────────────
  const tripId = () => filterTrip?.value ?? "";
  const headId = () => filterHead?.value ?? "";
  const driverIds = () => (filterDriver ?? []).map((d) => d.value);
  const vehicleIds = () => (filterVehicle ?? []).map((d) => d.value);

  // ── columns ────────────────────────────────────────────────────────────────
  const COLUMNS = [
    {
      name: t("tripExpenses.status"),
      selector: (row) => row?.status,
      width: "9rem",
      cell: (row) => {
        async function getOne(id) {
          try {
            const data = await new TripExpenseService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.error(err);
          }
        }
        return (
          <Renderer
            permissions={[permissions.tripExpense.approved]}
            status={row?.status?.status}
          >
            <UpdateExpenseStatus
              id={row?.status?.id}
              onOpen={() => getOne(row?.status?.id)}
              label={row?.status?.status}
              details={details}
              onSuccess={handleReload}
            />
          </Renderer>
        );
      },
    },
    {
      name: t("tripExpenses.id"),
      selector: (r) => r?.id,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("tripExpenses.date"),
      selector: (r) => r?.date,
      sortable: true,
      wrap: true,
      width: "8rem",
      format: (r) => dayjs(r?.date).format("MMMM D, YYYY"),
    },
    {
      name: t("tripExpenses.trip"),
      selector: (r) => r?.trip,
      sortable: true,
      wrap: true,
      width: "11rem",
    },
    {
      name: t("tripExpenses.expense_head"),
      selector: (r) => r?.accountLedgerName,
      sortable: true,
      wrap: true,
      width: "12rem",
    },
    {
      name: t("tripExpenses.payment_method"),
      selector: (r) => r?.payment_method,
      sortable: true,
      wrap: true,
      width: "7rem",
    },
    {
      name: t("tripExpenses.payment_head"),
      selector: (r) => r?.bank || r?.payableAccountLedgerName?.name,
      sortable: true,
      wrap: true,
      width: "12rem",
    },
    {
      name: t("tripExpenses.amount"),
      selector: (r) => r?.amount,
      sortable: true,
      wrap: true,
      width: "8rem",
    },
    {
      name: t("tripExpenses.voucher_no"),
      selector: (r) => r?.voucher_number,
      sortable: true,
      wrap: true,
      width: "7rem",
    },
    {
      name: t("tripExpenses.driver"),
      selector: (r) => r?.employee,
      sortable: true,
      wrap: true,
      width: "11rem",
    },
    {
      name: t("tripExpenses.vehicle"),
      selector: (r) => r?.vehicle,
      sortable: true,
      wrap: true,
      width: "11rem",
    },
    {
      name: t("tripExpenses.note"),
      selector: (r) => r?.note,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("tripExpenses.authorized_by"),
      sortable: true,
      wrap: true,
      width: "10rem",
      cell: (r) => (
        <div>
          <span className="text-purple-700 dark:text-purple-400">
            {t("tripExpenses.created_short")}: {r?.cr_by}
          </span>
          <br />
          <span className="text-green-700 dark:text-green-400">
            {t("tripExpenses.approved_short")}: {r?.app_by}
          </span>
        </div>
      ),
    },
  ].map((col) => ({ ...col, center: true }));

  const columns = COLUMNS;

  // ── group columns ──────────────────────────────────────────────────────────
  const groupColumns = useMemo(
    () =>
      [
        {
          name: t("tripExpenses.status_summary"),
          selector: (r) => r?.statusText,
          sortable: true,
          wrap: true,
          width: "14rem",
        },
        {
          name: t("tripExpenses.trip"),
          selector: (r) => r?.trip,
          sortable: true,
          wrap: true,
          width: "18rem",
        },
        {
          name: t("tripExpenses.expense_rows"),
          selector: (r) => r?.entries,
          sortable: true,
          width: "8rem",
        },
        {
          name: t("tripExpenses.date_range"),
          selector: (r) => r?.dateRange,
          sortable: true,
          wrap: true,
          width: "13rem",
        },
        {
          name: t("tripExpenses.driver"),
          selector: (r) => r?.employee,
          sortable: true,
          wrap: true,
          width: "13rem",
        },
        {
          name: t("tripExpenses.vehicle"),
          selector: (r) => r?.vehicle,
          sortable: true,
          wrap: true,
          width: "11rem",
        },
        {
          name: t("tripExpenses.expense_heads"),
          selector: (r) => r?.accountLedgerName,
          sortable: true,
          wrap: true,
          width: "18rem",
        },
        {
          name: t("tripExpenses.total_amount"),
          selector: (r) => r?.totalAmount,
          sortable: true,
          width: "10rem",
          format: (r) => Number(r?.totalAmount || 0).toFixed(2),
        },
      ].map((col) => ({ ...col, center: true })),
    [t],
  );

  // ── expanded row ───────────────────────────────────────────────────────────
  const ExpandedExpenseRows = ({ data: group }) => (
    <div className="p-4">
      <div className="mb-2 text-sm font-semibold">
        {group?.trip} — {t("tripExpenses.total_expense")}:{" "}
        {Number(group?.totalAmount || 0).toFixed(2)} | {t("tripExpenses.rows")}:{" "}
        {group?.entries}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] border-collapse text-xs">
          <thead>
            <tr>
              {[
                t("tripExpenses.status"),
                t("tripExpenses.id"),
                t("tripExpenses.date"),
                t("tripExpenses.expense_head"),
                t("tripExpenses.payment_method"),
                t("tripExpenses.payment_head"),
                t("tripExpenses.amount"),
                t("tripExpenses.voucher_no"),
                t("tripExpenses.driver"),
                t("tripExpenses.vehicle"),
                t("tripExpenses.note"),
              ].map((h) => (
                <th key={h} className="border border-slate-700 p-2">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(group?.expenses || []).map((row) => (
              <tr key={row?.id} className="text-center">
                <td className="border border-slate-700 p-2 capitalize">
                  {t(`tripExpenses.${row?.status?.status}`, {
                    defaultValue: row?.status?.status || "-",
                  })}
                </td>
                <td className="border border-slate-700 p-2">{row?.id}</td>
                <td className="border border-slate-700 p-2">
                  {row?.date ? dayjs(row.date).format("MMM D, YYYY") : "-"}
                </td>
                <td className="border border-slate-700 p-2">
                  {row?.accountLedgerName || "-"}
                </td>
                <td className="border border-slate-700 p-2">
                  {row?.payment_method || "-"}
                </td>
                <td className="border border-slate-700 p-2">
                  {row?.bank || row?.payableAccountLedgerName?.name || "-"}
                </td>
                <td className="border border-slate-700 p-2">
                  {Number(row?.amount || 0).toFixed(2)}
                </td>
                <td className="border border-slate-700 p-2">
                  {row?.voucher_number || "-"}
                </td>
                <td className="border border-slate-700 p-2">
                  {row?.employee || "-"}
                </td>
                <td className="border border-slate-700 p-2">
                  {row?.vehicle || "-"}
                </td>
                <td className="border border-slate-700 p-2">
                  {row?.note || "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // ── fetch ──────────────────────────────────────────────────────────────────
  async function getAll(
    tripId = "",
    headId = "",
    driverId = [], // string[]
    vehicleId = [], // string[]
    status = "",
    startDate = null,
    endDate = dayjs(),
    page = 1,
    limit = 200,
  ) {
    setGetLoading(true);
    setReloading(true);
    try {
      const startStr = startDate ? dayjs(startDate).format("YYYY-MM-DD") : "";
      const endStr = endDate ? dayjs(endDate).format("YYYY-MM-DD") : "";

      const data = await new TripExpenseService().getAll(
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

      setRes(data);
      setFpLedgers(data.data);
      setTotalRows(data.total);
      setStatusData(data?.statusData || []);
    } catch (err) {
      console.error(err);
    }
    setGetLoading(false);
    setReloading(false);
  }

  async function getSupplements() {
    try {
      const tripData = await new TripServices().getRawTrips();
      const hdData = await new AccountLedgerNameService().getAllExpenseNames();
      const empData = await new EmployeeService().getSalesEmpList();
      const vehData = await new TpVehiclesService().getAll();

      const tripList = Array.isArray(tripData)
        ? tripData
        : Array.isArray(tripData?.data)
          ? tripData.data
          : [];

      setTrips(
        tripList.map((t) => ({
          value: t?.id,
          label: `${t?.tripCode || ""} | ${t?.tripTitle || ""} | ${t?.vehicle?.tVehicleNo || "No Vehicle"}`,
        })),
      );
      setHeads((hdData ?? []).map((h) => ({ label: h?.name, value: h?.id })));
      setDrivers(
        (empData ?? []).map((e) => ({
          label: `${e?.employeeId}-${e?.employeeName}`,
          value: e?.employeeId,
        })),
      );
      setVehicles(
        (vehData?.data ?? []).map((v) => ({
          label: v?.tVehicleNo,
          value: v?.id,
        })),
      );
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    getAll("", "", [], [], "", null, dayjs(), 1, 200);
    getSupplements();
    dispatch(handleSidebarCollapsed(true));
    return () => dispatch(handleSidebarCollapsed(false));
  }, [dispatch]);

  // ── derived data ───────────────────────────────────────────────────────────
  const data = useMemo(
    () =>
      (fpledgers ?? []).map((fpl) => ({
        ...fpl,
        trip: `(${fpl?.trip?.trip_code})-${fpl?.trip?.tripTitle}`,
        accountLedgerName: fpl?.accountLedgerName?.name,
        bank: fpl?.bank?.shortName,
        vehicle: fpl?.vehicle?.tVehicleNo,
        employee: `${fpl?.employee?.employeeId} ${fpl?.employee?.employeeName}`,
        status: { id: fpl?.id, status: fpl?.status },
      })),
    [fpledgers],
  );

  const groupedData = useMemo(() => {
    const map = new Map();
    const toNum = (v) => Number(v || 0);

    (data || []).forEach((row) => {
      const key = row?.trip_id || row?.trip || `no-trip-${row?.id}`;

      if (!map.has(key)) {
        map.set(key, {
          id: key,
          trip_id: row?.trip_id,
          trip: row?.trip || "-",
          employee: row?.employee || "-",
          vehicle: row?.vehicle || "-",
          entries: 0,
          totalAmount: 0,
          expenseHeads: [],
          voucherNumbers: [],
          paymentMethods: [],
          paymentHeads: [],
          statuses: [],
          dates: [],
          expenses: [],
        });
      }

      const g = map.get(key);
      g.entries += 1;
      g.totalAmount += toNum(row?.amount);
      if (row?.accountLedgerName) g.expenseHeads.push(row.accountLedgerName);
      if (row?.voucher_number) g.voucherNumbers.push(row.voucher_number);
      if (row?.payment_method) g.paymentMethods.push(row.payment_method);
      if (row?.bank) g.paymentHeads.push(row.bank);
      if (row?.status?.status) g.statuses.push(row.status.status);
      if (row?.date) g.dates.push(row.date);
      g.expenses.push(row);
    });

    return Array.from(map.values()).map((g) => {
      const statusCount = g.statuses.reduce((acc, s) => {
        acc[s] = (acc[s] || 0) + 1;
        return acc;
      }, {});
      const sorted = [...g.dates].sort();
      return {
        ...g,
        accountLedgerName: [...new Set(g.expenseHeads)].join(", "),
        voucher_number: [...new Set(g.voucherNumbers)].join(", "),
        payment_method: [...new Set(g.paymentMethods)].join(", "),
        bank: [...new Set(g.paymentHeads)].join(", "),
        statusText:
          Object.entries(statusCount)
            .map(([s, c]) => `${s}: ${c}`)
            .join(", ") || "-",
        dateRange:
          sorted.length > 1
            ? `${dayjs(sorted[0]).format("MMM D, YYYY")} – ${dayjs(sorted[sorted.length - 1]).format("MMM D, YYYY")}`
            : sorted[0]
              ? dayjs(sorted[0]).format("MMM D, YYYY")
              : "-",
      };
    });
  }, [data]);

  // ── handlers ───────────────────────────────────────────────────────────────
  const handleSearch = () => {
    setCurrentPage(1);
    getAll(
      tripId(),
      headId(),
      driverIds(),
      vehicleIds(),
      filterStatus,
      start,
      end,
      1,
      rowsPerPage,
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
      currentPage,
      rowsPerPage,
    );
  };

  const handleResetFilters = () => {
    setFilterTrip(null);
    setFilterHead(null);
    setFilterDriver([]);
    setFilterVehicle([]);
    setFilterStatus("");
    setStart(null);
    setEnd(dayjs());
    setCurrentPage(1);
    setRowsPerPage(200);
    setTotalRows(0);
    getAll("", "", [], [], "", null, dayjs(), 1, 200);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    getAll(
      tripId(),
      headId(),
      driverIds(),
      vehicleIds(),
      filterStatus,
      start,
      end,
      page,
      rowsPerPage,
    );
  };

  const handleRowsPerPageChange = (newLimit, page) => {
    setRowsPerPage(newLimit);
    setCurrentPage(1);
    getAll(
      tripId(),
      headId(),
      driverIds(),
      vehicleIds(),
      filterStatus,
      start,
      end,
      1,
      newLimit,
    );
  };

  // ── print URL ──────────────────────────────────────────────────────────────
  const printUrl = new QSURL("/_print/trip-expense-print")
    .append("filterTrip", tripId() ?? "")
    .append("filterHead", headId() ?? "")
    .append("filterDriver", driverIds().length ? driverIds().join(",") : "")
    .append("filterVehicle", vehicleIds().length ? vehicleIds().join(",") : "")
    .append("filterStatus", filterStatus ?? "")
    .append("start", start ? dayjs(start).format("YYYY-MM-DD") : "")
    .append("end", end ? dayjs(end).format("YYYY-MM-DD") : "")
    .get();

  // ── render ─────────────────────────────────────────────────────────────────
  return (
    <div>
      <h4>{t("tripExpenses.search_title")}</h4>

      {/* Filters */}
      <div className="my-4 grid grid-cols-1 gap-2 rounded-xl border-[1px] border-primary-500 p-4 shadow-neutral-400 md:grid-cols-4">
        <div className="z-10">
          <label className="form-label">{t("tripExpenses.trip")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={trips}
            value={filterTrip}
            onChange={setFilterTrip}
            placeholder={t("tripExpenses.select_trip")}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("tripExpenses.expense_head")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={heads}
            value={filterHead}
            onChange={setFilterHead}
            placeholder={t("tripExpenses.select_expense_head")}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("tripExpenses.driver")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={drivers}
            value={filterDriver}
            onChange={setFilterDriver}
            isMulti
            placeholder={t("tripExpenses.select_driver")}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("tripExpenses.vehicle")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={vehicles}
            value={filterVehicle}
            onChange={setFilterVehicle}
            isMulti
            placeholder={t("tripExpenses.select_vehicle")}
          />
        </div>

        <Select
          label={t("tripExpenses.status")}
          placeholder={t("tripExpenses.select_status")}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          options={[
            { label: t("tripExpenses.authorized"), value: "authorized" },
            { label: t("tripExpenses.approved"), value: "approved" },
            { label: t("tripExpenses.declined"), value: "declined" },
            { label: t("tripExpenses.pending"), value: "pending" },
          ]}
          className="my-2"
        />

        <div>
          <label className="form-label">{t("tripExpenses.start_date")}</label>
          <Flatpickr
            value={start}
            className="form-control py-2"
            onChange={(date) => setStart(date?.[0] || null)}
          />
        </div>
        <div>
          <label className="form-label">{t("tripExpenses.end_date")}</label>
          <Flatpickr
            value={end}
            className="form-control py-2"
            onChange={(date) => setEnd(date?.[0] || null)}
          />
        </div>
        <div />

        <div className="mt-2 flex flex-wrap items-end gap-2">
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-bl focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
            isLoading={getLoading}
            disabled={getLoading}
            onClick={handleSearch}
          >
            {t("tripExpenses.search")}
          </Button>
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 via-purple-600 to-purple-700 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-br focus:outline-none focus:ring-4 focus:ring-purple-300 dark:focus:ring-purple-800"
            onClick={handleResetFilters}
          >
            <FiRotateCw className="text-base" /> {t("tripExpenses.reset")}
          </Button>
        </div>
      </div>

      {/* Print */}
      <div className="my-2 flex justify-end gap-4">
        <Renderer permissions={[permissions.tripExpense.print]}>
          <Link to={printUrl}>
            <Button
              text={t("tripExpenses.print")}
              icon="heroicons:printer"
              className="btn-sm bg-success-600"
              textColor="text-black"
            />
          </Link>
        </Renderer>
      </div>

      {/* Summary */}
      <div className="flex justify-between">
        <h2 className="mb-4 text-2xl font-semibold">
          {t("tripExpenses.title")}
        </h2>

        {reloading && <SpinnerSquare />}
        <div className="flex items-center gap-2 pr-0 md:pr-6">
          <p>
            {t("tripExpenses.total_amount")}: ৳{res?.totalAmount} |{" "}
          </p>
          <div className="flex-shrink-0">
            <StatusCountCards options={statusOptions} data={statusData} />
          </div>
          <ReloadButton reloading={reloading} onClick={handleReload} />
        </div>
      </div>

      {/* Table */}
      <Card>
        <ExportCSV data={groupedData} />
        <DataTable
          theme={darkMode ? "solarized" : "default"}
          title={t("tripExpenses.manage_title")}
          columns={groupColumns}
          fixedHeader
          fixedHeaderScrollHeight="800px"
          data={groupedData}
          customStyles={customStyles}
          pagination
          paginationServer
          paginationTotalRows={totalRows}
          paginationPerPage={rowsPerPage}
          paginationRowsPerPageOptions={[200, 400, 600, 800]}
          onChangeRowsPerPage={handleRowsPerPageChange}
          onChangePage={handlePageChange}
          paginationDefaultPage={currentPage}
          expandableRows
          expandableRowsComponent={ExpandedExpenseRows}
          noDataComponent={t("tripExpenses.no_records")}
          paginationComponentOptions={{
            rowsPerPageText: t("tripExpenses.rows_per_page"),
            rangeSeparatorText: t("tripExpenses.of"),
          }}
        />
      </Card>
    </div>
  );
};

export default TripExpenseIndex;
