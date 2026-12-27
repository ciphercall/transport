const GRADIENTS = [
  "bg-gradient-to-br from-blue-500/80    via-cyan-400/70   to-indigo-600/80   dark:from-blue-500/60   dark:via-cyan-400/50   dark:to-indigo-600/50",
  "bg-gradient-to-br from-amber-400/80   via-yellow-300/70 to-orange-500/80   dark:from-amber-400/60  dark:via-yellow-300/50 dark:to-orange-500/50",
  "bg-gradient-to-br from-emerald-500/80 via-lime-400/70   to-green-600/80    dark:from-emerald-500/60 dark:via-lime-400/50  dark:to-green-600/50",
  "bg-gradient-to-br from-teal-500/80    via-sky-400/70    to-cyan-600/80     dark:from-teal-500/60   dark:via-sky-400/50   dark:to-cyan-600/50",
  "bg-gradient-to-br from-rose-500/80    via-red-400/70    to-pink-600/80     dark:from-rose-500/60   dark:via-red-400/50   dark:to-pink-600/50",
];

const ICONS = {
  totalRequests:      "📋",
  openRequests:       "📂",
  approvedRequests:   "✅",
  completedRequests:  "🏁",
  cancelledRequests:  "❌",
};

export default function MaintenanceRequestCards({ cards = [], loading }) {
  const display = cards.length > 0 ? cards : Array(5).fill(null);
  return (
    <div className="rounded-xl border bg-gradient-to-br from-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      <h2 className="mb-3 text-sm font-semibold text-gray-800 dark:text-gray-100 sm:text-base">
        📋 Maintenance Requests
      </h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
        {display.map((card, i) => (
          <div key={card?.key ?? i}
            className={`relative overflow-hidden rounded-lg p-2.5 text-white shadow sm:p-3 ${GRADIENTS[i % GRADIENTS.length]}`}>
            <span className="absolute -right-1 -top-1 select-none text-3xl opacity-20">
              {ICONS[card?.key] ?? "📦"}
            </span>
            <p className="text-[9px] font-bold uppercase tracking-widest text-white/80">
              {loading ? "—" : card?.label ?? "—"}
            </p>
            <p className="mt-1 text-lg font-bold">{loading ? "..." : Number(card?.value ?? 0).toLocaleString("en-BD")}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
