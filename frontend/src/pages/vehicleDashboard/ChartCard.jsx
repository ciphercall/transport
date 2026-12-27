export default function ChartCard({ icon, title, iconColor, children }) {
  return (
    <div className="rounded-xl h-full border border-gray-100 bg-white p-4 shadow-sm dark:border-green-600/20 dark:bg-green-900/20">
      <p className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
        <span style={{ color: iconColor }}>{icon}</span>
        {title}
      </p>
      {children}
    </div>
  );
}
