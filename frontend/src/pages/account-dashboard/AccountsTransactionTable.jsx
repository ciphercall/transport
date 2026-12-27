import { useState } from "react";
import { useTranslation } from "react-i18next";

const PARTY_BADGE = {
  E: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  B: "bg-blue-100   text-blue-700   dark:bg-blue-900/30   dark:text-blue-400",
  C: "bg-green-100  text-green-700  dark:bg-green-900/30  dark:text-green-400",
  S: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
};
const PARTY_LABEL = { E: "Employee", B: "Bank", C: "Customer", S: "Supplier" };

export default function AccountsTransactionTable({ data = [], loading }) {
  const { t: tr } = useTranslation("translation", { keyPrefix: "accountDashboard" });
  const [search, setSearch] = useState("");
  const [page,   setPage]   = useState(1);
  const [filter, setFilter] = useState("all"); // all | debit | credit
  const PER_PAGE = 15;

  const q = search.toLowerCase();
  const filtered = data.filter((t) => {
    const matchSearch =
      t.ledgerName?.toLowerCase().includes(q) ||
      t.ledgerCode?.toLowerCase().includes(q) ||
      t.companyName?.toLowerCase().includes(q) ||
      t.groupName?.toLowerCase().includes(q) ||
      t.transactionDate?.includes(q);
    const matchFilter =
      filter === "all" ? true :
      filter === "debit"  ? t.debit  > 0 :
      filter === "credit" ? t.credit > 0 : true;
    return matchSearch && matchFilter;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated  = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const totalDebit  = filtered.reduce((s, t) => s + (t.debit  ?? 0), 0);
  const totalCredit = filtered.reduce((s, t) => s + (t.credit ?? 0), 0);

  return (
    <div className="rounded-xl border bg-gradient-to-br from-white shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">

      {/* Header */}
      <div className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100 sm:text-base">
            📒 {tr("transactions")}
            <span className="ml-2 text-xs font-normal text-gray-400">({filtered.length})</span>
          </h2>
          {/* debit / credit totals */}
          <div className="mt-1 flex gap-3 text-xs">
            <span className="text-rose-600 dark:text-rose-400">Dr: ৳ {totalDebit.toLocaleString("en-BD")}</span>
            <span className="text-emerald-600 dark:text-emerald-400">Cr: ৳ {totalCredit.toLocaleString("en-BD")}</span>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {/* filter tabs */}
          <div className="flex rounded-lg border border-gray-200 dark:border-gray-600 overflow-hidden text-xs">
            {["all","debit","credit"].map((f) => (
              <button key={f} onClick={() => { setFilter(f); setPage(1); }}
                className={`px-3 py-1.5 capitalize font-medium transition-colors ${
                  filter === f
                    ? "bg-green-500 text-white"
                    : "text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
                }`}>{tr(`filters.${f}`)}</button>
            ))}
          </div>
          <input type="text" placeholder={tr("searchPlaceholder")} value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full rounded border border-gray-300 px-3 py-1.5 text-sm outline-none hover:border-green-500 focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 sm:w-52"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-[640px] w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-gray-50 dark:bg-gray-800">
            <tr>
              {["#",tr("date"),tr("company"),tr("ledger"),tr("code"),tr("classGroup"),tr("type"),tr("debit"),tr("credit")].map(h => (
                <th key={h} className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold text-gray-600 dark:text-gray-300">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} className="py-10 text-center text-sm text-gray-400">{tr("loading")}</td></tr>
            ) : paginated.length === 0 ? (
              <tr><td colSpan={9} className="py-10 text-center text-sm text-gray-400">{tr("noTransactions")}</td></tr>
            ) : paginated.map((t, i) => (
              <tr key={t.id}
                className={`border-t border-gray-100 transition-colors hover:bg-gray-50 dark:border-gray-700/60 dark:hover:bg-gray-800/50 ${
                  t.debit > 0 ? "border-l-2 border-l-rose-400" : "border-l-2 border-l-emerald-400"
                }`}>
                <td className="px-3 py-2 text-xs text-gray-400">{(page - 1) * PER_PAGE + i + 1}</td>

                {/* Date */}
                <td className="whitespace-nowrap px-3 py-2 text-xs text-gray-500 dark:text-gray-400">{t.transactionDate}</td>

                {/* Company */}
                <td className="max-w-[100px] truncate px-3 py-2 text-xs text-gray-600 dark:text-gray-300" title={t.companyName}>
                  {t.companyName}
                </td>

                {/* Ledger */}
                <td className="px-3 py-2">
                  <p className="max-w-[160px] truncate text-xs font-medium text-gray-800 dark:text-gray-100" title={t.ledgerName}>
                    {t.ledgerName?.replace(/^Suspense - /, "")}
                  </p>
                </td>

                {/* Code */}
                <td className="px-3 py-2">
                  <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-mono text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                    {t.ledgerCode}
                  </span>
                </td>

                {/* Class / Group */}
                <td className="px-3 py-2 text-xs text-gray-500 dark:text-gray-400">
                  {t.className
                    ? <><span className="font-medium text-gray-700 dark:text-gray-200">{t.className}</span> · {t.subGroupName}</>
                    : <span className="italic text-gray-400">—</span>
                  }
                </td>

                {/* Party type badge */}
                <td className="px-3 py-2">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${PARTY_BADGE[t.partyType] ?? "bg-gray-100 text-gray-600"}`}>
                    {tr(`party.${t.partyType}`, { defaultValue: PARTY_LABEL[t.partyType] ?? t.partyType })}
                  </span>
                </td>

                {/* Debit */}
                <td className={`px-3 py-2 text-right text-xs font-semibold ${t.debit > 0 ? "text-rose-600 dark:text-rose-400" : "text-gray-300 dark:text-gray-600"}`}>
                  {t.debit > 0 ? `৳ ${Number(t.debit).toLocaleString("en-BD")}` : "—"}
                </td>

                {/* Credit */}
                <td className={`px-3 py-2 text-right text-xs font-semibold ${t.credit > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-gray-300 dark:text-gray-600"}`}>
                  {t.credit > 0 ? `৳ ${Number(t.credit).toLocaleString("en-BD")}` : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col gap-2 border-t border-gray-100 px-4 py-3 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs text-gray-500">{tr("pageOf", { page, totalPages, count: filtered.length })}</span>
          <div className="flex flex-wrap gap-1">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
              className="rounded border border-gray-200 px-2 py-1 text-xs disabled:opacity-40 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800">← {tr("prev")}</button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pg = Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
              return (
                <button key={pg} onClick={() => setPage(pg)}
                  className={`rounded border px-2 py-1 text-xs ${pg === page ? "border-green-500 bg-green-500 text-white" : "border-gray-200 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800"}`}>
                  {pg}
                </button>
              );
            })}
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="rounded border border-gray-200 px-2 py-1 text-xs disabled:opacity-40 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800">{tr("next")} →</button>
          </div>
        </div>
      )}
    </div>
  );
}
