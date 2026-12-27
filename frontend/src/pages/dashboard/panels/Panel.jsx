import {
  FiTruck,
  FiTool,
  FiDroplet,
  FiPackage,
  FiUsers,
  FiBarChart2,
} from "react-icons/fi";
const ICONS = {
  "🗺️": FiTruck,
  "🔧": FiTool,
  "⛽": FiDroplet,
  "📦": FiPackage,
  "👥": FiUsers,
  "📊": FiBarChart2,
};

export default function Panel({
  title,
  icon,
  children,
  className = "",
  bodyClassName = "",
}) {
  const Icon = ICONS[icon] ?? FiBarChart2;
  return (
    <div
      className={`print:border-black min-w-0 overflow-hidden rounded-2xl border-[1.5px] border-emerald-400/60 bg-gradient-to-br from-emerald-400/10 via-white/50 to-transparent shadow-sm dark:border dark:border-emerald-400/20 dark:from-emerald-400/5 dark:via-white/[0.02] print:rounded-none print:bg-white print:shadow-none ${className}`}
    >
      <div className="flex items-center gap-3 border-b border-emerald-300/40 px-5 py-4 dark:border-emerald-400/15">
        <span className="rounded-lg bg-emerald-500/10 p-2 text-emerald-700 dark:text-emerald-400 print:hidden">
          <Icon size={18} />
        </span>
        <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
          {title}
        </h2>
      </div>
      <div className={`p-4 sm:p-5 ${bodyClassName}`}>{children}</div>
    </div>
  );
}
