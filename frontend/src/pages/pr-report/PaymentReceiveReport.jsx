import React, { useState, useEffect } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import Flatpickr from "react-flatpickr";
import ReactSelect from "react-select";
import Loading from "@/components/Loading";
import { useSelector, useDispatch } from "react-redux";
import { handleSidebarCollapsed } from "@/store/layout";
import dayjs from "dayjs";
import PaymentReceiveReportService from "@/services/PaymentReceiveReportService";
import CompanyService from "@/services/CompanyService";
import DealerService from "@/services/DealerService";
import BankListService from "@/services/BankListService";
import PaymentTypeService from "@/services/PaymentTypeService";
import { FiRotateCw } from "react-icons/fi";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import { Link } from "react-router-dom";
import QSURL from "@/services/QSURL";
import { useTranslation } from "react-i18next";

const PaymentReceiveReport = () => {
  const { t } = useTranslation("translation", {
    keyPrefix: "paymentReceiveReport",
  });
  const [prinfos, setPaymentReceiveInfos] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [banks, setBanks] = useState([]);
  const [paymentfors, setPaymentFors] = useState([]);

  const [filterCompany, setFilterCompany] = useState(null);
  const [filterRecType, setFilterRecType] = useState("");
  const [filterDealer, setFilterDealer] = useState(null);
  const [filterPaymentFor, setFilterPaymentFor] = useState(null);
  const [filterBank, setFilterBank] = useState(null);
  const [filterStatus, setFilterStatus] = useState("");
  const [start, setStart] = useState(null);
  const [end, setEnd] = useState(dayjs());
  const [getLoading, setGetLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const dispatch = useDispatch();
  const { darkMode } = useSelector((state) => state.layout);

  useEffect(() => {
    getSupplements();
    dispatch(handleSidebarCollapsed(true));
    return () => dispatch(handleSidebarCollapsed(false));
  }, [dispatch]);

  const getSupplements = async () => {
    try {
      const comData = await new CompanyService().getAll();
      const dealData = await new DealerService().getDealList();
      const bankData = await new BankListService().getBankList();
      const payData = await new PaymentTypeService().getAll();

      setCompanies(comData.map((c) => ({ label: c.nameEn, value: c.id })));
      setDealers(
        dealData.map((d) => ({
          label: `${d.tradeName} (${d.dealerCode})`,
          value: d.id,
        })),
      );
      setBanks(bankData.map((b) => ({ label: b.bankName, value: b.id })));
      setPaymentFors(payData.map((p) => ({ label: p.name, value: p.id })));
    } catch (err) {
      console.log(err);
    }
  };

  const getAll = async (
    dealerId,
    recType,
    companyId,
    paymentFor,
    paymentType,
    status,
    start,
    end,
  ) => {
    setGetLoading(true);
    try {
      const startFormatted = start ? dayjs(start).format("YYYY-MM-DD") : "";
      const endFormatted = end ? dayjs(end).format("YYYY-MM-DD") : "";

      const res = await new PaymentReceiveReportService().getAll(
        companyId,
        recType,
        dealerId,
        paymentFor,
        paymentType,
        status,
        startFormatted,
        endFormatted,
      );

      console.log("Received data:", res);
      setPaymentReceiveInfos(res || []);
    } catch (err) {
      console.error("API fetch failed:", err);
    } finally {
      setGetLoading(false);
    }
  };

  const handleResetFilters = () => {
    setFilterCompany(null);
    setFilterRecType("");
    setFilterDealer(null);
    setFilterPaymentFor(null);
    setFilterBank(null);
    setFilterStatus("");
    setStart(null);
    setEnd(dayjs());
    setPaymentReceiveInfos([]);
    setHasSearched(false);
  };

  return (
    <div className="p-4">
      <h4 className="mb-4 text-lg font-bold">{t("title")}</h4>

      <div className="my-4 grid grid-cols-1 gap-2 rounded-xl border-[1px] border-primary-500 p-4 shadow-neutral-400 md:grid-cols-4">
        <div className="z-30">
          <label className="form-label">{t("filters.company")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={companies}
            value={filterCompany}
            onChange={setFilterCompany}
            isClearable
            placeholder={t("select")}
            noOptionsMessage={() => t("noOptions")}
          />
        </div>
        <Select
          label={t("filters.receiveType")}
          placeholder={t("select")}
          value={filterRecType}
          onChange={(e) => setFilterRecType(e.target.value)}
          options={[
            { label: t("receiveTypes.dealer"), value: 1 },
            { label: t("receiveTypes.employee"), value: 2 },
            { label: t("receiveTypes.vendor"), value: 3 },
          ]}
          isClearable={true}
        />
        <div className="z-10">
          <label className="form-label">{t("filters.dealer")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={dealers}
            value={filterDealer}
            onChange={setFilterDealer}
            isClearable
            placeholder={t("select")}
            noOptionsMessage={() => t("noOptions")}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("filters.paymentFor")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={paymentfors}
            value={filterPaymentFor}
            onChange={setFilterPaymentFor}
            isClearable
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
            isClearable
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
          isClearable={true}
        />
        <div>
          <label className="form-label">{t("filters.startDate")}</label>
          <Flatpickr
            value={start}
            className="form-control py-2"
            onChange={(date) => setStart(date[0])}
            options={{ dateFormat: "d/m/Y" }}
          />
        </div>
        <div>
          <label className="form-label">{t("filters.endDate")}</label>
          <Flatpickr
            value={end}
            className="form-control py-2"
            onChange={(date) => setEnd(date[0])}
            options={{ dateFormat: "d/m/Y" }}
          />
        </div>
        <div className="mt-2 flex flex-wrap items-end gap-2">
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-bl focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
            isLoading={getLoading}
            disabled={getLoading}
            onClick={() => {
              const isAnyFilterSelected =
                filterDealer?.value ||
                filterRecType !== "" ||
                filterCompany?.value ||
                filterPaymentFor?.value ||
                filterBank?.value ||
                filterStatus !== "" ||
                start;

              if (!isAnyFilterSelected) {
                alert(t("selectFilterAlert"));
                return;
              }

              getAll(
                filterDealer?.value,
                filterRecType,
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
        <Renderer permissions={[permissions.prReport.print]}>
          <Link
            to={new QSURL("/_print/pr-report-print")
              .append("filterDealer", filterDealer?.value)
              .append("filterRecType", filterRecType)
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
      </div>

      {getLoading && <Loading />}

      {hasSearched && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full border text-sm">
            <thead>
              <tr>
                <th className="border p-2">{t("table.id")}</th>
                <th className="border p-2">{t("table.voucherNo")}</th>
                <th className="border p-2">{t("table.company")}</th>
                <th className="border p-2">{t("table.paymentFor")}</th>
                <th className="border p-2">{t("table.chartHeadName")}</th>
                <th className="border p-2">{t("table.receiveDate")}</th>
                <th className="border p-2">{t("table.bank")}</th>
                <th className="border p-2">{t("table.amount")}</th>
                <th className="border p-2">{t("table.transaction")}</th>
                <th className="border p-2">{t("table.chequeInfo")}</th>
                <th className="border p-2">{t("table.note")}</th>
              </tr>
            </thead>
            <tbody>
              {prinfos.length === 0 ? (
                <tr>
                  <td colSpan="11" className="p-4 text-center">
                    {t("noData")}
                  </td>
                </tr>
              ) : (
                prinfos.map((item) => (
                  <tr key={item.id} className="text-center">
                    <td className="border p-2">{item.id}</td>
                    <td className="border p-2">{item.voucherNo}</td>
                    <td className="border p-2">{item.companyname}</td>
                    <td className="border p-2">{item.paymentforname}</td>
                    <td className="border p-2">{item.chartofheadname}</td>
                    <td className="border p-2">
                      {dayjs(item.recDate).format("DD/MM/YYYY")}
                    </td>
                    <td className="border p-2">{item.bankname}</td>
                    <td className="border p-2">{item.amount}</td>
                    <td className="border p-2">
                      <div>
                        <strong>{t("table.transactionId")}:</strong>{" "}
                        {item.trxId || "-"}
                      </div>
                      <div>
                        <strong>{t("table.reference")}:</strong>{" "}
                        {item.ref || "-"}
                      </div>
                    </td>
                    <td className="border p-2">
                      <div>
                        <strong>{t("table.chequeNo")}:</strong>{" "}
                        {item.checkNo || "-"}
                      </div>
                      <div>
                        <strong>{t("table.chequeDate")}:</strong>{" "}
                        {item.checkDate || "-"}
                      </div>
                    </td>
                    <td className="border p-2">{item.note}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PaymentReceiveReport;
