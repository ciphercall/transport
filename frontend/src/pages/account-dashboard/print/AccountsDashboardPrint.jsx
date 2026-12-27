import { forwardRef } from "react";
import GlobalCards from "@/pages/dashboard/GlobalCards.jsx";
import AccountsCashFlowChart from "@/pages/account-dashboard/AccountsCashFlowChart.jsx";
import AccountsDealerGroupChart from "@/pages/account-dashboard/AccountsDealerGroupChart.jsx";
import AccountsMonthlyChart from "@/pages/account-dashboard/AccountsMonthlyChart.jsx";

const fmt = (v) => Number(v ?? 0).toLocaleString("en-BD");

// ── section heading ──────────────────────────────────────────────────────────
function SectionTitle({ title }) {
  return (
    <h2
      style={{
        fontSize: 15,
        fontWeight: 700,
        color: "#1f2937",
        borderBottom: "1px solid #e5e7eb",
        paddingBottom: "2mm",
        marginBottom: "4mm",
        marginTop: 0,
      }}
    >
      {title}
    </h2>
  );
}

// ── print period summary grid ────────────────────────────────────────────────
function PrintPeriodSummary({ summary = {} }) {
  const items = [
    { label: "Total Debit", value: summary.totalDebit, color: "#dc2626" },
    { label: "Total Credit", value: summary.totalCredit, color: "#16a34a" },
    {
      label: "Transactions",
      value: summary.totalTransactions,
      color: "#2563eb",
    },
    { label: "Total Dealers", value: summary.totalDealers, color: "#7c3aed" },
    { label: "Customers", value: summary.customerCount, color: "#0d9488" },
    { label: "Suppliers", value: summary.supplierCount, color: "#ea580c" },
    { label: "Bank In", value: summary.bankIn, color: "#059669" },
    { label: "Bank Out", value: summary.bankOut, color: "#e11d48" },
  ];

  return (
    <div
      style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}
    >
      {items.map((s) => (
        <div
          key={s.label}
          style={{
            background: "#f9fafb",
            borderRadius: 6,
            padding: "6px 10px",
            border: "1px solid #e5e7eb",
          }}
        >
          <p
            style={{
              fontSize: 9,
              fontWeight: 700,
              color: "#9ca3af",
              textTransform: "uppercase",
              letterSpacing: 1,
              margin: "0 0 2px",
            }}
          >
            {s.label}
          </p>
          <p
            style={{ fontSize: 13, fontWeight: 700, color: s.color, margin: 0 }}
          >
            {typeof s.value === "number" && s.value > 999
              ? `৳ ${Number(s.value).toLocaleString("en-BD")}`
              : Number(s.value ?? 0).toLocaleString("en-BD")}
          </p>
        </div>
      ))}
    </div>
  );
}

// ── print bank table ─────────────────────────────────────────────────────────
function PrintBankTable({ data = [] }) {
  if (!data.length)
    return <p style={{ color: "#9ca3af", fontSize: 12 }}>No bank data</p>;

  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
      <thead>
        <tr style={{ background: "#f9fafb" }}>
          {[
            "#",
            "Account",
            "Code",
            "Debit (৳)",
            "Credit (৳)",
            "Balance (৳)",
          ].map((h) => (
            <th
              key={h}
              style={{
                padding: "6px 10px",
                textAlign: ["Debit (৳)", "Credit (৳)", "Balance (৳)"].includes(
                  h,
                )
                  ? "right"
                  : "left",
                fontWeight: 600,
                color: "#374151",
                borderBottom: "1px solid #e5e7eb",
                whiteSpace: "nowrap",
              }}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((b, i) => (
          <tr key={b.bankId ?? i} style={{ borderBottom: "1px solid #f3f4f6" }}>
            <td style={{ padding: "5px 10px", color: "#9ca3af" }}>{i + 1}</td>
            <td
              style={{ padding: "5px 10px", fontWeight: 600, color: "#111827" }}
            >
              {b.bankName}
            </td>
            <td style={{ padding: "5px 10px" }}>
              <span
                style={{
                  background: "#eef2ff",
                  color: "#4f46e5",
                  fontSize: 10,
                  fontWeight: 500,
                  padding: "1px 6px",
                  borderRadius: 4,
                }}
              >
                {b.bankCode}
              </span>
            </td>
            <td
              style={{
                padding: "5px 10px",
                textAlign: "right",
                color: "#dc2626",
                fontWeight: 500,
              }}
            >
              ৳ {Number(b.debit).toLocaleString("en-BD")}
            </td>
            <td
              style={{
                padding: "5px 10px",
                textAlign: "right",
                color: "#16a34a",
                fontWeight: 500,
              }}
            >
              ৳ {Number(b.credit).toLocaleString("en-BD")}
            </td>
            <td
              style={{
                padding: "5px 10px",
                textAlign: "right",
                color: "#2563eb",
                fontWeight: 700,
              }}
            >
              ৳ {Number(b.currentBalance).toLocaleString("en-BD")}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ── print transactions table ──────────────────────────────────────────────────
const PARTY_COLORS = {
  E: { bg: "#f3e8ff", text: "#6b21a8" },
  B: { bg: "#dbeafe", text: "#1e40af" },
  C: { bg: "#dcfce7", text: "#166534" },
  S: { bg: "#ffedd5", text: "#9a3412" },
};
const PARTY_LABEL = { E: "Employee", B: "Bank", C: "Customer", S: "Supplier" };

function PrintTransactionTable({ data = [] }) {
  if (!data.length)
    return <p style={{ color: "#9ca3af", fontSize: 12 }}>No transactions</p>;

  const totalDebit = data.reduce((s, t) => s + (t.debit ?? 0), 0);
  const totalCredit = data.reduce((s, t) => s + (t.credit ?? 0), 0);

  return (
    <>
      {/* totals row */}
      <div style={{ display: "flex", gap: 16, marginBottom: 8 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: "#dc2626" }}>
          Dr: ৳ {totalDebit.toLocaleString("en-BD")}
        </span>
        <span style={{ fontSize: 12, fontWeight: 600, color: "#16a34a" }}>
          Cr: ৳ {totalCredit.toLocaleString("en-BD")}
        </span>
      </div>

      <table
        style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}
      >
        <thead>
          <tr style={{ background: "#f9fafb" }}>
            {[
              "#",
              "Date",
              "Company",
              "Ledger",
              "Code",
              "Class / Group",
              "Type",
              "Debit (৳)",
              "Credit (৳)",
            ].map((h) => (
              <th
                key={h}
                style={{
                  padding: "5px 8px",
                  textAlign: ["Debit (৳)", "Credit (৳)"].includes(h)
                    ? "right"
                    : "left",
                  fontWeight: 600,
                  color: "#374151",
                  borderBottom: "1px solid #e5e7eb",
                  whiteSpace: "nowrap",
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((t, i) => {
            const party = PARTY_COLORS[t.partyType] ?? {
              bg: "#f3f4f6",
              text: "#374151",
            };
            return (
              <tr
                key={t.id ?? i}
                style={{
                  borderBottom: "1px solid #f3f4f6",
                  borderLeft: `2px solid ${t.debit > 0 ? "#f87171" : "#34d399"}`,
                }}
              >
                <td style={{ padding: "4px 8px", color: "#9ca3af" }}>
                  {i + 1}
                </td>
                <td
                  style={{
                    padding: "4px 8px",
                    color: "#6b7280",
                    whiteSpace: "nowrap",
                  }}
                >
                  {t.transactionDate}
                </td>
                <td
                  style={{
                    padding: "4px 8px",
                    color: "#374151",
                    maxWidth: 90,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {t.companyName}
                </td>
                <td
                  style={{
                    padding: "4px 8px",
                    fontWeight: 500,
                    color: "#111827",
                    maxWidth: 140,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {t.ledgerName?.replace(/^Suspense - /, "")}
                </td>
                <td style={{ padding: "4px 8px" }}>
                  <span
                    style={{
                      background: "#f3f4f6",
                      color: "#374151",
                      fontSize: 10,
                      fontFamily: "monospace",
                      padding: "1px 5px",
                      borderRadius: 3,
                    }}
                  >
                    {t.ledgerCode}
                  </span>
                </td>
                <td
                  style={{ padding: "4px 8px", color: "#6b7280", fontSize: 10 }}
                >
                  {t.className ? (
                    <>
                      {t.className} · {t.subGroupName}
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td style={{ padding: "4px 8px" }}>
                  <span
                    style={{
                      background: party.bg,
                      color: party.text,
                      fontSize: 9,
                      fontWeight: 600,
                      padding: "2px 6px",
                      borderRadius: 999,
                    }}
                  >
                    {PARTY_LABEL[t.partyType] ?? t.partyType}
                  </span>
                </td>
                <td
                  style={{
                    padding: "4px 8px",
                    textAlign: "right",
                    fontWeight: 600,
                    color: t.debit > 0 ? "#dc2626" : "#d1d5db",
                  }}
                >
                  {t.debit > 0
                    ? `৳ ${Number(t.debit).toLocaleString("en-BD")}`
                    : "—"}
                </td>
                <td
                  style={{
                    padding: "4px 8px",
                    textAlign: "right",
                    fontWeight: 600,
                    color: t.credit > 0 ? "#16a34a" : "#d1d5db",
                  }}
                >
                  {t.credit > 0
                    ? `৳ ${Number(t.credit).toLocaleString("en-BD")}`
                    : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}

// ════════════════════════════════════════════════════════════════════════════
const AccountsDashboardPrint = forwardRef(
  ({ selectedReports, reportData, startDate, endDate }, ref) => {
    const summaryCards = reportData?.cards ?? [];
    const summary = reportData?.summary ?? {};
    const incomeCards = reportData?.incomeExpense?.cards ?? [];
    const cashBankCards = reportData?.cashBank?.cards ?? [];
    const bankWise = reportData?.cashBank?.bankWise ?? [];
    const cashBankFlow = reportData?.cashBank?.cashBankFlow ?? [];
    const receivableCards = reportData?.receivablePayable?.cards ?? [];
    const dealerGroupWise =
      reportData?.receivablePayable?.dealerGroupWise ?? [];
    const monthlyData = reportData?.charts?.monthlyIncomeExpense ?? [];
    const transactions = reportData?.data?.transactions ?? [];

    const sections = [
      {
        key: "summaryCards",
        title: "Summary Cards",
        content: <GlobalCards cards={summaryCards} loading={false} />,
      },
      {
        key: "periodSummary",
        title: "Period Summary",
        content: <PrintPeriodSummary summary={summary} />,
      },
      {
        key: "incomeExpenseCards",
        title: "📈 Income & Expense",
        content: <GlobalCards cards={incomeCards} loading={false} />,
      },
      {
        key: "cashBankCards",
        title: "🏦 Cash & Bank Cards",
        content: <GlobalCards cards={cashBankCards} loading={false} />,
      },
      {
        key: "receivableCards",
        title: "🧾 Receivable & Payable",
        content: <GlobalCards cards={receivableCards} loading={false} />,
      },
      {
        key: "cashFlowChart",
        title: "Cash & Bank Flow",
        content: (
          <AccountsCashFlowChart
            data={cashBankFlow}
            loading={false}
            printMode
          />
        ),
      },
      {
        key: "dealerGroupChart",
        title: "Dealer Group Balance",
        content: (
          <AccountsDealerGroupChart
            data={dealerGroupWise}
            loading={false}
            printMode
          />
        ),
      },
      {
        key: "monthlyChart",
        title: "Monthly Income vs Expense",
        content: (
          <AccountsMonthlyChart data={monthlyData} loading={false} printMode />
        ),
      },
      {
        key: "bankTable",
        title: "🏦 Bank / Cash Accounts",
        content: <PrintBankTable data={bankWise} />,
      },
      {
        key: "transactionTable",
        title: "📒 Transactions",
        content: <PrintTransactionTable data={transactions} />,
      },
    ];

    const activeSections = sections?.filter((s) =>
      selectedReports.includes(s.key),
    );

    return (
      <div
        ref={ref}
        style={{
          backgroundColor: "#ffffff",
          padding: "10mm",
          color: "#111827",
        }}
      >
        {/* Global header */}
        <div
          style={{
            borderBottom: "2px solid #e5e7eb",
            marginBottom: "6mm",
            paddingBottom: "3mm",
          }}
        >
          <h1
            style={{
              fontSize: 20,
              fontWeight: 700,
              margin: "0 0 2px",
              color: "#111827",
            }}
          >
            💰 Accounts Dashboard Report
          </h1>
          <p style={{ fontSize: 12, color: "#6b7280", margin: 0 }}>
            Period: {startDate} — {endDate}
          </p>
        </div>

        {activeSections.map((section) => (
          <div key={section.key} style={{ marginBottom: "8mm" }}>
            <SectionTitle title={section.title} />
            {section.content}
          </div>
        ))}
      </div>
    );
  },
);

AccountsDashboardPrint.displayName = "AccountsDashboardPrint";
export default AccountsDashboardPrint;
