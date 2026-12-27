import { useState, useEffect, useCallback } from "react";
import Th from "@/components/ui/print-table/Th";
import Td from "@/components/ui/print-table/Td";
// Services

import { Link, useSearchParams } from "react-router-dom";
import Button from "@/components/ui/Button";
import LetterHead from "@/components/encaps/print/LetterHead";
import PaymentPayableInfoService from "@/services/PaymentPayableInfoService";
import { paymentModeMapping } from "@/util/data";
import Signature from "@/components/ui/Signature";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";

const PrintPayablePayment = () => {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "paymentPayablePage",
  });
  const columns = [
    "id", "voucherNo", "company", "dealer", "amount", "paidType",
    "paidDate", "paymentType", "paymentMode", "paymentFor", "invoiceType",
    "transactionNo", "reference", "chequeNo", "chequeDate", "note", "status",
  ];
  // payment payable info list
  const [ppinfos, setPaymentPayableInfos] = useState([]);

  // This gets the params from URL
  const [searchParams] = useSearchParams();

  const getAll = useCallback(async (sp = null) => {
    try {
      // Declare variables like this
      let filterPpInfoId, filterDealer, filterBank, filterStatus, start, end;
      // if sp exists then take the values conditionally
      if (sp) {
        filterPpInfoId = sp.get("filterPpInfoId");
        filterDealer = sp.get("filterDealer");
        filterBank = sp.get("filterBank");
        filterStatus = sp.get("filterStatus");
        start = sp.get("start");
        end = sp.get("end");
      }
      const data = await new PaymentPayableInfoService().getAll(
        filterPpInfoId,
        filterDealer,
        filterBank,
        filterStatus,
        start,
        end,
      );

      const transformedData = data.map((pri) => ({
        ...pri,
        paymentMode: paymentModeMapping[pri.paymentMode] || t("unknown"),
      }));

      setPaymentPayableInfos(transformedData);
    } catch (err) {
      console.log(err);
    }
  }, [t]);

  function print() {
    window.print();
  }

  // Runs once, to get data
  useEffect(() => {
    // Call with params from URL
    getAll(searchParams);
  }, [getAll, searchParams, i18n.resolvedLanguage]);

  return (
    <div>
      <LetterHead />

      <div className="flex gap-4 print:hidden">
        <Button
          onClick={() => print()}
          text={t("actions.print")}
          icon={"heroicons:printer"}
          className="btn-sm bg-success-600"
          textColor="text-black"
        />
        <Link to="/pp-infos">
          <Button
            text={t("actions.goBack")}
            icon={"heroicons:arrow-left"}
            className="btn-sm bg-primary-600"
            textColor="text-black"
          />
        </Link>
      </div>
      <h2 className="mb-2 text-center text-xl font-bold">
        {t("print.title")}
      </h2>
      <div className="overflow-x-auto">
      <table className="mt-4 min-w-full table-fixed border-collapse border border-slate-600 text-[10px] dark:border-slate-700">
        <thead>
          <tr>
            {columns.map((column) => (
              <Th key={column}>{t(`columns.${column}`)}</Th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white">
          {ppinfos.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="border border-slate-400 p-4 text-center"
              >
                {t("noData")}
              </td>
            </tr>
          ) : ppinfos.map((ppi, i) => (
            <tr key={i}>
              <Td>{ppi.id}</Td>
              <Td>{ppi.voucherNo}</Td>
              <Td>
                {(i18n.resolvedLanguage === "bn"
                  ? ppi.company?.nameBn
                  : ppi.company?.nameEn) ||
                  ppi.company?.nameEn ||
                  t("notAvailable")}
              </Td>
              <Td>{ppi.dealer?.tradeName || t("notAvailable")}</Td>
              <Td>{ppi.amount}</Td>
              <Td>{ppi.paidType || t("notAvailable")}</Td>
              <Td>
                {ppi.paidDate && dayjs(ppi.paidDate).isValid()
                  ? dayjs(ppi.paidDate).format("DD/MM/YYYY")
                  : t("notAvailable")}
              </Td>
              <Td>{ppi.bank?.bankName || t("notAvailable")}</Td>
              <Td>{ppi.paymentMode}</Td>
              <Td>{ppi.pFor?.name || t("notAvailable")}</Td>
              <Td>{ppi.invoiceType || t("notAvailable")}</Td>
              <Td>{ppi.trxId || t("notAvailable")}</Td>
              <Td>{ppi.ref || t("notAvailable")}</Td>
              <Td>{ppi.checkNo || t("notAvailable")}</Td>
              <Td>
                {ppi.checkDate && dayjs(ppi.checkDate).isValid()
                  ? dayjs(ppi.checkDate).format("DD/MM/YYYY")
                  : t("notAvailable")}
              </Td>
              <Td>{ppi.note || t("notAvailable")}</Td>
              <Td>
                {ppi?.status === 0
                  ? t("statuses.pending")
                  : ppi?.status === 1
                    ? t("statuses.approved")
                    : t("statuses.rejected")}
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {/* Signature Section */}
      <div className="mt-6 hidden w-full justify-between text-sm print:flex">
        <div className="text-center">
          <Signature name={t("print.preparedBy")} />
        </div>
        <div className="text-center">
          <Signature name={t("print.approvedBy")} />
        </div>
      </div>
      <style>
        {`
          @page { size: A4 landscape; margin: 8mm; }
          @media print {
            table { width: 100%; font-size: 8px !important; }
            th, td { padding: 2px !important; }
            thead { display: table-header-group; }
            tr { break-inside: avoid; }
          }
        `}
      </style>
    </div>
  );
};

export default PrintPayablePayment;
