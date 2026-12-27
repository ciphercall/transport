import React, { useState, useMemo, useEffect } from "react";
import Card from "@/components/ui/Card";
import Textinput from "@/components/ui/Textinput";
import Textarea from "@/components/ui/Textarea";
// Redux
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import CompanyService from "@/services/CompanyService";
import JournalEntryService from "@/services/JournalEntryService";
import { toast } from "react-toastify";
import AccountSubGroupService from "@/services/AccountSubGroupService";
import AccountLedgerNameService from "@/services/AccountLedgerNameService";
import { Link, useNavigate } from "react-router-dom";
import Button from "@/components/ui/Button";
// specific components
import DeleteJournalEntryDialog from "@/components/encaps/journal-entries/DeleteJournalEntryDialog";
import UpdateJournalEntryStatus from "@/components/encaps/journal-entries/UpdateJournalEntryStatus";
import ReactSelect from "react-select";
import Flatpickr from "react-flatpickr";
//react prime table
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { FaEdit, FaEye } from "react-icons/fa";
import { InputText } from "primereact/inputtext";
import useWidth from "@/hooks/useWidth";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import dayjs from "dayjs";
import QSURL from "@/services/QSURL";
// New data table
//import DataTable from 'react-data-table-component';
import { useSelector } from "react-redux";
// For custom dark theme
import initTheme from "@/components/ui/data-table-component/CustomTheme";
//  for CSV
import ExportCSV from "@/components/ui/data-table-component/ExportCSV";
// for custom styles
import customStyles from "@/components/ui/data-table-component/CustomStyles";
// Services
import Loading from "@/components/Loading";
import Tooltip from "@/components/ui/Tooltip";
import Select from "@/components/ui/Select";
import { FiRotateCw } from "react-icons/fi";
import { useTranslation } from "react-i18next";

const JournalEntryIndex = () => {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "journalEntryPage",
  });
  const { width } = useWidth();

  // payment receive info list
  const [entries, setEntries] = useState([]);

  const [getLoading, setGetLoading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);
  const [expandedRows, setExpandedRows] = useState(null);

  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  console.log("entries", entries);

  //  Call init theme like this
  initTheme();

  // Supplementary form states
  const [companies, setCompanies] = useState([]);
  //AccountLedgerName
  const [debitHeads, setDebitHeads] = useState([]);
  const [creditHeads, setCreditHeads] = useState([]);
  //AccountSubGroup
  const [debitSubGroups, setDebitSubGroups] = useState([]);
  const [creditSubGroups, setCreditSubGroups] = useState([]);

  const [details, setDetails] = useState(null);

  // Async function to fetch sales return details
  async function getOne(id) {
    try {
      const data = await new JournalEntryService().getOne(id);
      setDetails(data);
    } catch (err) {
      console.log(err);
    }
  }

  async function getAll(
    filterJrEntryId,
    filterCompany,
    filterDebitHead,
    filterCreditHead,
    filterStatus,
    start,
    end,
  ) {
    setGetLoading(true);
    try {
      start = start ? dayjs(start).format("YYYY-MM-DD") : "";
      end = dayjs(end).format("YYYY-MM-DD");
      const data = await new JournalEntryService().getAll(
        filterJrEntryId,
        filterCompany,
        filterDebitHead,
        filterCreditHead,
        filterStatus,
        start,
        end,
      );
      setEntries(data);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }

  // Helper data
  async function getSupplements() {
    try {
      const comData = await new CompanyService().getAll();
      const headData = await new AccountLedgerNameService().getAll();
      const subGroupData = await new AccountSubGroupService().getAll();
      const cHeadData = await new AccountLedgerNameService().getAll();

      const coms = comData?.map((com) => ({
        label: com?.nameEn,
        value: com?.id,
      }));

      const ahds = headData?.map((ahd) => ({
        label: ahd?.name,
        value: ahd?.id,
      }));

      const chds = cHeadData?.map((chd) => ({
        label: chd?.name,
        value: chd?.id,
      }));

      const subgrus = subGroupData?.map((asg) => ({
        label: asg?.name,
        value: asg?.id,
      }));
      setCompanies(coms);
      setDebitHeads(ahds);
      setCreditHeads(ahds);
      setDebitSubGroups(subgrus);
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
  }, [dispatch]);

  const data = useMemo(
    () =>
      entries?.map((jre) => ({
        ...jre,
        company:
          (i18n.resolvedLanguage === "bn"
            ? jre?.company?.nameBn
            : jre?.company?.nameEn) ||
          jre?.company?.nameEn ||
          t("notAvailable"),
        debitHead: jre?.debitHead?.name,
        debitSubGroup: jre?.debitSubGroup?.name,
        creditHead: jre?.creditHead?.name,
        creditSubGroup: jre?.creditSubGroup?.name,
        action: jre?.id,
        status: {
          id: jre?.id,
          status: jre?.status,
        },
      })),
    [entries, i18n.resolvedLanguage, t],
  );

  console.log("data", data);

  //Filtering state
  const [filterJrEntryId, setFilterJrEntryId] = useState("");
  const [filterCompany, setFilterCompany] = useState(null);
  const [filterDebitHead, setFilterDebitHead] = useState(null);
  const [filterCreditHead, setFilterCreditHead] = useState(null);
  const [filterStatus, setFilterStatus] = useState("");
  const [start, setStart] = useState(null);
  const [end, setEnd] = useState(dayjs());

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);

  // UX state, for alerts and others
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});

  //prime react table
  const switchTheme = (theme) => {
    // Remove any existing theme
    const existingThemeLink = document.getElementById("theme-link");
    if (existingThemeLink) {
      existingThemeLink.remove();
    }

    // Create new link element for the theme
    const link = document.createElement("link");
    link.id = "theme-link";
    link.rel = "stylesheet";
    link.href = theme;
    document.head.appendChild(link); // Append new theme link to the document head
  };

  useEffect(() => {
    if (darkMode) {
      switchTheme(
        "https://cdn.jsdelivr.net/npm/primereact/resources/themes/lara-dark-indigo/theme.css",
      );
    } else {
      switchTheme(
        "https://cdn.jsdelivr.net/npm/primereact/resources/themes/lara-light-indigo/theme.css",
      );
    }
  }, [darkMode]);

  const handleResetFilters = () => {
    // Clear all filter states
    setFilterJrEntryId("");
    setFilterCompany(null);
    setFilterDebitHead(null);
    setFilterCreditHead(null);
    setFilterStatus("");
    setStart(null);
    setEnd(dayjs());

    getAll("", null, null, null, "", null, dayjs());
  };
  return (
    <div>
      <h4>{t("title")}</h4>
      <div className="my-4 grid grid-cols-1 gap-2 rounded-xl border-[1px] border-primary-500 p-4 shadow-neutral-400 md:grid-cols-4">
        <Textinput
          label={t("filters.journalNo")}
          type="text"
          placeholder={t("filters.journalNo")}
          value={filterJrEntryId}
          onChange={(e) => setFilterJrEntryId(e.target.value)}
        />
        <div className="z-10">
          <label className="form-label">{t("filters.company")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={companies}
            value={filterCompany}
            onChange={setFilterCompany}
            placeholder={t("select")}
            noOptionsMessage={() => t("noOptions")}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("filters.debitHead")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={debitHeads}
            value={filterDebitHead}
            onChange={setFilterDebitHead}
            placeholder={t("select")}
            noOptionsMessage={() => t("noOptions")}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("filters.creditHead")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={creditHeads}
            value={filterCreditHead}
            onChange={setFilterCreditHead}
            placeholder={t("select")}
            noOptionsMessage={() => t("noOptions")}
          />
        </div>
        <Select
          label={t("filters.status")}
          placeholder={t("select")}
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
          <label className="form-label">{t("filters.startDate")}</label>
          <Flatpickr
            value={start}
            className="form-control py-2"
            onChange={(date) => setStart(date)}
          />
        </div>
        <div className="">
          <label className="form-label">{t("filters.endDate")}</label>
          <Flatpickr
            value={end}
            className="form-control py-2"
            onChange={(date) => setEnd(date)}
          />
        </div>
        <div></div>
        {/* <div></div> */}
        <div className="mt-2 flex flex-wrap items-end gap-2">
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-bl focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
            isLoading={getLoading}
            disabled={getLoading}
            onClick={() =>
              getAll(
                filterJrEntryId,
                filterCompany?.value,
                filterDebitHead?.value,
                filterCreditHead?.value,
                filterStatus,
                start,
                end,
              )
            }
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
        <Renderer permissions={[permissions.jEntry.print]}>
          <Link
            to={new QSURL("/_print/j-entry-print")
              .append("filterJrEntryId", filterJrEntryId)
              .append("filterCompany", filterCompany?.value)
              .append("filterDebitHead", filterDebitHead?.value)
              .append("filterCreditHead", filterCreditHead?.value)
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
        <Renderer permissions={[permissions.jEntry.create]}>
          <Link to="/j-entries-create">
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
          <ExportCSV data={entries} />
          <DataTable
            value={data}
            showGridlines
            stripedRows
            size="small"
            tableStyle={{ minWidth: "50rem" }}
            paginator
            rows={25}
            className={`custom-table text-sm`}
            rowsPerPageOptions={[25, 50, 75, 100]}
            scrollable // Enable scrollable for non-frozen columns
            dataKey="id"
            editMode="cell"
          >
            <Column
              header={t("columns.status")}
              className="min-w-32 border border-gray-300"
              body={(rowData) => (
                <Renderer permissions={[permissions.jEntry.approved]}>
                  <UpdateJournalEntryStatus
                    onOpen={() => {}}
                    label={
                      rowData.status.status == 0
                        ? t("statuses.pending")
                        : rowData.status.status == 1
                          ? t("statuses.approved")
                          : t("statuses.rejected")
                    }
                    details={{ id: rowData.id, status: rowData.status.status }}
                    onSuccess={getAll}
                  />
                </Renderer>
              )}
              footer={t("columns.status")}
              footerClassName="border-0 text-center"
            />
            {/* Frozen Columns start */}
            <Column
              field="id"
              header={t("columns.id")}
              sortable
              className="min-w-16 border border-gray-300" // Added border classes
              footer={t("columns.id")}
              frozen={width > 768} // Mark the column as frozen
              footerClassName="border-0 text-center"
            />

            <Column
              field="voucherNo"
              header={t("columns.voucherNo")}
              sortable
              className="min-w-28 border border-gray-300"
              frozen={width > 768} // Mark the column as frozen
              footer={t("columns.voucherNo")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="company"
              header={t("columns.company")}
              sortable
              className="min-w-28 border border-gray-300"
              // frozen={width > 768} // Mark the column as frozen
              footer={t("columns.company")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="debitSubGroup"
              header={t("columns.debitSubGroup")}
              sortable
              className="min-w-40 border border-gray-300"
              footer={t("columns.debitSubGroup")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="debitHead"
              header={t("columns.debitLedger")}
              sortable
              className="min-w-40 border border-gray-300"
              footer={t("columns.debitLedger")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="creditSubGroup"
              header={t("columns.creditSubGroup")}
              sortable
              className="min-w-40 border border-gray-300"
              footer={t("columns.creditSubGroup")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="creditHead"
              header={t("columns.creditLedger")}
              sortable
              className="min-w-40 border border-gray-300"
              footer={t("columns.creditLedger")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="debit"
              header={t("columns.amount")}
              sortable
              className="min-w-28 border border-gray-300"
              footer={t("columns.amount")}
              footerClassName="border-0 text-center"
            />
            {/* <Column
              field="credit"
              header="Credit"
              sortable
              className="min-w-20 border border-gray-300"
              footer="Credit"
              footerClassName="border-0 text-center"
            /> */}
            <Column
              field="voucherDate"
              header={t("columns.voucherDate")}
              sortable
              className="min-w-40 border border-gray-300"
              body={(rowData) =>
                rowData?.voucherDate && dayjs(rowData.voucherDate).isValid()
                  ? dayjs(rowData.voucherDate).format("DD/MM/YYYY")
                  : t("notAvailable")
              }
              footer={t("columns.voucherDate")}
              footerClassName="border-0 text-center"
            />
            {/* <Column
              field="approvedDate"
              header="Approve Date"
              sortable
              className="min-w-40 border border-gray-300"
              body={(rowData) =>
                rowData?.approvedDate && dayjs(rowData.approvedDate).isValid()
                  ? dayjs(rowData.approvedDate).format("MMMM D, YYYY")
                  : "N/A"
              }
              footer="Approve Date"
              footerClassName="border-0 text-center"
            /> */}
            <Column
              header={t("columns.transactionAndReference")}
              sortable
              className="min-w-40 border border-gray-300"
              body={(rowData) => (
                <div>
                  <span>
                    {t("columns.transaction")}: {rowData?.trxId || t("notAvailable")}
                  </span>
                  <br />
                  <span>
                    {t("columns.reference")}: {rowData?.ref || t("notAvailable")}
                  </span>
                </div>
              )}
              footer={t("columns.transactionAndReference")}
              footerClassName="border-0 text-center"
            />
            {/* <Column
              field='trxId'
              header='Transaction No'
              sortable
              className='min-w-40 border border-gray-300'
              body={(rowData) => rowData?.trxId || 'N/A'}
              footer='Transaction No'
              footerClassName='border-0 text-center'
            /> */}
            {/* <Column
              field='ref'
              header='Ref'
              sortable
              className='min-w-40 border border-gray-300'
              body={(rowData) => rowData?.ref || 'N/A'}
              footer='Ref'
              footerClassName='border-0 text-center'
            /> */}
            <Column
              header={t("columns.chequeNoAndDate")}
              className="min-w-40 border border-gray-300 font-semibold"
              body={(rowData) => (
                <div>
                  <span>
                    {t("columns.chequeNo")}: {rowData?.checkNo || t("notAvailable")}
                  </span>
                  <br />
                  <span>
                    {t("columns.chequeDate")}: {" "}
                    {rowData?.checkDate && dayjs(rowData.checkDate).isValid()
                      ? dayjs(rowData.checkDate).format("DD/MM/YYYY")
                      : t("notAvailable")}
                  </span>
                </div>
              )}
              footer={t("columns.chequeNoAndDate")}
              footerClassName="border-0 text-center"
            />

            {/* <Column
              field='checkNo'
              header='Check No'
              sortable
              className='min-w-40 border border-gray-300'
              body={(rowData) => rowData?.checkNo || 'N/A'}
              footer='Check No'
              footerClassName='border-0 text-center'
            />
            <Column
              field='checkDate'
              header='Check Date'
              sortable
              className='min-w-40 border border-gray-300'
              body={(rowData) =>
                rowData?.checkDate && dayjs(rowData.checkDate).isValid()
                  ? dayjs(rowData.checkDate).format('MMMM D, YYYY')
                  : 'N/A'
              }
              footer='Check Date'
              footerClassName='border-0 text-center'
            /> */}
            <Column
              field="note"
              header={t("columns.note")}
              className="min-w-40 border border-gray-300"
              footer={t("columns.note")}
              footerClassName="border-0 text-center"
            />
            <Column
              header={t("columns.authorizedBy")}
              className="min-w-40 border border-gray-300"
              body={(rowData) => (
                <div>
                  <span className="text-purple-700 dark:text-purple-400">
                    C: {rowData?.createdBy}
                  </span>
                  <br />
                  <span className="text-green-700 dark:text-green-400">
                    A: {rowData?.appBy}
                  </span>
                </div>
              )}
              footer={t("columns.authorizedBy")}
              footerClassName="border-0 text-center"
            />

            {/* <Column
              header='Status'
              className='min-w-32 border border-gray-300'
              body={(rowData) => (
                <Renderer permissions={[permissions.jEntry.approved]}>
                  <UpdateJournalEntryStatus
                    onOpen={() => {}}
                    label={
                      rowData.status.status == 0
                        ? 'Pending'
                        : rowData.status.status == 1
                        ? 'Approved'
                        : 'Rejected'
                    }
                    details={{ id: rowData.id, status: rowData.status.status }}
                    onSuccess={getAll}
                  />
                </Renderer>
              )}
              footer='Status'
              footerClassName='border-0 text-center'
            /> */}

            <Column
              header={t("columns.action")}
              className="min-w-40"
              footer={t("columns.action")}
              footerClassName="border-0 text-center"
              body={(row) => (
                <div className="flex justify-center space-x-2 rtl:space-x-reverse">
                  <Renderer permissions={[permissions.jEntry.read]}>
                    <Link to={`/details-jr-entries/${row?.action}`}>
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
                  <Renderer permissions={[permissions.jEntry.update]}>
                    <Link to={`/update-jr-entries/${row?.action}`}>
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
                  <Renderer permissions={[permissions.jEntry.delete]}>
                    <DeleteJournalEntryDialog
                      id={row?.action}
                      onSuccess={getAll}
                      name={""}
                    />
                  </Renderer>
                </div>
              )}
            />
          </DataTable>
        </Card>
      )}
    </div>
  );
};
export default JournalEntryIndex;
