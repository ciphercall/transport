export default function EmptyState({ message = "No data for this period" }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-gray-400 dark:text-gray-500">
      <svg
        className="mb-2 h-8 w-8 opacity-40"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 17v-6m3 6V7m3 10v-4M3 20h18"
        />
      </svg>
      <span className="text-xs">{message}</span>
    </div>
  );
}
