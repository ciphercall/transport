const GRADIENTS = [
  "bg-gradient-to-br from-violet-500/80  via-purple-400/70  to-fuchsia-600/80  dark:from-violet-500/60  dark:via-purple-400/50  dark:to-fuchsia-600/50",
  "bg-gradient-to-br from-sky-500/80     via-blue-400/70    to-indigo-600/80   dark:from-sky-500/60     dark:via-blue-400/50    dark:to-indigo-600/50",
  "bg-gradient-to-br from-emerald-500/80 via-teal-400/70    to-green-600/80    dark:from-emerald-500/60 dark:via-teal-400/50    dark:to-green-600/50",
  "bg-gradient-to-br from-orange-500/80  via-amber-400/70   to-yellow-500/80   dark:from-orange-500/60  dark:via-amber-400/50   dark:to-yellow-500/50",
  "bg-gradient-to-br from-pink-500/80    via-fuchsia-400/70 to-rose-600/80     dark:from-pink-500/60    dark:via-fuchsia-400/50 dark:to-rose-600/50",
  "bg-gradient-to-br from-red-500/80     via-rose-400/70    to-orange-600/80   dark:from-red-500/60     dark:via-rose-400/50    dark:to-orange-600/50",
];

const ICONS = {
  totalJobs:    "🔧",
  openJobs:     "📂",
  completedJobs:"✅",
  billedJobs:   "🧾",
  partsCost:    "🔩",
  grandTotal:   "💰",
};

export default function MaintenanceJobCards({ cards = [], loading }) {
  const display = cards.length > 0 ? cards : Array(6).fill(null);
  return (
    <div className="rounded-xl border bg-gradient-to-br from-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      <h2 className="mb-3 text-sm font-semibold text-gray-800 dark:text-gray-100 sm:text-base">
        🔧 Maintenance Jobs
      </h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {display.map((card, i) => (
          <div
            key={card?.key ?? i}
            className={`relative overflow-hidden rounded-lg p-2.5 text-gray-800 shadow dark:text-gray-100 sm:p-3 ${GRADIENTS[i % GRADIENTS.length]}`}
          >
            <span className="absolute -right-1 -top-1 select-none text-3xl opacity-20">
              {ICONS[card?.key] ?? "📦"}
            </span>
            <p className="text-[9px] font-bold uppercase tracking-widest text-gray-800 dark:text-gray-100">
              {loading ? "—" : (card?.label ?? "—")}
            </p>
            <p className="mt-1 text-lg font-bold">
              {loading
                ? "..."
                : Number(card?.value ?? 0).toLocaleString("en-BD")}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
