const GRADIENTS = [
  "bg-gradient-to-br from-blue-500/80    via-cyan-400/70    to-indigo-600/80   dark:from-blue-500/60    dark:via-cyan-400/50    dark:to-indigo-600/50",
  "bg-gradient-to-br from-violet-500/80  via-purple-400/70  to-fuchsia-600/80  dark:from-violet-500/60  dark:via-purple-400/50  dark:to-fuchsia-600/50",
  "bg-gradient-to-br from-emerald-500/80 via-teal-400/70    to-green-600/80    dark:from-emerald-500/60 dark:via-teal-400/50    dark:to-green-600/50",
  "bg-gradient-to-br from-orange-400/80  via-amber-300/70   to-yellow-500/80   dark:from-orange-400/60  dark:via-amber-300/50   dark:to-yellow-500/50",
  "bg-gradient-to-br from-teal-500/80    via-cyan-400/70    to-sky-600/80      dark:from-teal-500/60    dark:via-cyan-400/50    dark:to-sky-600/50",
  "bg-gradient-to-br from-rose-500/80    via-red-400/70     to-pink-600/80     dark:from-rose-500/60    dark:via-red-400/50     dark:to-pink-600/50",
  "bg-gradient-to-br from-sky-500/80     via-blue-400/70    to-indigo-600/80   dark:from-sky-500/60     dark:via-blue-400/50    dark:to-indigo-600/50",
  "bg-gradient-to-br from-amber-500/80   via-orange-400/70  to-red-500/80      dark:from-amber-500/60   dark:via-orange-400/50  dark:to-red-500/50",
];

const ICONS = {
  totalRequests:       "📋",
  totalJobs:           "🔧",
  totalVehicles:       "🚛",
  openJobs:            "📂",
  completedJobs:       "✅",
  totalMaintenanceCost:"💰",
  totalPartsCost:      "🔩",
  averageJobCost:      "📊",
};

export default function MaintenanceSummaryCards({ cards = [], loading }) {
  const display = cards.length > 0 ? cards : Array(8).fill(null);
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
      {display.map((card, i) => (
        <div
          key={card?.key ?? i}
          className={`relative overflow-hidden rounded-xl p-3 text-gray-800 shadow-md dark:text-gray-100 sm:p-4 ${GRADIENTS[i % GRADIENTS.length]}`}
        >
          <span className="absolute -right-1 -top-1 select-none text-4xl opacity-20 sm:text-5xl">
            {ICONS[card?.key] ?? "📦"}
          </span>
          <p className="text-[9px] font-bold uppercase tracking-widest text-gray-800 dark:text-gray-100 sm:text-[10px]">
            {loading ? "—" : (card?.label ?? "—")}
          </p>
          <p className="mt-1 text-base font-bold leading-tight sm:text-xl">
            {loading ? "..." : Number(card?.value ?? 0).toLocaleString("en-BD")}
          </p>
        </div>
      ))}
    </div>
  );
}
