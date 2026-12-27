import { useTranslation } from "react-i18next";
export default function AccountsBankTable({ data = [], loading }) {
  const { t } = useTranslation("translation", { keyPrefix: "accountDashboard" });
  return (
    <div className="rounded-xl border bg-gradient-to-br from-white shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      <div className="p-4">
        <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100 sm:text-base">🏦 {t("bankCashAccounts")}</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-[480px] w-full border-collapse text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              {["#",t("account"),t("code"),t("debit"),t("credit"),t("balance")].map(h => (
                <th key={h} className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold text-gray-600 dark:text-gray-300">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="py-8 text-center text-sm text-gray-400">{t("loading")}</td></tr>
            ) : data.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-sm text-gray-400">{t("noBankData")}</td></tr>
            ) : data.map((b, i) => (
              <tr key={b.bankId} className="border-t border-gray-100 hover:bg-gray-50 dark:border-gray-700/50 dark:hover:bg-gray-800/40">
                <td className="px-3 py-2 text-xs text-gray-400">{i + 1}</td>
                <td className="px-3 py-2">
                  <p className="text-xs font-semibold text-gray-800 dark:text-gray-100">{b.bankName}</p>
                </td>
                <td className="px-3 py-2">
                  <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                    {b.bankCode}
                  </span>
                </td>
                <td className="px-3 py-2 text-right text-xs text-rose-600 dark:text-rose-400">
                  ৳ {Number(b.debit).toLocaleString("en-BD")}
                </td>
                <td className="px-3 py-2 text-right text-xs text-emerald-600 dark:text-emerald-400">
                  ৳ {Number(b.credit).toLocaleString("en-BD")}
                </td>
                <td className="px-3 py-2 text-right text-xs font-bold text-blue-600 dark:text-blue-400">
                  ৳ {Number(b.currentBalance).toLocaleString("en-BD")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
