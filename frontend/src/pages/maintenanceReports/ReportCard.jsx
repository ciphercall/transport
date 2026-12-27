import React from "react";

export default function ReportCard({ children, title, actions }) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-slate-800">
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3 dark:border-gray-700">
        <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
          {title}
        </h4>

        {actions ? (
          <div className="flex items-center gap-2">{actions}</div>
        ) : null}
      </div>

      {children}
    </div>
  );
}
