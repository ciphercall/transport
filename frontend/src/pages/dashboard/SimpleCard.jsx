import React from "react";
import clsx from "clsx";
import {
  ArrowTrendingUpIcon,
  BeakerIcon,
  Cog8ToothIcon,
} from "@heroicons/react/16/solid";
import { WrenchScrewdriverIcon } from "@heroicons/react/16/solid/index.js";

export default function SimpleCard({title, value, className, icon}) {
  return (
    <div
      className={clsx(
        "rounded-xl px-6 py-4 shadow-md shadow-green-500/50",
        className,
      )}
    >
      <h2 className="text-base md:text-lg text-gray-50">{title}</h2>
      <div className="flex items-center gap-2">
        {/*arrow-trending-up*/}
        {icon === "trending" && <ArrowTrendingUpIcon className="h-6 w-6" />}
        {icon === "fuel" && <BeakerIcon className="h-6 w-6" />}
        {icon === "maintenance" && <Cog8ToothIcon className="h-6 w-6" />}
        {icon === "inventory" && <WrenchScrewdriverIcon className="h-6 w-6" />}
        <p className="text-xl md:text-2xl font-bold">{value}</p>
      </div>
    </div>
  );
}
