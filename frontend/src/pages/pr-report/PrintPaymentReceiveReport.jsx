import React, { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Button from "@/components/ui/Button";
import LetterHead from "@/components/encaps/print/LetterHead";
import PaymentReceiveReportService from "@/services/PaymentReceiveReportService";
import { paymentModeMapping } from "@/util/data";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";

const PrintPaymentReceiveReport = () => {
  const { t } = useTranslation("translation", {
    keyPrefix: "paymentReceiveReport",
  });
  const [prinfos, setPaymentReceiveInfos] = useState([]);
  const [searchParams] = useSearchParams();

  const getAll = async (sp = null) => {
    try {
      let filterDealer,
        filterRecType,
        filterCompany,
        filterPaymentFor,
        filterBank,
        filterStatus,
        start,
        end;

      if (sp) {
        filterDealer = sp.get("filterDealer");
        filterRecType = sp.get("filterRecType");
        filterCompany = sp.get("filterCompany");
        filterPaymentFor = sp.get("filterPaymentFor");
        filterBank = sp.get("filterBank");
        filterStatus = sp.get("filterStatus");
        start = sp.get("start");
        end = sp.get("end");
      }

      const res = await new PaymentReceiveReportService().getAll(
        filterCompany,
        filterRecType,
        filterDealer,
        filterPaymentFor,
        filterBank,
        filterStatus,
        start,
        end,
      );

      const rawData = res || [];

      const formattedData = rawData.map((pri) => ({
        ...pri,
        paymentMode: paymentModeMapping[pri.paymentMode] || "Unknown",
        company: pri?.company?.nameEn || "N/A",
        dealer: `${pri?.dealer?.tradeName || "N/A"} (${
          pri?.dealer?.dealerCode || "N/A"
        })`,
        bank: pri?.bank?.bankName || "N/A",
        shortName: pri?.bank?.shortName || "N/A",
      }));

      setPaymentReceiveInfos(formattedData);
    } catch (err) {
      console.error("print page fetch error:", err);
    }
  };

  useEffect(() => {
    getAll(searchParams);
  }, [searchParams]);

  const totalAmount = useMemo(() => {
    return prinfos.reduce((acc, pri) => acc + parseFloat(pri.amount || 0), 0);
  }, [prinfos]);

  const print = () => window.print();

  return (
    <div className="print-container">
      <LetterHead />

      <div className="button-group no-print">
        <Button
          onClick={print}
          text={t("actions.print")}
          icon="heroicons:printer"
          className="btn-sm text-black bg-success-600"
        />
        <Link to="/payment-receive-reports">
          <Button
            text={t("actions.goBack")}
            icon="heroicons:arrow-left"
            className="btn-sm text-black bg-primary-600"
          />
        </Link>
      </div>
      <h2
        className="mb-2 text-center text-xl font-bold"
        style={{ color: "#000000", fontWeight: "bold" }}
      >
        {t("print.title")}
      </h2>
      <div className="table-wrapper">
        <table className="styled-table">
          <thead>
            <tr>
              <th>{t("table.id")}</th>
              <th>{t("print.companyAndVoucher")}</th>
              <th>{t("table.paymentFor")}</th>
              <th>{t("table.chartHeadName")}</th>
              <th>{t("table.amount")}</th>
              <th>{t("print.bankInfo")}</th>
              <th>{t("table.receiveDate")}</th>
              <th>{t("print.transactionAndReference")}</th>
              <th>{t("table.chequeInfo")}</th>
            </tr>
          </thead>
          <tbody>
            {prinfos.length === 0 ? (
              <tr>
                <td colSpan="9" className="py-6 text-center">
                  {t("noData")}
                </td>
              </tr>
            ) : prinfos.map((pri, i) => (
              <tr key={i}>
                <td>{pri.id}</td>
                <td>
                  <div className="company-voucher">
                    <span className="company font-semibold">
                      {pri.companyname}
                    </span>
                    <br />
                    <span className="voucher">
                      {t("print.voucherShort")}: ({pri.voucherNo})
                    </span>
                  </div>
                </td>
                <td>{pri.paymentforname || t("notAvailable")}</td>
                <td>{pri.chartofheadname}</td>
                <td className="font-bold">{pri.amount}</td>
                <td className="font-semibold">
                  {pri.bankname || t("notAvailable")}
                </td>
                <td>
                  {pri.recDate && dayjs(pri.recDate).isValid()
                    ? dayjs(pri.recDate).format("DD/MM/YYYY")
                    : t("notAvailable")}
                </td>
                <td>
                  <div>
                    <span>{pri.ref || t("notAvailable")}</span>
                    <br />
                    <span>{pri.trxId || t("notAvailable")}</span>
                  </div>
                </td>
                <td>
                  <div>
                    <span>{pri.checkNo || t("notAvailable")}</span>
                    <br />
                    <span>
                      {pri.checkDate && dayjs(pri.checkDate).isValid()
                        ? dayjs(pri.checkDate).format("DD/MM/YYYY")
                        : t("notAvailable")}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="total-row">
              <td colSpan="4" className="text-right font-bold">
                {t("print.total")}:
              </td>
              <td className="font-bold">{totalAmount.toFixed(2)}</td>
              <td colSpan="5"></td>
            </tr>
          </tfoot>
        </table>
      </div>
      <style>
        {`
          @media print {
            .no-print {
              display: none !important;
            }

            thead {
              display: table-header-group !important;
            }

            tfoot {
              display: table-row-group !important;
            }

            .styled-table {
              page-break-inside: auto;
            }

            .styled-table tr {
              page-break-inside: avoid;
              page-break-after: auto;
            }
          }

          .print-container {
            background-color: white;
            color: black;
            padding: 10px;
          }

          .styled-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 12px;
            text-align: center;
            border: 2px solid black;
          }

          .styled-table th, .styled-table td {
            border: 1px solid black;
            padding: 6px;
          }

          .styled-table th {
            background-color: #f5f5f5;
          }

          .total-row td {
            font-weight: bold;
          }

          .table-wrapper {
            margin-top: 1rem;
          }
        `}
      </style>
    </div>
  );
};

export default PrintPaymentReceiveReport;
