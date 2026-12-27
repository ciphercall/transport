import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Button from "@/components/ui/Button";
import LetterHead from "@/components/encaps/print/LetterHead";
import Signature from "@/components/ui/Signature";
import DealerLedgerService from "@/services/DealerLedgerService";
import { useTranslation } from "react-i18next";

const PrintChartHeadLedger = () => {
  const { t } = useTranslation("translation", {
    keyPrefix: "chartHeadLedgerPage",
  });
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ledgerData, setLedgerData] = useState({
    previousBalance: 0,
    reportData: [],
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const chartOfHeadId = searchParams.get("selectedHeadId");
        const fromDate = searchParams.get("fromDate");
        const toDate = searchParams.get("toDate");

        const payload = {
          chartOfHeadId: chartOfHeadId || null,
          fromDate: fromDate,
          toDate: toDate,
        };

        const data = await new DealerLedgerService().chartOfHeadLedgerReport(
          payload,
        );

        setLedgerData({
          previousBalance: data?.previousBalance || 0,
          reportData: data?.reportData || [],
        });
      } catch (err) {
        setError(t("loadDataError"));
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [searchParams, t]);

  return (
    // <div>
    <div className="print-black">
      {/* Inline CSS for print-Specific Styles */}
      <style>
        {`
        /* Print-specific styles */
        @media print {
          @page {
            size: landscape;
            margin: 10mm;
          }
          body {
            color: black !important;
            background: white !important;
          }
          .print-black {
            color: black !important;
          }
          table, th, td {
            color: black !important;
            border-color: black !important;
          }
          table {
            font-size: 9px !important;
          }
          th, td {
            padding: 4px !important;
          }
          thead {
            display: table-header-group;
          }
          tr {
            break-inside: avoid;
          }
        }
      `}
      </style>

      <LetterHead />

      <div className="flex gap-4 print:hidden">
        <Button
          onClick={() => window.print()}
          text={t("printAction")}
          icon={"heroicons:printer"}
          className="btn-sm bg-success-600"
          textColor="text-black"
        />
        <Link to="/all-chart-ledgers">
          <Button
            text={t("goBack")}
            icon={"heroicons:arrow-left"}
            className="btn-sm bg-primary-600"
            textColor="text-black"
          />
        </Link>
      </div>
      <br />
      <h5 className="print-black text-center">{t("title")}</h5>
      <div className="mb-3 flex justify-between gap-4 text-sm">
        <span>
          {t("fromDate")}: {searchParams.get("fromDate") || "—"}
        </span>
        <span>
          {t("toDate")}: {searchParams.get("toDate") || "—"}
        </span>
        <span>
          {t("previousBalance")}: {Number(ledgerData.previousBalance).toLocaleString()}
        </span>
      </div>
      <div>
        {loading ? (
          <p>{t("loading")}</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : ledgerData?.reportData?.length > 0 ? (
          <table className="w-full table-auto border-collapse border border-gray-300">
            <thead>
              <tr className="">
                <th className="border border-gray-300 p-2">{t("sn")}</th>
                <th className="border border-gray-300 p-2">{t("id")}</th>
                <th className="border border-gray-300 p-2">{t("company")}</th>
                <th className="border border-gray-300 p-2">{t("dealerBankName")}</th>
                <th className="border border-gray-300 p-2">{t("voucherNo")}</th>
                <th className="border border-gray-300 p-2">{t("voucherType")}</th>
                <th className="border border-gray-300 p-2">{t("voucherDate")}</th>
                <th className="border border-gray-300 p-2">{t("debit")}</th>
                <th className="border border-gray-300 p-2">{t("credit")}</th>
                <th className="border border-gray-300 p-2">{t("balance")}</th>
                <th className="border border-gray-300 p-2">{t("note")}</th>
                {/* <th className='border border-gray-300 p-2'>Status</th> */}
              </tr>
            </thead>
            <tbody>
              {(() => {
                let runningBalance = Number(ledgerData.previousBalance);
                let totalDebit = 0;
                let totalCredit = 0;

                const isDarkMode =
                  document.documentElement.classList.contains("dark");

                const rows = [];

                // Add BF row at the top
                rows.push(
                  <tr
                    key="bf-initial"
                    className={`font-bold text-black${
                      isDarkMode
                        ? "text-black bg-gray-700"
                        : "text-black bg-blue-100"
                    }`}
                  >
                    <td
                      className="border border-gray-300 p-2 text-center"
                      colSpan="7"
                    >
                      {t("broughtForward")}
                    </td>
                    <td className="border border-gray-300 p-2 text-center">
                      0
                    </td>
                    <td className="border border-gray-300 p-2 text-center">
                      0
                    </td>
                    <td className="border border-gray-300 p-2 text-center text-blue-600">
                      {runningBalance.toLocaleString()}
                    </td>
                    <td className="border border-gray-300 p-2"></td>
                  </tr>,
                );

                // Process each transaction row
                ledgerData.reportData.forEach((item, index) => {
                  const debit = Number(item.debit) || 0;
                  const credit = Number(item.credit) || 0;

                  // Update running balance
                  runningBalance += debit - credit;

                  // Accumulate totals
                  totalDebit += debit;
                  totalCredit += credit;

                  rows.push(
                    <tr key={item.id}>
                      <td className="border border-gray-300 p-2 text-center">
                        {index + 1}
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        {item.chartOfHeadId}
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        {item.companyname}
                      </td>
                      {/* <td className='border border-gray-300 p-2'>
                        {item.name}
                      </td> */}
                      <td className="border border-gray-300 p-2 text-center">
                        <span className="text-md text-center font-bold">
                          {item.name}
                        </span>{" "}
                        <br />
                        {item.salesOrderDetails &&
                        item.salesOrderDetails.length > 0 ? (
                          item.salesOrderDetails.map((detail, idx) => (
                            <div key={idx} className="text-sm">
                              {detail.productName} - {detail.qty} *
                              {detail.salePrice} =
                              {(detail.qty * detail.salePrice).toLocaleString()}
                            </div>
                          ))
                        ) : (
                          <span className="text-sm text-gray-500">—</span>
                        )}
                      </td>
                      <td className="border border-gray-300 p-2 text-center text-blue-600">
                        {item.voucherNo}
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        {item.voucherType}
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        {item.voucherDate}
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        {debit}
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        {credit}
                      </td>
                      <td className="border border-gray-300 p-2 text-center text-blue-600">
                        {runningBalance.toLocaleString()}
                      </td>
                      <td className="border border-gray-300 p-2 text-center">
                        {item.note}
                      </td>
                      {/* <td className="border border-gray-300 p-2">{item.status}</td> */}
                    </tr>,
                  );
                });

                // Add Total row at the bottom
                rows.push(
                  <tr
                    key="total"
                    className={`font-bold text-black${
                      isDarkMode ? "bg-gray-800 text-gray-300" : "bg-gray-200"
                    }`}
                  >
                    <td
                      colSpan="7"
                      className="border border-gray-300 p-2 text-right"
                    >
                      {t("total")}
                    </td>
                    <td className="border border-gray-300 p-2 text-center">
                      {totalDebit.toLocaleString()}
                    </td>
                    <td className="border border-gray-300 p-2 text-center">
                      {totalCredit.toLocaleString()}
                    </td>
                    <td className="border border-gray-300 p-2 text-center">
                      {runningBalance.toLocaleString()}
                    </td>
                    <td className="border border-gray-300 p-2"></td>
                  </tr>,
                );

                return rows;
              })()}
            </tbody>
          </table>
        ) : (
          <p>{t("noData")}</p>
        )}
      </div>

      {/* Signature Section */}
      <div className="print-black mt-6 grid grid-cols-3 gap-6">
        <div>
          <Signature name={t("preparedBy")} />
        </div>
        <div>
          <Signature name={t("authorizedBy")} />
        </div>
        <div>
          <Signature name={t("approvedBy")} />
        </div>
      </div>
    </div>
  );
};

export default PrintChartHeadLedger;
