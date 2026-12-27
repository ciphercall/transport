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
//import DataTable from 'react-data-table-component';
import { useSelector } from "react-redux";
// For custom dark theme
import initTheme from "@/components/ui/data-table-component/CustomTheme";
//  for CSV
import ExportCSV from "@/components/ui/data-table-component/ExportCSV";
// for custom styles
import customStyles from "@/components/ui/data-table-component/CustomStyles";
// Services
import BankTransferInfoService from "@/services/BankTransferInfoService";
import SectorService, { sectorLabel } from "@/services/SectorService";
import BankListService from "@/services/BankListService";
import CompanyService from "@/services/CompanyService";
import AccountLedgerNameService from "@/services/AccountLedgerNameService";
// specific components
import BankTransferDetails from "@/components/encaps/bank-transfers/BankTransferDetails";
import DeleteBankTransferDialog from "@/components/encaps/bank-transfers/DeleteBankTransferDialog";
import UpdateBankTransferStatus from "@/components/encaps/bank-transfers/UpdateBankTransferStatus";

import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import dayjs from "dayjs";
import QSURL from "@/services/QSURL";

//react prime table
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { FaEdit, FaEye } from "react-icons/fa";
import { InputText } from "primereact/inputtext";
import useWidth from "@/hooks/useWidth";
import { FiRotateCw } from "react-icons/fi";

// Redux
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";

const BankTransferIndex = () => {
  const { t } = useTranslation("translation", { keyPrefix: "bankTransferPage" });
  const transferModeOptions = ["Cash", "Online Banking", "Online Transfer", "Mobile Banking", "Pay Order", "Check", "DD", "TT"].map((value) => ({ value, label: t(`transferModes.${value}`) }));
  const statusOptions = ["approved", "declined", "pending"].map((value) => ({ value, label: t(`statuses.${value}`) }));
  const { width } = useWidth();

  // bank transfer list
  const [banktransfers, setBankTransfers] = useState([]);

  const [getLoading, setGetLoading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  //  Call init theme like this
  initTheme();

  // Supplementary form states
  const [companies, setCompanies] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [banks, setBanks] = useState([]);
  const [banklists, setBankLists] = useState([]);
  const [heads, setHeads] = useState([]);

  const [details, setDetails] = useState(null); // State to store sales order details

  // Async function to fetch sales return details
  async function getOne(id) {
    try {
      const data = await new BankTransferInfoService().getOne(id);
      setDetails(data);
    } catch (err) {
      console.log(err);
    }
  }

  async function getAll(
    filterBtInfoId,
    filterTransferMode,
    filterStatus,
    start,
    end,
  ) {
    setGetLoading(true);
    try {
      start = start ? dayjs(start).format("YYYY-MM-DD") : "";
      end = dayjs(end).format("YYYY-MM-DD");
      const data = await new BankTransferInfoService().getAll(
        filterBtInfoId,
        filterTransferMode,
        filterStatus,
        start,
        end,
      );
      setBankTransfers(data);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }

  // Helper data
  async function getSupplements() {
    try {
      const comData = await new CompanyService().getAll();
      const secData = await new SectorService().getSecList();
      const bankData = await new BankListService().getBankList();
      const bankListData = await new BankListService().getBankList();
      const headData = await new AccountLedgerNameService().getAll();

      const coms = comData?.map((com) => ({
        label: com?.nameEn,
        value: com?.id,
      }));

      const secs = secData?.map((sec) => ({
        // `Name (code)` — sectorCode is read-only (HRM sync).
        label: `${sectorLabel(sec)} (${
          !!Number(sec?.isSalesPoint) ? "SalesPoint" : "Not SalesPoint"
        })`,
        value: sec?.id,
        code: sec?.sectorCode ?? "",
      }));

      const bans = bankData?.map((ban) => ({
        label: ban?.bankName,
        value: ban?.id,
        comId: ban?.company?.id,
      }));

      const banls = bankListData?.map((banl) => ({
        label: banl?.bankName,
        value: banl?.id,
        comFId: banl?.company?.id,
      }));

      const ahds = headData?.map((ahd) => ({
        label: ahd?.name,
        value: ahd?.id,
      }));

      setCompanies(coms);
      setSectors(secs);
      setBanks(bans);
      setBankLists(banls);
      setHeads(ahds);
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
      banktransfers?.map((bti) => ({
        ...bti,
        company: bti?.company?.nameEn,
        // `Name (code)` — sectorCode is read-only (HRM sync).
        sector: sectorLabel(bti?.sector, "-"),
        bankTo: `${bti?.bankTo?.bankName} (${bti?.bankTo?.accountNo})`,
        bankFrom: `${bti?.bankFrom?.bankName} (${bti?.bankFrom?.accountNo})`,
        accountLedgerName: bti?.accountLedgerName?.name,
        action: bti?.id,
        status: {
          id: bti?.id,
          status: bti?.status,
        },
      })),
    [banktransfers],
  );

  //Filtering state
  const [filterBtInfoId, setFilterBtInfoId] = useState("");
  const [filterTransferMode, setFilterTransferMode] = useState("");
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
    setFilterBtInfoId("");
    setFilterTransferMode("");
    setFilterStatus("");
    setStart(null);
    setEnd(dayjs());
  };
  return (
    <div>
      <h4>{t("searchTitle")}</h4>
      <div className="my-4 grid grid-cols-1 gap-2 rounded-xl border-[1px] border-primary-500 p-4 shadow-neutral-400 md:grid-cols-5">
        <Textinput
          label={t("fields.btInfoId")}
          type="text"
          placeholder={t("fields.btInfoId")}
          value={filterBtInfoId}
          onChange={(e) => setFilterBtInfoId(e.target.value)}
        />
        <Select
          label={t("fields.transferMode")}
          placeholder={t("actions.selectOption")}
          value={filterTransferMode}
          onChange={(e) => setFilterTransferMode(e.target.value)}
          options={transferModeOptions}
        />
        <Select
          label={t("fields.status")}
          placeholder={t("actions.selectOption")}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          options={statusOptions}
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
            onClick={() =>
              getAll(
                filterBtInfoId,
                filterTransferMode,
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
        <Renderer permissions={[permissions.btInfo.print]}>
          <Link
            to={new QSURL("/_print/bank-transfer-print")
              .append("filterBtInfoId", filterBtInfoId)
              .append("filterTransferMode", filterTransferMode)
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
        <Renderer permissions={[permissions.btInfo.create]}>
          <Link to="/bt-info-create">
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
          <ExportCSV data={banktransfers} />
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
              field="btrId"
              header={t("columns.btrId")}
              sortable
              className="min-w-28 border border-gray-300"
              frozen={width > 768}
              footer={t("columns.btrId")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="transactionDate"
              header={t("columns.transferDate")}
              sortable
              className="min-w-40 border border-gray-300"
              body={(rowData) =>
                dayjs(rowData?.transactionDate).format("MMMM D, YYYY")
              }
              footer={t("columns.transferDate")}
              footerClassName="border-0 text-center"
            />
            {/* <Column
              field='company'
              header='Company'
              sortable
              className='min-w-28 border border-gray-300'
              footer='Company'
              frozen={width > 768} // Mark the column as frozen
              footerClassName='border-0 text-center'
            />
            <Column
              field='sector'
              header='Sector'
              sortable
              className='min-w-28 border border-gray-300'
              footer='Sector'
              frozen={width > 768} // Mark the column as frozen
              footerClassName='border-0 text-center'
            />
            <Column
              field='accountLedgerName'
              header='Head'
              sortable
              className='min-w-28 border border-gray-300'
              footer='Head'
              frozen={width > 768} // Mark the column as frozen
              footerClassName='border-0 text-center'
            /> */}

            <Column
              field="bankFrom"
              header={t("columns.bankFrom")}
              sortable
              className="min-w-28 border border-gray-300"
              footer={t("columns.bankFrom")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="bankTo"
              header={t("columns.bankTo")}
              sortable
              className="min-w-28 border border-gray-300"
              footer={t("columns.bankTo")}
              footerClassName="border-0 text-center"
            />

            <Column
              field="transferType"
              header={t("columns.transferType")}
              sortable
              className="min-w-28 border border-gray-300"
              footer={t("columns.transferType")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="trPurpose"
              header={t("columns.transferPurpose")}
              sortable
              className="min-w-28 border border-gray-300"
              footer={t("columns.transferPurpose")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="modeOfTransfer"
              header={t("columns.transferMode")}
              sortable
              className="min-w-28 border border-gray-300"
              footer={t("columns.transferMode")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="transactionId"
              header={t("columns.transactionId")}
              sortable
              className="min-w-40 border border-gray-300"
              body={(rowData) => rowData?.transactionId || t("notAvailable")}
              footer={t("columns.transactionId")}
              footerClassName="border-0 text-center"
            />

            <Column
              field="chequeNo"
              header={t("columns.chequeNo")}
              sortable
              className="min-w-20 border border-gray-300"
              body={(rowData) => rowData?.chequeNo || t("notAvailable")}
              footer={t("columns.chequeNo")}
              footerClassName="border-0 text-center"
            />

            <Column
              field="chequeDate"
              header={t("columns.chequeDate")}
              sortable
              className="min-w-40 border border-gray-300"
              body={(rowData) =>
                rowData?.chequeDate
                  ? dayjs(rowData?.chequeDate).format("MMMM D, YYYY")
                  : t("notAvailable")
              }
              footer={t("columns.chequeDate")}
              footerClassName="border-0 text-center"
            />

            <Column
              field="amount"
              header={t("columns.amount")}
              sortable
              className="min-w-20 border border-gray-300"
              footer={t("columns.amount")}
              footerClassName="border-0 text-center"
            />
            {/* <Column
              field='particular'
              header='Particular'
              sortable
              className='min-w-40 border border-gray-300'
               footer='Particular'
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
              header={t("columns.authBy")}
              className="min-w-40 border border-gray-300"
              body={(rowData) => (
                <div>
                  <span className="text-purple-700 dark:text-purple-400">
                    E: {rowData?.entryBy}
                  </span>
                  <br />
                  <span className="text-green-700 dark:text-green-400">
                    A: {rowData?.appBy}
                  </span>
                </div>
              )}
              footer={t("columns.authBy")}
              footerClassName="border-0 text-center"
            />
            <Column
              header={t("columns.status")}
              className="min-w-32 border border-gray-300"
              body={(rowData) => (
                <Renderer
                  permissions={[permissions.btInfo.approved]}
                  status={rowData?.status?.status}
                >
                  <UpdateBankTransferStatus
                    onOpen={() => getOne(rowData?.status?.id)}
                    label={rowData?.status?.status}
                    details={details}
                    onSuccess={getAll}
                  />
                </Renderer>
              )}
              footer={t("columns.status")}
              footerClassName="border-0 text-center"
            />

            <Column
              // field="salesOrder"
              header={t("columns.action")}
              className="min-w-40"
              footer={t("columns.action")}
              footerClassName="border-0 text-center"
              body={(row) => (
                <div className="flex justify-center space-x-2 rtl:space-x-reverse">
                  <Renderer permissions={[permissions.btInfo.read]}>
                    <EffectModal
                      title={t("details.title")}
                      label={t("actions.details")}
                      labelClass="btn-success"
                      className="max-w-5xl"
                      onOpen={() => getOne(row?.action)}
                    >
                      <BankTransferDetails details={details} />
                    </EffectModal>
                  </Renderer>
                  <Renderer permissions={[permissions.btInfo.update]}>
                    <Link to={`/update-bt-info/${row?.action}`}>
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
                  <Renderer permissions={[permissions.btInfo.delete]}>
                    <DeleteBankTransferDialog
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
export default BankTransferIndex;
