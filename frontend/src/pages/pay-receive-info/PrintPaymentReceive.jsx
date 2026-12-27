import React, { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Button from "@/components/ui/Button";
import LetterHead from "@/components/encaps/print/LetterHead";
import PaymentReceiveInfoService from "@/services/PaymentReceiveInfoService";
import { paymentModeMapping } from "@/util/data";
import dayjs from "dayjs";
import Signature from "@/components/ui/Signature";
import { useTranslation } from "react-i18next";

const PrintPaymentReceive = () => {
  const { t, i18n } = useTranslation("translation", { keyPrefix: "paymentReceivePage" });
  const [prinfos, setPaymentReceiveInfos] = useState([]);
  const [searchParams] = useSearchParams();

  // Fetch Payment Receive Data
  async function getAll(sp = null) {
    try {
      let filterPrInfoId,
        filterDealer,
        filterCompany,
        filterPaymentFor,
        filterBank,
        filterStatus,
        start,
        end,
        page = 1, // Default to page 1 (1-based)
        limit = 3000;
      if (sp) {
        filterPrInfoId = sp.get("filterPrInfoId");
        filterDealer = sp.get("filterDealer");
        filterCompany = sp.get("filterCompany");
        filterPaymentFor = sp.get("filterPaymentFor");
        filterBank = sp.get("filterBank");
        filterStatus = sp.get("filterStatus");
        start = sp.get("start");
        end = sp.get("end");
      }
      const data = await new PaymentReceiveInfoService().getAll(
        filterPrInfoId,
        filterDealer,
        filterCompany,
        filterPaymentFor,
        filterBank,
        filterStatus,
        start,
        end,
        page, // Pass 1-based page to API
        limit,
      );

      // const formattedData = data.map((pri) => ({
      //   ...pri,
      //   paymentMode: paymentModeMapping[pri.paymentMode] || 'Unknown',
      //   company: pri?.company?.nameEn || 'N/A',
      //   dealer: `${pri?.dealer?.tradeName || 'N/A'} (${
      //     pri?.dealer?.dealerCode || 'N/A'
      //   })`,
      //   bank: pri?.bank?.bankName || 'N/A',
      //   shortName: pri?.bank?.shortName || 'N/A',
      // }));

      // setPaymentReceiveInfos(formattedData);

      const formattedData = data.mergedData.map((pri) => ({
        ...pri,
        paymentMode: paymentModeMapping[pri.paymentMode] || t("unknown"),
        company: (i18n.resolvedLanguage === "bn" ? pri?.company?.nameBn : pri?.company?.nameEn) || pri?.company?.nameEn || t("notAvailable"),
        dealer: `${pri?.dealer?.tradeName || t("notAvailable")} (${
          pri?.dealer?.dealerCode || t("notAvailable")
        })`,
        bank: pri?.bank?.bankName || t("notAvailable"),
        shortName: pri?.bank?.shortName || t("notAvailable"),
      }));

      setPaymentReceiveInfos(formattedData);
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(() => {
    getAll(searchParams);
  }, []);

  // Calculate Total Amount
  const totalAmount = useMemo(() => {
    return prinfos.reduce((acc, pri) => acc + parseFloat(pri.amount || 0), 0);
  }, [prinfos]);

  function print() {
    window.print();
  }

  return (
    <div className="print-container">
      <LetterHead />

      {/* print & Back Buttons (only visible on screen) */}
      <div className="button-group no-print">
        <Button
          onClick={print}
          text={t("actions.print")}
          icon="heroicons:printer"
          className="btn-sm text-black bg-success-600"
        />
        <Link to="/pr-infos">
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
      {/* Table Container */}
      <div className="table-wrapper">
        <table className="styled-table">
          <thead>
            <tr>
              <th>{t("print.columns.sn")}</th>
              <th>{t("print.columns.companyVoucher")}</th>
              <th>{t("print.columns.paymentFor")}</th>
              <th>{t("print.columns.dealer")}</th>
              <th>{t("print.columns.amount")}</th>
              <th>{t("print.columns.bankInfo")}</th>
              <th>{t("print.columns.voucherDate")}</th>

              <th>{t("print.columns.receiveType")}</th>

              <th>{t("print.columns.invoiceType")}</th>

              <th>{t("print.columns.paymentMode")}</th>
              <th>{t("print.columns.transactionReference")}</th>
              <th>{t("print.columns.cheque")}</th>
            </tr>
          </thead>
          <tbody>
            {prinfos.length > 0 ? prinfos.map((pri, i) => (
              <tr key={i}>
                <td className="">{i + 1}</td>
                <td>
                  <div className="company-voucher">
                    <span className="company font-semibold">{pri.company}</span>
                    <br />
                    <span className="voucher">{t("print.voucherShort")}: ({pri.voucherNo})</span>
                  </div>
                </td>
                <td>{pri.pFor?.name || t("notAvailable")}</td>
                <td>{pri.dealer}</td>
                <td className="font-bold">{pri.amount}</td>
                <td className="font-semibold">{pri.shortName || t("notAvailable")}</td>
                <td>
                  {pri.recDate && dayjs(pri.recDate).isValid()
                    ? dayjs(pri.recDate).format("MMMM D, YYYY")
                    : t("notAvailable")}
                </td>

                <td>{pri.recType}</td>

                <td>{pri.invoiceType}</td>

                <td>{t(`paymentModes.${pri.paymentMode}`, { defaultValue: pri.paymentMode })}</td>
                {/* <td>{pri.trxId || t("notAvailable")}</td>
                <td>{pri.ref || t("notAvailable")}</td> */}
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
                        ? dayjs(pri.checkDate).format("MMMM D, YYYY")
                        : t("notAvailable")}
                    </span>
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan="12" className="text-center">{t("print.noData")}</td></tr>
            )}
          </tbody>
          <tr className="total-row">
            <td colSpan="4" className="text-right font-bold">
              {t("print.total")}:
            </td>
            <td className="font-bold">{totalAmount.toFixed(2)}</td>
            <td colSpan="10"></td> {/* Empty columns to maintain structure */}
          </tr>
        </table>

        {/* Footer - ONLY SHOW ON LAST PAGE IN PRINT MODE */}
        {/* <div className="footer-section">
          <div className="total-amount">
            <strong>Total Amount:</strong> {totalAmount.toFixed(2)}
          </div>
          <div className="signature">Authorized Signature: _______________________</div>
        </div> */}
      </div>

      {/* Embedded CSS for Screen & print Differences */}
      <style>
        {`
          /* Universal Light Mode */
          body, .print-container {
            background-color: white !important;
            color: black !important;
            font-family: Arial, sans-serif;
          }

          /* Hide elements when printing */
          @media print {
            .no-print {
              display: none !important;
            }import { brands } from './../../constant/data';


            /* Ensure the total amount & signature appear only on the last page */
            .footer-section {
              position: fixed;
              bottom: 0;
              left: 0;
              right: 0;
              text-align: left;
              background-color: white;
              padding: 10px;
              border-top: 2px solid black;
            }

            /* Prevent table from splitting between pages */
            .styled-table {
              page-break-inside: auto;
            }

            .styled-table tr {
              page-break-inside: avoid;
              page-break-after: auto;
            }
          }

          /* Ensure A4 Fit */
          {/* @page {
            size: A4;
            
          } */}

          /* Center Content */
          .print-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            width: 100%;
            padding: 10px;
          }

          /* Table Wrapper for Centering */
          .table-wrapper {
            display: flex;
            flex-direction: column;
            justify-content: center;
            width: 100%;
          }

          /* Table Styling */
          .styled-table {
            {/* width: 95%; */}
            {/* max-width: 1000px; */}
            border-collapse: collapse;
            border: 2px solid black;
            font-size: 12px;
            background-color: white;
            color: black;
            text-align: center;
          }

          .styled-table th, .styled-table td {
            border: 1px solid black;
            padding: 6px;
          }

          /* Table Header */
          .styled-table th {
            background-color: #f5f5f5;
            font-weight: bold;
          }

          /* Footer */
          .footer-section {
            margin-top: 10px;
            display: none;
          }

          /* Signature */
          .signature {
            font-weight: bold;
          }

          /* Show footer only on the last page in print mode */
          @media print {
            .footer-section {
              display: block;
              text-align: left;
              padding: 10px;
              border-top: 2px solid black;
            }
          }
        `}
      </style>
      {/* Signature Section */}
      <div className="mt-6 hidden w-full justify-between text-sm print:flex">
        <div className="text-center">
          <Signature name={t("print.preparedBy")} />
        </div>
        <div className="text-center">
          <Signature name={t("print.approvedBy")} />
        </div>
      </div>
    </div>
  );
};

export default PrintPaymentReceive;
