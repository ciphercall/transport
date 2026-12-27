import statusColors from "@/utils/statusColors";

export default function StatusCountCards({ data = {}, options = [] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(({ label, value, status }) => {
        const key = value; // ✅ FIXED

        const color = statusColors[status] ?? statusColors.default;

        return (
          <div
            key={value}
            className={`flex min-w-[72px] items-center gap-1 rounded px-2 py-0.5 ${color.bg} ${color.ring}`}
          >
            <span className={`text-xs uppercase ${color.text}`}>{label}:</span>

            <span
              className={`text-base font-medium leading-tight ${color.text}`}
            >
              {data?.[key] ?? 0}
            </span>
          </div>
        );
      })}
    </div>
  );
}
