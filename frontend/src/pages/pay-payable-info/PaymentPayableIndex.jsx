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
import CompanyService from "@/services/CompanyService";
import DealerService from "@/services/DealerService";
import BankListService from "@/services/BankListService";
import { FiRotateCw } from "react-icons/fi";

// specific components
import DeletePaymentPayableDialog from "@/components/encaps/payment-payables/DeletePaymentPayableDialog";
import UpdatePaymentPayableStatus from "@/components/encaps/payment-payables/UpdatePaymentPayableStatus";
import { paymentModeMapping } from "@/util/data";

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
// Redux
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import PaymentPayableInfoService from "@/services/PaymentPayableInfoService";
import PaymentTypeService from "@/services/PaymentTypeService";
import { useTranslation } from "react-i18next";

const PaymentPayableIndex = () => {
  const { t } = useTranslation("translation", {
    keyPrefix: "paymentPayablePage",
  });
  const { width } = useWidth();

  // payment receive info list
  const [ppinfos, setPaymentPayableInfos] = useState([]);

  const [getLoading, setGetLoading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  //  Call init theme like this
  initTheme();

  // Supplementary form states
  const [companies, setCompanies] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [banks, setBanks] = useState([]);
  const [paymentfors, setPaymentFors] = useState(null);
  const [details, setDetails] = useState(null); // State to store sales order details

  async function getOne(id) {
    try {
      const data = await new PaymentPayableInfoService().getOne(id);
      setDetails(data);
    } catch (err) {
      console.log(err);
    }
  }

  async function getAll(
    filterPrInfoId,
    filterDealer,
    filterBank,
    filterStatus,
    start,
    end,
  ) {
    setGetLoading(true);
    try {
      start = start ? dayjs(start).format("YYYY-MM-DD") : "";
      end = dayjs(end).format("YYYY-MM-DD");
      const data = await new PaymentPayableInfoService().getAll(
        filterPrInfoId,
        filterDealer,
        filterBank,
        filterStatus,
        start,
        end,
      );
      setPaymentPayableInfos(data);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }

  // Helper data
  async function getSupplements() {
    try {
      const comData = await new CompanyService().getAll();
      const dealData = await new DealerService().getDealList();
      const bankData = await new BankListService().getBankList();
      const payData = await new PaymentTypeService().getAll();

      const coms = comData?.map((com) => ({
        label: com?.nameEn,
        value: com?.id,
      }));

      const deals = dealData?.map((del) => ({
        label: `${del?.tradeName} (${del?.dealerCode})`,
        value: del?.id,
      }));

      const bans = bankData?.map((ban) => ({
        label: ban?.bankName,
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
  }, [dispatch]);

  const data = useMemo(
    () =>
      ppinfos?.map((ppi) => ({
        ...ppi,
        company: ppi?.company?.nameEn || t("notAvailable"),
        dealer: `${ppi?.dealer?.tradeName || t("notAvailable")} (${
          ppi?.dealer?.dealerCode || t("notAvailable")
        })`,
        bank: `${ppi?.bank?.bankName} (${ppi?.bank?.accountNo})`,
        pFor: ppi?.pFor?.name || t("notAvailable"),
        paymentMode: paymentModeMapping[ppi.paymentMode] || t("unknown"),
        action: ppi?.id,
        status: {
          id: ppi?.id,
          status: ppi?.status,
        },
      })),
    [ppinfos, t],
  );

  //Filtering state
  const [filterPpInfoId, setFilterPpInfoId] = useState("");
  const [filterDealer, setFilterDealer] = useState(null);
  const [filterBank, setFilterBank] = useState(null);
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

  // const rowExpansionTemplate = (data) => {
  //   return <PaymentPayInvoiceTable rowData={data} />;
  // };

  const handleResetFilters = () => {
    // Clear all filter states
    setFilterPpInfoId("");
    setFilterDealer(null);
    setFilterBank(null);
    setFilterStatus("");
    setStart(null);
    setEnd(dayjs());

    getAll("", null, null, "", null, dayjs());
  };

  return (
    <div>
      <h4>{t("title")}</h4>
      <div className="my-4 grid grid-cols-1 gap-2 rounded-xl border-[1px] border-primary-500 p-4 shadow-neutral-400 md:grid-cols-6">
        <Textinput
          label={t("filters.voucherNo")}
          type="text"
          placeholder={t("filters.voucherNo")}
          value={filterPpInfoId}
          onChange={(e) => setFilterPpInfoId(e.target.value)}
        />
        <div className="z-10">
          <label className="form-label">{t("filters.dealer")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={dealers}
            value={filterDealer}
            onChange={setFilterDealer}
            placeholder={t("select")}
            noOptionsMessage={() => t("noOptions")}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("filters.bank")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={banks}
            value={filterBank}
            onChange={setFilterBank}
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
        {/* <div></div> */}
        <div className="mt-2 flex flex-wrap items-end gap-2">
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-bl focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
            isLoading={getLoading}
            disabled={getLoading}
            onClick={() =>
              getAll(
                filterPpInfoId,
                filterDealer?.value,
                filterBank?.value,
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
        <Renderer permissions={[permissions.ppInfo.print]}>
          <Link
            to={new QSURL("/_print/pp-info-print")
              .append("filterPpInfoId", filterPpInfoId)
              .append("filterDealer", filterDealer?.value)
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
        <Renderer permissions={[permissions.ppInfo.create]}>
          <Link to="/pp-info-create">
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
          <ExportCSV data={ppinfos} />
          <DataTable
            value={data}
            showGridlines
            stripedRows
            size="small"
            tableStyle={{ minWidth: "50rem" }}
            paginator
            rows={5}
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
                <Renderer permissions={[permissions.ppInfo.approved]}>
                  <UpdatePaymentPayableStatus
                    onOpen={() => {}}
                    label={
                      rowData.status.status === 0
                        ? t("statuses.pending")
                        : rowData.status.status === 1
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
            {/* <Column
              header='PPD'
              footer='PPD'
              body={rowExpansionTemplate}
              frozen={width > 768}
            /> */}
            <Column
              field="id"
              header={t("columns.id")}
              sortable
              className="min-w-16 border border-gray-300" // Added border classes
              frozen={width > 768} // Mark the column as frozen
              footer={t("columns.id")}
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
              //frozen={width > 768} // Mark the column as frozen
              footer={t("columns.company")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="dealer"
              header={t("columns.dealer")}
              sortable
              className="min-w-28 border border-gray-300"
              footer={t("columns.dealer")}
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
              field='paidDate'
              header='Paid Date'
              sortable
              className='min-w-40 border border-gray-300'
              body={(rowData) =>
                dayjs(rowData?.paidDate).format('MMMM D, YYYY')
              }
              footer='Paid Date'
              footerClassName='border-0 text-center'
            /> */}
            <Column
              field="paidDate"
              header={t("columns.paidDate")}
              sortable
              className="min-w-40 border border-gray-300"
              body={(rowData) =>
                rowData?.paidDate && dayjs(rowData.paidDate).isValid()
                  ? dayjs(rowData.paidDate).format("DD/MM/YYYY")
                  : t("notAvailable")
              }
              footer={t("columns.paidDate")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="paidType"
              header={t("columns.paidType")}
              sortable
              className="min-w-40 border border-gray-300"
              footer={t("columns.paidType")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="bank"
              header={t("columns.paymentType")}
              sortable
              className="min-w-40 border border-gray-300"
              footer={t("columns.paymentType")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="paymentMode"
              header={t("columns.paymentMode")}
              sortable
              className="min-w-40 border border-gray-300"
              footer={t("columns.paymentMode")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="pFor"
              header={t("columns.paymentFor")}
              sortable
              className="min-w-40 border border-gray-300"
              footer={t("columns.paymentFor")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="invoiceType"
              header={t("columns.invoiceType")}
              sortable
              className="min-w-40 border border-gray-300"
              footer={t("columns.invoiceType")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="trxId"
              header={t("columns.transactionNo")}
              sortable
              className="min-w-40 border border-gray-300"
              body={(rowData) => rowData?.trxId || t("notAvailable")}
              footer={t("columns.transactionNo")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="ref"
              header={t("columns.reference")}
              sortable
              className="min-w-40 border border-gray-300"
              body={(rowData) => rowData?.ref || t("notAvailable")}
              footer={t("columns.reference")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="checkNo"
              header={t("columns.chequeNo")}
              sortable
              className="min-w-40 border border-gray-300"
              body={(rowData) => rowData?.checkNo || t("notAvailable")}
              footer={t("columns.chequeNo")}
              footerClassName="border-0 text-center"
            />
            <Column
              field="checkDate"
              header={t("columns.chequeDate")}
              sortable
              className="min-w-40 border border-gray-300"
              body={(rowData) =>
                rowData?.checkDate && dayjs(rowData.checkDate).isValid()
                  ? dayjs(rowData.checkDate).format("DD/MM/YYYY")
                  : t("notAvailable")
              }
              footer={t("columns.chequeDate")}
              footerClassName="border-0 text-center"
            />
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
                <Renderer permissions={[permissions.ppInfo.approved]}>
                  <UpdatePaymentPayableStatus
                    onOpen={() => {}}
                    label={
                      rowData.status.status === 0
                        ? 'Pending'
                        : rowData.status.status === 1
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
                  <Renderer permissions={[permissions.ppInfo.read]}>
                    <Link to={`/details-pp-info/${row?.action}`}>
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
                  <Renderer permissions={[permissions.ppInfo.update]}>
                    <Link to={`/update-pp-info/${row?.action}`}>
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
                  <Renderer permissions={[permissions.ppInfo.delete]}>
                    <DeletePaymentPayableDialog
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
export default PaymentPayableIndex;
