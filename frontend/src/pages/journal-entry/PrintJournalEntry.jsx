import { useState, useEffect, useCallback } from "react";
import Th from "@/components/ui/print-table/Th";
import Td from "@/components/ui/print-table/Td";
// Services

import { Link, useSearchParams } from "react-router-dom";
import Button from "@/components/ui/Button";
import LetterHead from "@/components/encaps/print/LetterHead";
import JournalEntryService from "@/services/JournalEntryService";
import Signature from "@/components/ui/Signature";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";

const PrintJournalEntry = () => {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "journalEntryPage",
  });
  const columns = [
    "id", "voucherNo", "company", "debitSubGroup", "debitLedger",
    "creditSubGroup", "creditLedger", "amount", "voucherDate",
    "transaction", "reference", "chequeNo", "chequeDate", "note", "status",
  ];
  // Journal entry list
  const [jentries, setJournalEntries] = useState([]);

  // This gets the params from URL
  const [searchParams] = useSearchParams();

  const getAll = useCallback(async (sp = null) => {
    try {
      // Declare variables like this
      let filterJrEntryId,
        filterCompany,
        filterDebitHead,
        filterCreditHead,
        filterStatus,
        start,
        end;
      // if sp exists then take the values conditionally
      if (sp) {
        filterJrEntryId = sp.get("filterJrEntryId");
        filterCompany = sp.get("filterCompany");
        filterDebitHead = sp.get("filterDebitHead");
        filterCreditHead = sp.get("filterCreditHead");
        filterStatus = sp.get("filterStatus");
        start = sp.get("start");
        end = sp.get("end");
      }
      const data = await new JournalEntryService().getAll(
        filterJrEntryId,
        filterCompany,
        filterDebitHead,
        filterCreditHead,
        filterStatus,
        start,
        end,
      );
      setJournalEntries(data);
    } catch (err) {
      console.log(err);
    }
  }, []);

  function print() {
    window.print();
  }

  // Runs once, to get data
  useEffect(() => {
    // Call with params from URL
    getAll(searchParams);
  }, [getAll, searchParams]);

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
        <Link to="/j-entries">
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
          {jentries.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="border border-slate-400 p-4 text-center"
              >
                {t("noData")}
              </td>
            </tr>
          ) : jentries.map((jen, i) => (
            <tr key={i}>
              <Td>{jen.id}</Td>
              <Td>{jen.voucherNo}</Td>
              <Td>
                {(i18n.resolvedLanguage === "bn"
                  ? jen.company?.nameBn
                  : jen.company?.nameEn) ||
                  jen.company?.nameEn ||
                  t("notAvailable")}
              </Td>
              <Td>{jen.debitSubGroup?.name || t("notAvailable")}</Td>
              <Td>{jen.debitHead?.name || t("notAvailable")}</Td>
              <Td>{jen.creditSubGroup?.name || t("notAvailable")}</Td>
              <Td>{jen.creditHead?.name || t("notAvailable")}</Td>
              <Td>{jen.debit}</Td>
              <Td>
                {jen.voucherDate && dayjs(jen.voucherDate).isValid()
                  ? dayjs(jen.voucherDate).format("DD/MM/YYYY")
                  : t("notAvailable")}
              </Td>
              {/* <Td>{jen.approvedDate}</Td> */}
              <Td>{jen.trxId || t("notAvailable")}</Td>
              <Td>{jen.ref || t("notAvailable")}</Td>
              <Td>{jen.checkNo || t("notAvailable")}</Td>
              <Td>
                {jen.checkDate && dayjs(jen.checkDate).isValid()
                  ? dayjs(jen.checkDate).format("DD/MM/YYYY")
                  : t("notAvailable")}
              </Td>
              <Td>{jen.note || t("notAvailable")}</Td>
              <Td>
                {jen?.status === 0
                  ? t("statuses.pending")
                  : jen?.status === 1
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

export default PrintJournalEntry;
