import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";

// UI Components
import Card from "@/components/ui/Card";
import Th from "@/components/ui/print-table/Th";
import Td from "@/components/ui/print-table/Td";
import Button from "@/components/ui/Button";
import LetterHead from "@/components/encaps/print/LetterHead";
import Signature from "@/components/ui/Signature";

// Services
import BankListService from "@/services/BankListService";
import { useTranslation } from "react-i18next";

const PrintBankList = () => {
  const { t, i18n } = useTranslation("translation", { keyPrefix: "bankListPage" });
  const columns = ["id", "company", "bankInfo", "balance", "accountType", "branch", "accountHolder", "routingNo", "isMobileBanking", "isCash", "phone", "address", "note", "status"].map((key) => t(`columns.${key}`));
  // State for bank lists
  const [banklists, setBankLists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Get search parameters from URL
  const [searchParams] = useSearchParams();

  async function getAll(sp = null) {
    try {
      setIsLoading(true);

      let filterBankName,
        filterBankBranch,
        filterAccountType,
        filterAccountNo,
        filterStatus;

      if (sp) {
        filterBankName = sp.get("filterBankName");
        filterBankBranch = sp.get("filterBankBranch");
        filterAccountType = sp.get("filterAccountType");
        filterAccountNo = sp.get("filterAccountNo");
        filterStatus = sp.get("filterStatus");
      }

      // Fetch bank list data
      const data = await new BankListService().getAll(
        filterBankName,
        filterBankBranch,
        filterAccountType,
        filterAccountNo,
        filterStatus,
      );
      setBankLists(data);
    } catch (err) {
      console.error("Error fetching bank list:", err);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    getAll(searchParams);
  }, []);

  // Function to trigger printing
  function print() {
    window.print();
  }

  // Calculate total balance
  const totalBalance = banklists.reduce(
    (sum, bank) => sum + (parseFloat(bank.partyCurrentBalance) || 0),
    0,
  );

  return (
    <div>
      <LetterHead />

      <div className="mb-4 flex gap-4 print:hidden">
        <Button
          onClick={() => print()}
          text={t("actions.print")}
          icon={"heroicons:printer"}
          className="btn-sm bg-success-600"
          textColor="text-black"
        />
        <Link to="/bank-lists">
          <Button
            text={t("actions.goBack")}
            icon={"heroicons:arrow-left"}
            className="btn-sm bg-primary-600"
            textColor="text-black"
          />
        </Link>
      </div>
      {/* Show loader while fetching data */}
      {isLoading ? (
        <div className="text-center text-lg font-semibold">{t("print.loading")}</div>
      ) : (
        <>
          {/* Display Total Balance */}
          {/* <div className='mt-4 text-lg font-semibold'>
            {t("print.totalBalance")}: {totalBalance.toFixed(2)}
          </div> */}

          {/* Bank List Header with Total Balance */}
          <div className="mb-2 mt-4 flex items-center justify-between">
            <div className="whitespace-nowrap text-lg font-semibold">
              {t("print.totalBalance")}: {totalBalance.toFixed(2)}
            </div>
            <div className="flex-1 text-center">
              <h2 className="text-xl font-bold">{t("print.title")}</h2>
            </div>
          </div>

          {/* Display Table */}
          <table className="mt-4 min-w-full table-fixed border-collapse border border-slate-600 dark:border-slate-700">
            <thead>
              <tr>
                {columns.map((column, i) => (
                  <Th key={i}>{column}</Th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white">
              {banklists.length > 0 ? (
                banklists.map((bank, i) => (
                  <tr key={i}>
                    <Td>{bank.id}</Td>
                    <Td>{(i18n.resolvedLanguage === "bn" ? bank.company?.nameBn : bank.company?.nameEn) || bank.company?.nameEn || t("notAvailable")}</Td>
                    <Td>
                      {bank.bankName} ({bank.shortName || t("notAvailable")}) -{" "}
                      {bank.accountNo}
                    </Td>
                    <Td>{bank.partyCurrentBalance || "0.00"}</Td>
                    <Td>{bank.bankaAccountType}</Td>
                    <Td>{bank.bankBranch || t("notAvailable")}</Td>
                    <Td>{bank.accountHolder}</Td>
                    <Td>{bank.routingNo || t("notAvailable")}</Td>

                    <Td>
                      {bank?.isMobileBanking === "yes"
                        ? t("mobileBanking")
                        : t("notMobileBanking")}
                    </Td>
                    <Td>{bank?.isCash ? t("cash") : t("notCash")}</Td>
                    <Td>{bank.contactNo || t("notAvailable")}</Td>
                    <Td>{bank.bankAddress || t("notAvailable")}</Td>
                    <Td>{bank.note || t("notAvailable")}</Td>
                    <Td>{t(`statuses.${bank.status}`, { defaultValue: bank.status || t("notAvailable") })}</Td>
                  </tr>
                ))
              ) : (
                <tr>
                  <Td
                    colSpan={columns.length}
                    className="text-center text-lg font-semibold"
                  >
                    {t("print.noData")}
                  </Td>
                </tr>
              )}
            </tbody>
          </table>
        </>
      )}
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

export default PrintBankList;
