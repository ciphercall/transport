import { useId } from "react";
import { FiSearch, FiSliders, FiX } from "react-icons/fi";
import { tableButton, tableInput } from "./GlobalTable";

/** Controlled, immediate filters; the parent owns data loading and matching. */
export default function GlobalFilterBar({
  search,
  onSearchChange,
  filters,
  values,
  onChange,
  onReset,
  labels = {},
}) {
  const id = useId();
  const l = {
    title: "Filter accounts",
    search: "Search accounts",
    placeholder: "Search bank, account number or holder…",
    all: "All",
    reset: "Clear filters",
    remove: "Remove",
    ...labels,
  };
  const active = filters.filter((filter) => values[filter.id]);
  return (
    <section
      aria-label={l.title}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
          <FiSliders className="text-primary-500" />
          {l.title}
          {(active.length > 0 || search) && (
            <span className="rounded bg-primary-50 px-1.5 text-xs text-primary-600 dark:bg-primary-500/20 dark:text-primary-300">
              {active.length + Number(Boolean(search))}
            </span>
          )}
        </h2>
        <button
          type="button"
          className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-primary-600 disabled:opacity-40 dark:text-slate-400 dark:hover:text-primary-300"
          disabled={!search && !active.length}
          onClick={onReset}
        >
          <FiX />
          {l.reset}
        </button>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-slate-500 dark:text-slate-400">
            {l.search}
          </span>
          <div className="relative">
            <FiSearch className="pointer-events-none absolute left-3 top-3 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder={l.placeholder}
              className={`${tableInput} pl-9`}
            />
          </div>
        </label>
        {filters.map((filter) => (
          <label key={filter.id} htmlFor={`${id}-${filter.id}`}>
            <span className="mb-1.5 block text-xs font-medium text-slate-500 dark:text-slate-400">
              {filter.label}
            </span>
            <select
              id={`${id}-${filter.id}`}
              className={tableInput}
              value={values[filter.id] || ""}
              onChange={(event) => onChange(filter.id, event.target.value)}
            >
              <option value="">{filter.allLabel || l.all}</option>
              {filter.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {active.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-700">
          {active.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className={`${tableButton} !min-h-[28px] !border-primary-200 !bg-primary-50 !text-primary-700 dark:!border-primary-500/30 dark:!bg-primary-500/10 dark:!text-primary-300`}
              aria-label={`${l.remove} ${filter.label}`}
              onClick={() => onChange(filter.id, "")}
            >
              {filter.label}:{" "}
              {filter.options.find(
                (option) => String(option.value) === String(values[filter.id]),
              )?.label || values[filter.id]}
              <FiX aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
