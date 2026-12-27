import { useTranslation } from "react-i18next";

const GRADIENTS = [
  "bg-gradient-to-br from-emerald-500/80 via-teal-400/70    to-green-600/80    dark:from-emerald-500/60 dark:via-teal-400/50    dark:to-green-600/50",
  "bg-gradient-to-br from-rose-500/80    via-red-400/70     to-pink-600/80     dark:from-rose-500/60    dark:via-red-400/50     dark:to-pink-600/50",
  "bg-gradient-to-br from-blue-500/80    via-cyan-400/70    to-indigo-600/80   dark:from-blue-500/60    dark:via-cyan-400/50    dark:to-indigo-600/50",
  "bg-gradient-to-br from-orange-500/80  via-amber-400/70   to-yellow-500/80   dark:from-orange-500/60  dark:via-amber-400/50   dark:to-yellow-500/50",
  "bg-gradient-to-br from-teal-500/80    via-sky-400/70     to-cyan-600/80     dark:from-teal-500/60    dark:via-sky-400/50     dark:to-cyan-600/50",
  "bg-gradient-to-br from-violet-500/80  via-purple-400/70  to-fuchsia-600/80  dark:from-violet-500/60  dark:via-purple-400/50  dark:to-fuchsia-600/50",
  "bg-gradient-to-br from-sky-500/80     via-blue-400/70    to-indigo-600/80   dark:from-sky-500/60     dark:via-blue-400/50    dark:to-indigo-600/50",
  "bg-gradient-to-br from-lime-500/80    via-green-400/70   to-emerald-600/80  dark:from-lime-500/60    dark:via-green-400/50   dark:to-emerald-600/50",
];

const ICONS = {
  totalIncome:      "📈",
  totalExpense:     "📉",
  profit:           "💹",
  loss:             "🔴",
  totalReceivable:  "🧾",
  totalPayable:     "💳",
  bankBalance:      "🏦",
  totalCollection:  "💰",
};

export default function AccountsSummaryCards({ cards = [], loading }) {
  const { t } = useTranslation("translation", { keyPrefix: "accountDashboard" });
  const labelKeys = {
    customers: "customers",
    suppliers: "suppliers",
    customer: "customers",
    supplier: "suppliers",
    customerCount: "customers",
    supplierCount: "suppliers",
    totalCustomers: "customers",
    totalSuppliers: "suppliers",
    "customer count": "customers",
    "supplier count": "suppliers",
    "total customers": "customers",
    "total suppliers": "suppliers",
    "গ্রাহক": "customers",
    "সরবরাহকারী": "suppliers",
  };
  const display = cards.length > 0 ? cards : Array(8).fill(null);
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
      {display.map((card, i) => (
        <div key={card?.key ?? i}
          className={`relative overflow-hidden rounded-xl p-3 text-white shadow-md sm:p-4 ${GRADIENTS[i % GRADIENTS.length]}`}>
          <span className="absolute -right-1 -top-1 select-none text-4xl opacity-20 sm:text-5xl">
            {ICONS[card?.key] ?? "💵"}
          </span>
          <p className="text-[9px] font-bold uppercase tracking-widest text-white/80 sm:text-[10px]">
            {loading ? "—" : (() => {
              const normalized = String(card?.key || card?.label || "")
                .replace(/([a-z])([A-Z])/g, "$1 $2")
                .replace(/[_-]/g, " ").trim().toLowerCase();
              const key = labelKeys[normalized] || labelKeys[String(card?.key || "")] || card?.key;
              return t(`cards.${key}`, {
                defaultValue: t(key, { defaultValue: card?.label ?? "—" }),
              });
            })()}
          </p>
          <p className="mt-1 truncate text-sm font-bold leading-tight sm:text-lg">
            {loading ? "..." : Number(card?.value ?? 0).toLocaleString("en-BD")}
          </p>
        </div>
      ))}
    </div>
  );
}
