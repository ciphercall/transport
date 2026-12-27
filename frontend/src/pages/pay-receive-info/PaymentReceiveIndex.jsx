// General imports
import React, { useState, useMemo, useEffect } from "react";
import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import Tooltip from "@/components/ui/Tooltip";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import Textinput from "@/components/ui/Textinput";
import Fileinput from "@/components/ui/Fileinput";
import Checkbox from "@/components/ui/Checkbox";
import Loading from "@/components/Loading";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import ReactSelect from "react-select";
import Flatpickr from "react-flatpickr";
import { toast } from "react-toastify";
import Select2 from "react-select";
import EffectModal from "@/components/ui/EffectModal";
import { Link } from "react-router-dom";
// New data table
import DataTable from "react-data-table-component";
import { useSelector } from "react-redux";
// For custom dark theme
import initTheme from "@/components/ui/data-table-component/CustomTheme";
//  for CSV
import ExportCSV from "@/components/ui/data-table-component/ExportCSV";
// for custom styles
import customStyles from "@/components/ui/data-table-component/CustomStyles";
import PaymentInvoiceData from "@/components/encaps/payment-receives/payment-receive/PaymentInvoiceData";
import PaymentInvoiceTable from "@/components/encaps/payment-receives/payment-receive/PaymentInvoiceTable";

// Services
import PaymentReceiveInfoService from "@/services/PaymentReceiveInfoService";
import CompanyService from "@/services/CompanyService";
import DealerService from "@/services/DealerService";
import BankListService from "@/services/BankListService";

// specific components
import DeletePaymentReceiveDialog from "@/components/encaps/payment-receives/DeletePaymentReceiveDialog";
import UpdatePaymentReceiveStatus from "@/components/encaps/payment-receives/UpdatePaymentReceiveStatus";
import { FiRotateCw } from "react-icons/fi";
import { FaEdit, FaEye } from "react-icons/fa";
import useWidth from "@/hooks/useWidth";

import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import dayjs from "dayjs";
import QSURL from "@/services/QSURL";

// Redux
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import PaymentTypeService from "@/services/PaymentTypeService";
import { paymentModeMapping } from "@/util/data";
import { useTranslation } from "react-i18next";

const PaymentReceiveIndex = () => {
  const { t, i18n } = useTranslation("translation", { keyPrefix: "paymentReceivePage" });
  const [selectedIds, setSelectedIds] = useState([]);
  const [toggleCleared, setToggleCleared] = useState(false); // State to manage clearing selected rows
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(100);
  const [totalRows, setTotalRows] = useState(0);

  // Handle selected rows
  const handleSelectedRowsChange = (state) => {
    const ids = state.selectedRows.map((row) => row.id);
    setSelectedIds(ids);
  };

  const handleStatusChange = (e) => {
    setStatus(e.target.value); // Set status from event target value
  };

  const handleMultiStatusUpdate = async () => {
    if (!status || selectedIds.length === 0) {
      toast.error(t("messages.selectRecordStatus"));
      return;
    }
    try {
      setLoading(true);
      const payload = {
        status,
        ids: selectedIds,
      };
      // Use the service class method instead of directly using axios
      const paymentReceiveInfoService = new PaymentReceiveInfoService();
      const response =
        await paymentReceiveInfoService.updateMultiStatus(payload);
      toast.success(t("messages.statusesUpdated"));
      setSelectedIds([]); // Clear selected rows in UI
      setToggleCleared(!toggleCleared); // Additional toggle to force DataTable to clear selected rows
      setStatus(""); // Reset status input
      await getAll(); // Refresh table data after the update
      setLoading(false);
    } catch (error) {
      toast.error(`${t("messages.statusUpdateError")} ${error.message}`);
      setLoading(false);
    }
  };
  // Columns for showing data
  const COLUMNS = [
    {
      name: t("columns.status"),
      selector: (row) => row?.status,
      cell: (row) => {
        //  PaymentReceive details
        const [details, setDetails] = useState(null);

        // Get details
        async function getOne(id) {
          try {
            const data = await new PaymentReceiveInfoService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }
        return (
          <Renderer
            permissions={[permissions.prInfo.approved]}
            status={
              row.status.status === 0
                ? t("statuses.pending")
                : row.status.status === 1
                  ? t("statuses.approved")
                  : t("statuses.rejected")
            }
          >
            <UpdatePaymentReceiveStatus
              onOpen={() => {}}
              label={
                row.status.status === 0
                  ? t("statuses.pending")
                  : row.status.status === 1
                    ? t("statuses.approved")
                    : t("statuses.rejected")
              }
              details={{
                id: row.id,
                status: row.status.status,
              }}
              onSuccess={getAll}
            />
          </Renderer>
        );
      },
    },

    {
      name: t("columns.id"),
      selector: (row) => row?.id,
      sortable: true,
      width: "3rem",
    },
    // {
    //   name: 'Voucher No',
    //   selector: (row) => row?.voucherNo,
    //   sortable: true,
    //   wrap: true,
    //   width: '9rem',
    // },
    {
      name: t("columns.voucher"),
      cell: (row) => (
        <div>
          {/* voucher No */}
          <span className="text-xs font-semibold text-green-600 dark:text-green-400">
            {t("labels.voucherNo")}: {row?.voucherNo || t("notAvailable")}
          </span>
          <br />
          {/* Check Date */}
          <span className="text-xs">
            {t("labels.voucherDate")}: {" "}
            {row?.recDate && dayjs(row.recDate).isValid()
              ? dayjs(row.recDate).format("MMMM D, YYYY")
              : t("notAvailable")}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("columns.companyPaymentFor"),
      cell: (row) => (
        <div>
          <span className="text-xs text-blue-600 dark:text-blue-400">
            {t("labels.company")}: {row?.company}
          </span>
          <br />
          <span className="text-xs">{t("labels.paymentFor")}: {row?.pFor}</span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "10.5rem",
    },
    // {
    //   name: 'Company',
    //   selector: (row) => row?.company,
    //   sortable: true,
    //   width: '9rem',
    //   wrap: true,
    // },
    // {
    //   name: 'P For',
    //   selector: (row) => row?.pFor,
    //   sortable: true,
    //   width: '9rem',
    //   wrap: true,
    // },
    {
      name: t("columns.dealer"),
      selector: (row) => row?.dealer,
      sortable: true,
      width: "9rem",
      wrap: true,
    },
    {
      name: t("columns.bank"),
      selector: (row) => row?.bank,
      sortable: true,
      width: "10rem",
      wrap: true,
    },
    {
      name: t("columns.amount"),
      selector: (row) => row?.amount,
      sortable: true,
      width: "8.5rem",
      wrap: true,
    },
    // {
    //   name: 'Voucher Date',
    //   selector: (row) => row?.recDate,
    //   sortable: true,
    //   format: (row) => dayjs(row?.recDate)?.format('MMMM D, YYYY'),
    //   wrap: true,
    //   width: '9rem',
    // },
    {
      name: t("columns.transactionDetails"),
      cell: (row) => (
        <div>
          <span className="text-blue-600 dark:text-blue-400">
            {t("labels.receiveType")}: {row?.recType}
          </span>
          <br />
          <span className="text-green-700 dark:text-green-400">
            {t("labels.paymentMode")}: {row?.paymentMode}
          </span>
          <br />
          <span className="text-xs text-gray-800 dark:text-gray-200">
            {t("labels.invoiceType")}: {row.invoiceType}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "10.5rem",
    },
    {
      name: t("columns.paymentInfo"),
      cell: (row) => (
        <div>
          {/* Transaction No */}
          <span className="text-xs">{t("labels.transactionNo")}: {row?.trxId || t("notAvailable")}</span>
          <br />
          {/* Reference */}
          <span className="text-xs">{t("labels.reference")}: {row?.ref || t("notAvailable")}</span>
          <br />
          {/* Check No */}
          <span className="text-xs">{t("labels.chequeNo")}: {row?.checkNo || t("notAvailable")}</span>
          <br />
          {/* Check Date */}
          <span className="text-xs">
            {t("labels.date")}: {" "}
            {row?.checkDate && dayjs(row.checkDate).isValid()
              ? dayjs(row.checkDate).format("MMMM D, YYYY")
              : t("notAvailable")}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "10.5rem",
    },

    {
      name: t("columns.note"),
      selector: (row) => row?.note,
      sortable: true,
      wrap: true,
    },
    {
      name: t("columns.authBy"),
      cell: (row) => (
        <div>
          <span className="text-purple-700 dark:text-purple-400">
            C: {row?.createdBy}
          </span>
          <br />
          <span className="text-green-700 dark:text-green-400">
            A: {row?.appBy}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("columns.action"),
      selector: (row) => row?.action, // Action is id
      cell: (row) => {
        const [details, setDetails] = useState(null);

        const { id } = row;

        async function getOne(id) {
          try {
            const data = await new PaymentReceiveInfoService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }
        return (
          <div className="flex space-x-3 rtl:space-x-reverse">
            <Renderer permissions={[permissions.prInfo.read]}>
              <Link to={`/details-pr-info/${row?.action}`}>
                <Tooltip
                  content={t("actions.view")}
                  className="max-w-5xl"
                  placement="top"
                  arrow
                  animation="shift-away"
                  theme="success"
                >
                  <button
                    type="button"
                    className={`action-btn bg-success-600 p-0.5 text-white`}
                  >
                    <FaEye color="white" size={15} />
                  </button>
                </Tooltip>
              </Link>
            </Renderer>
            <Renderer permissions={[permissions.prInfo.update]}>
              <Link to={`/update-pr-info/${row?.action}`}>
                <Tooltip
                  content={t("actions.update")}
                  placement="top"
                  arrow
                  animation="shift-away"
                  theme="warning"
                >
                  <button
                    type="button"
                    className={`action-btn bg-warning-600 p-0.5`}
                  >
                    <FaEdit size={14} color="white" />
                  </button>
                </Tooltip>
              </Link>
            </Renderer>
            <Renderer permissions={[permissions.prInfo.delete]}>
              <DeletePaymentReceiveDialog
                id={row?.action}
                onSuccess={getAll}
                name={""}
              />
            </Renderer>
          </div>
        );
      },
    },
  ]?.map((item) => ({ ...item, center: true }));

  const columns = useMemo(() => COLUMNS, [i18n.resolvedLanguage]);

  // payment receive info list
  const [prinfos, setPaymentReceiveInfos] = useState([]);

  const [totalItems, setTotalItems] = useState(0);

  const [getLoading, setGetLoading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  //console.log('prinfos', prinfos);

  //  Call init theme like this
  initTheme();

  // Supplementary form states
  const [companies, setCompanies] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [banks, setBanks] = useState([]);
  const [paymentfors, setPaymentFors] = useState(null);

  async function getAll(
    filterPrInfoId,
    filterDealer,
    filterCompany,
    filterPaymentFor,
    filterBank,
    filterStatus,
    start,
    end,
    page = currentPage,
    limit = rowsPerPage,
  ) {
    setGetLoading(true);
    try {
      start = start ? dayjs(start).format("YYYY-MM-DD") : "";
      end = dayjs(end).format("YYYY-MM-DD");
      const data = await new PaymentReceiveInfoService().getAll(
        filterPrInfoId,
        filterDealer,
        filterCompany,
        filterPaymentFor,
        filterBank,
        filterStatus,
        start,
        end,
        page,
        limit,
      );
      console.log("Fetched data sector and date:", data);
      //setPaymentReceiveInfos(data);
      setPaymentReceiveInfos(data.mergedData);
      setTotalItems(data.total);
      setTotalRows(data.total); // Set total rows for pagination
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
    getAll(
      filterPrInfoId,
      filterDealer?.value,
      filterCompany?.value,
      filterPaymentFor?.value,
      filterBank?.value,
      filterStatus,
      start,
      end,
      page,
      rowsPerPage,
    );
  };

  // Handle rows per page change
  const handleRowsPerPageChange = (newRowsPerPage, page) => {
    setRowsPerPage(newRowsPerPage);
    setCurrentPage(1); // Reset to first page when changing rows per page
    getAll(
      filterPrInfoId,
      filterDealer?.value,
      filterCompany?.value,
      filterPaymentFor?.value,
      filterBank?.value,
      filterStatus,
      start,
      end,
      1, // Always go to first page when changing rows per page
      newRowsPerPage,
    );
  };

  // Helper data
  async function getSupplements() {
    try {
      const comData = await new CompanyService().getAll();
      const dealData = await new DealerService().getDealList();
      const bankData = await new BankListService().getBankList();
      const payData = await new PaymentTypeService().getAll();

      const coms = comData?.map((com) => ({
        label: (i18n.resolvedLanguage === "bn" ? com?.nameBn : com?.nameEn) || com?.nameEn,
        value: com?.id,
      }));

      const deals = dealData?.map((del) => ({
        label: `${del?.tradeName} (${del?.dealerCode})`,
        value: del?.id,
      }));

      const bans = bankData?.map((ban) => ({
        //label: ban?.bankName,
        label: ban?.shortName,
        value: ban?.id,
      }));

      const pays = payData?.map((pay) => ({
        label: pay?.name,
        value: pay?.id,
      }));

      setCompanies(coms);
      setDealers(deals);
      setBanks(bans);
      setPaymentFors(pays);
    } catch (err) {
      console.log(err);
    }
  }

  // Runs once, to get data
  useEffect(() => {
    getAll();
    getSupplements();
    dispatch(handleSidebarCollapsed(true));
    // Detect dark mode based on a CSS class or theme setting
    setIsDarkMode(
      window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches,
    );
    return () => {
      dispatch(handleSidebarCollapsed(false));
    };
  }, []);

  const data = useMemo(
    () =>
      prinfos?.map((pri) => ({
        ...pri,
        company: (i18n.resolvedLanguage === "bn" ? pri?.company?.nameBn : pri?.company?.nameEn) || pri?.company?.nameEn || t("notAvailable"),
        dealer: `${pri?.dealer?.tradeName || "N/A"} (${
          pri?.dealer?.dealerCode || "N/A"
        })`,
        // bank: `${pri?.bank?.bankName}`,
        bank: `${pri?.bank?.shortName}`,
        // bank: `${pri?.bank?.bankName} (${pri?.bank?.accountNo})`,
        pFor: pri?.pFor?.name || "N/A",
        paymentMode: paymentModeMapping[pri.paymentMode] || "Unknown",
        action: pri?.id,
        status: {
          id: pri?.id,
          status: pri?.status,
        },
      })),
    [prinfos],
  );

  //Filtering state
  const [filterPrInfoId, setFilterPrInfoId] = useState("");
  const [filterDealer, setFilterDealer] = useState(null);
  const [filterCompany, setFilterCompany] = useState(null);
  const [filterPaymentFor, setFilterPaymentFor] = useState(null);
  const [filterBank, setFilterBank] = useState(null);
  const [filterStatus, setFilterStatus] = useState("");
  const [start, setStart] = useState(null);
  const [end, setEnd] = useState(dayjs());

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [status, setStatus] = useState("");
  const [details, setDetails] = useState(null); // State to store sales order details

  // UX state, for alerts and others
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});

  const statusOptions = [
    { label: t("statuses.pending"), value: 0 },
    { label: t("statuses.approved"), value: 1 },
    { label: t("statuses.rejected"), value: 2 },
  ];

  const handleResetFilters = () => {
    // Clear all filter states
    setFilterPrInfoId("");
    setFilterDealer(null);
    setFilterCompany(null);
    setFilterPaymentFor(null);
    setFilterBank(null);
    setFilterStatus("");
    setStart(null);
    setEnd(dayjs());

    // Reset pagination and fetch all data
    setPagination({
      first: 0,
      rows: 100,
      page: 0,
      totalRecords: 0,
    });
  };
  return (
    <div>
      <h4>{t("searchTitle")}</h4>
      <div className="my-4 grid grid-cols-1 gap-2 rounded-xl border-[1px] border-primary-500 p-4 shadow-neutral-400 md:grid-cols-4">
        <Textinput
          label={t("fields.voucherNo")}
          type="text"
          placeholder={t("fields.voucherNo")}
          value={filterPrInfoId}
          onChange={(e) => setFilterPrInfoId(e.target.value)}
        />
        <div className="z-10">
          <label className="form-label">{t("fields.dealer")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            placeholder={t("placeholders.select")}
            options={dealers}
            value={filterDealer}
            onChange={setFilterDealer}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("fields.company")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            placeholder={t("placeholders.select")}
            options={companies}
            value={filterCompany}
            onChange={setFilterCompany}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("fields.paymentFor")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            placeholder={t("placeholders.select")}
            options={paymentfors}
            value={filterPaymentFor}
            onChange={setFilterPaymentFor}
          />
        </div>

        <div className="z-10">
          <label className="form-label">{t("fields.paymentType")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            placeholder={t("placeholders.select")}
            options={banks}
            value={filterBank}
            onChange={setFilterBank}
          />
        </div>
        <Select
          label={t("fields.status")}
          placeholder={t("placeholders.select")}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          options={[
            { label: t("statuses.pending"), value: 0 },
            { label: t("statuses.approved"), value: 1 },
            { label: t("statuses.rejected"), value: 2 },
          ]}
          className="my-2"
        />
        <div className="">
          <label className="form-label">{t("fields.startDate")}</label>
          <Flatpickr
            value={start}
            className="form-control py-2"
            onChange={(date) => setStart(date)}
          />
        </div>
        <div className="">
          <label className="form-label">{t("fields.endDate")}</label>
          <Flatpickr
            value={end}
            className="form-control py-2"
            onChange={(date) => setEnd(date)}
          />
        </div>
        {/* <div></div> */}
        <div className="mt-2 flex flex-wrap items-end gap-2">
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-bl focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
            isLoading={getLoading}
            disabled={getLoading}
            onClick={() => {
              getAll(
                filterPrInfoId,
                filterDealer?.value,
                filterCompany?.value,
                filterPaymentFor?.value,
                filterBank?.value,
                filterStatus,
                start,
                end,
              );
              setHasSearched(true);
            }}
          >
            {t("actions.search")}
          </Button>
          {/* Reset Button */}
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 via-purple-600 to-purple-700 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-br focus:outline-none focus:ring-4 focus:ring-purple-300 dark:focus:ring-purple-800"
            onClick={handleResetFilters}
          >
            <FiRotateCw className="text-base" />
            {t("actions.reset")}
          </Button>
        </div>
      </div>
      <div className="my-2 flex justify-end gap-4">
        <Renderer permissions={[permissions.prInfo.print]}>
          <Link
            to={new QSURL("/_print/pr-info-print")
              .append("filterPrInfoId", filterPrInfoId)
              .append("filterDealer", filterDealer?.value)
              .append("filterCompany", filterCompany?.value)
              .append("filterPaymentFor", filterPaymentFor?.value)
              .append("filterBank", filterBank?.value)
              .append("filterStatus", filterStatus)
              .append("start", start ? dayjs(start).format("YYYY-MM-DD") : "")
              .append("end", end ? dayjs(end).format("YYYY-MM-DD") : "")
              .get()}
          >
            <Button
              text={t("actions.print")}
              icon={"heroicons:printer"}
              className="btn-sm bg-success-600"
              textColor="text-black"
            />
          </Link>
        </Renderer>
        <Renderer permissions={[permissions.prInfo.create]}>
          <Link to="/pr-info-create">
            <Button
              text={t("actions.add")}
              icon={"heroicons:plus"}
              className="btn-sm bg-primary-500"
            />
          </Link>
        </Renderer>
      </div>
      {getLoading ? (
        <Loading />
      ) : (
        <Card>
          <ExportCSV data={prinfos} />
          <Renderer permissions={[permissions.prInfo.status]}>
            {selectedIds.length > 0 && (
              <div className="float-right mb-4 flex items-center">
                <div className="mr-4">
                  <h6 className="font-semibold">{t("bulk.title")}</h6>
                  <Select
                    value={status}
                    onChange={handleStatusChange}
                    options={statusOptions}
                    placeholder={t("bulk.selectOption")}
                    className="block w-full rounded-lg border border-blue-600 p-2.5 text-sm text-gray-900 ring-blue-500 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
                  />
                </div>
                <Button
                  text={loading ? t("bulk.updating") : t("bulk.updateStatus")}
                  onClick={handleMultiStatusUpdate}
                  className="mt-67 rounded bg-green-600 px-2 py-1 text-white"
                  disabled={loading}
                />
              </div>
            )}
          </Renderer>
          <DataTable
            // Must use the name solarzied
            theme={darkMode ? "solarized" : "default"}
            title={t("manageTitle")}
            columns={columns}
            // These two lines for fixed header and scroll size

            fixedHeader
            fixedHeaderScrollHeight="800px"
            data={data}
            noDataComponent={t("noData")}
            // custom styles, imported above
            customStyles={customStyles}
            pagination
            paginationServer // Enable server-side pagination
            paginationTotalRows={totalRows} // Total rows from backend
            paginationDefaultPage={currentPage} // Current page
            paginationPerPage={rowsPerPage} // Rows per page
            paginationRowsPerPageOptions={[100, 150, 200]} // Rows per page options
            onChangePage={handlePageChange} // Handle page change
            onChangeRowsPerPage={handleRowsPerPageChange} // Handle rows per page change
            selectableRows
            onSelectedRowsChange={handleSelectedRowsChange}
            clearSelectedRows={toggleCleared} // Clear selected rows after update
          />
        </Card>
      )}
    </div>
  );
};
export default PaymentReceiveIndex;
