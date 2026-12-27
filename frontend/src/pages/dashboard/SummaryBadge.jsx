const fmt = (v) => Number(v ?? 0).toLocaleString("en-BD");

export default function SummaryBadge({
  label,
  value,
  colorScheme = "teal",
  currency = true,
}) {
  const schemes = {
    teal: "bg-teal-50   text-teal-700   ring-teal-200   dark:bg-teal-900/20   dark:text-teal-300   dark:ring-teal-700",
    amber:
      "bg-amber-50  text-amber-700  ring-amber-200  dark:bg-amber-900/20  dark:text-amber-300  dark:ring-amber-700",
    indigo:
      "bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-900/20 dark:text-indigo-300 dark:ring-indigo-700",
  };
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ${schemes[colorScheme]}`}
    >
      {label}:{" "}
      <strong>
        {value == null ? "—" : `${currency ? "৳ " : ""}${fmt(value)}`}
      </strong>
    </span>
  );
}
