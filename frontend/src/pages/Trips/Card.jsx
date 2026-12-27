import React from "react";
import clsx from "clsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";

export default function Card({ title, children, className, loader = false, reload, setReload }) {
  return (
    <div
      className={clsx(
        "rounded-lg bg-gradient-to-bl from-white to-gray-50 p-4 shadow-md shadow-gray-400 dark:from-emerald-900/80 dark:to-emerald-800/50 dark:shadow dark:shadow-emerald-500",
        className,
      )}
    >
      <div class="flex items-center justify-between">
        <h6 className="pb-4 text-xl font-semibold capitalize">{title}</h6>
        {reload && <SpinnerSquare />}
        {loader && (
          <ReloadButton reloading={reload} onClick={() => setReload(true)} />
        )}
      </div>
      {children}
    </div>
  );
}
