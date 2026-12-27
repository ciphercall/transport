import React from "react";

export default function Card({children}) {
  return (
    <div className="rounded-xl border bg-gradient-to-br from-white p-4 shadow-md dark:border-green-600/20 dark:from-green-900/30 dark:to-green-800/10">
      {children}
    </div>
  );
}
