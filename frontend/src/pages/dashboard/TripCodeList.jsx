import { useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";

const PREVIEW_SIZE = 5;
const PAGE_SIZE = 20;

export default function TripCodeList({
  codes,
  expanded: controlledExpanded,
  onExpandedChange,
}) {
  const { t } = useTranslation("translation", { keyPrefix: "tripDashboard" });
  const [localExpanded, setLocalExpanded] = useState(false);
  const expanded = controlledExpanded ?? localExpanded;
  const [page, setPage] = useState(0);
  const contentRef = useRef(null);
  const [contentHeight, setContentHeight] = useState("auto");
  const reducedMotion = useReducedMotion();
  useLayoutEffect(() => {
    const content = contentRef.current;
    const measure = () =>
      setContentHeight(content.getBoundingClientRect().height);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => observer.disconnect();
  }, [expanded, page, codes]);
  const lastPage = Math.max(0, Math.ceil(codes.length / PAGE_SIZE) - 1);
  const currentPage = Math.min(page, lastPage);
  const visibleCodes = expanded
    ? codes.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)
    : codes.slice(0, PREVIEW_SIZE);

  return (
    <motion.div
      initial={false}
      animate={{ height: contentHeight }}
      transition={{ duration: reducedMotion ? 0 : 0.24, ease: "easeInOut" }}
      className="max-w-lg overflow-hidden"
    >
      <div ref={contentRef} className="space-y-2 p-0.5">
        <motion.div
          key={`${expanded}-${currentPage}`}
          initial={{
            opacity: reducedMotion ? 1 : 0.5,
            y: reducedMotion ? 0 : 3,
          }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.2 }}
          className="flex flex-wrap gap-1"
        >
          {visibleCodes.map((code, index) => (
            <span
              key={`${code}-${index}`}
              className="break-all rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400"
            >
              {code}
            </span>
          ))}
        </motion.div>
        {codes.length > PREVIEW_SIZE && (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => {
              if (onExpandedChange) onExpandedChange(!expanded);
              else setLocalExpanded(!expanded);
              setPage(0);
            }}
            className={`rounded text-xs font-medium transition-colors duration-200 focus-visible:outline focus-visible:outline-2 motion-reduce:transition-none ${
              expanded
                ? "bg-amber-50 px-2 py-1 text-amber-800 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
                : "text-indigo-600 hover:underline dark:text-indigo-400"
            }`}
          >
            {expanded
              ? t("tripCodes.showLess")
              : t("tripCodes.showMore", { count: codes.length - PREVIEW_SIZE })}
          </button>
        )}
        {expanded && codes.length > PAGE_SIZE && (
          <nav
            aria-label={t("tripCodes.pagination")}
            className="flex flex-wrap items-center gap-2 text-xs text-gray-600 dark:text-gray-300"
          >
            <button
              type="button"
              disabled={currentPage === 0}
              onClick={() => setPage(currentPage - 1)}
              className="rounded border px-2 py-1 disabled:opacity-40"
            >
              {t("pagination.previous")}
            </button>
            <span>
              {t("tripCodes.range", {
                start: currentPage * PAGE_SIZE + 1,
                end: Math.min((currentPage + 1) * PAGE_SIZE, codes.length),
                total: codes.length,
              })}
            </span>
            <button
              type="button"
              disabled={currentPage === lastPage}
              onClick={() => setPage(currentPage + 1)}
              className="rounded border px-2 py-1 disabled:opacity-40"
            >
              {t("pagination.next")}
            </button>
          </nav>
        )}
      </div>
    </motion.div>
  );
}
