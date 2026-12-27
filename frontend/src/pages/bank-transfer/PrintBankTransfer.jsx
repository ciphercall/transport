import { useState, useEffect } from "react";
import Card from "@/components/ui/Card";
import Th from "@/components/ui/print-table/Th";
import Td from "@/components/ui/print-table/Td";
// Services

import { Link, useSearchParams } from "react-router-dom";
import Button from "@/components/ui/Button";
import LetterHead from "@/components/encaps/print/LetterHead";
import BankTransferInfoService from "./../../services/BankTransferInfoService";
import { useTranslation } from "react-i18next";

const PrintBankTransfer = () => {
  const { t } = useTranslation("translation", { keyPrefix: "bankTransferPage" });
  const columns = ["id", "btrId", "transferDate", "bankFrom", "bankTo", "transferType", "transferPurpose", "transferMode", "transactionId", "chequeNo", "chequeDate", "amount", "note", "status"].map((key) => t(`columns.${key}`));
  // bank transfer list
  const [banktransfers, setBankTransfers] = useState([]);

  // This gets the params from URL
  const [searchParams] = useSearchParams();

  async function getAll(sp = null) {
    try {
      // Declare variables like this
      let filterBtInfoId, filterTransferMode, filterStatus, start, end;
      // if sp exists then take the values conditionally
      if (sp) {
        filterBtInfoId = sp.get("filterBtInfoId");
        filterTransferMode = sp.get("filterTransferMode");
        filterStatus = sp.get("filterStatus");
        start = sp.get("start");
        end = sp.get("end");
      }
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
  }

  function print() {
    window.print();
  }

  // Runs once, to get data
  useEffect(() => {
    // Call with params from URL
    getAll(searchParams);
  }, []);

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
        <Link to="/bt-infos">
          <Button
            text={t("actions.goBack")}
            icon={"heroicons:arrow-left"}
            className="btn-sm bg-primary-600"
            textColor="text-black"
          />
        </Link>
      </div>
      <h2 className="mb-2 text-center text-xl font-bold">{t("print.title")}</h2>

      <table className="mt-4 min-w-full table-fixed border-collapse border border-slate-600 dark:border-slate-700">
        <thead>
          <tr>
            {columns.map((column, i) => (
              <Th key={i}>{column}</Th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white">
          {banktransfers.length > 0 ? banktransfers.map((bti, i) => (
            <tr key={i}>
              <Td>{bti.id}</Td>
              <Td>{bti.btrId}</Td>
              <Td>{bti.transactionDate}</Td>
              {/* <Td>{bti.company?.nameEn}</Td>
              <Td>{bti.sector?.name}</Td>
              <Td>{bti.accountLedgerName?.name}</Td> */}
              <Td>{bti.bankFrom?.bankName}</Td>
              <Td>{bti.bankTo?.bankName}</Td>
              <Td>{bti.transferType}</Td>
              <Td>{bti.trPurpose}</Td>
              <Td>{t(`transferModes.${bti.modeOfTransfer}`, { defaultValue: bti.modeOfTransfer })}</Td>
              <Td>{bti.transactionId || t("notAvailable")}</Td>
              <Td>{bti.chequeNo || t("notAvailable")}</Td>
              <Td>{bti.chequeDate || t("notAvailable")}</Td>
              <Td>{bti.amount}</Td>
              {/* <Td>{bti.particular}</Td> */}
              <Td>{bti.note}</Td>
              <Td>{t(`statuses.${bti.status}`, { defaultValue: bti.status })}</Td>
            </tr>
          )) : (
            <tr><Td colSpan={columns.length} className="text-center">{t("print.noData")}</Td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default PrintBankTransfer;
