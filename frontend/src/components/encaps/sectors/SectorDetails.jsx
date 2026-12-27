import React from "react";
import { useTranslation } from "react-i18next";
import { sectorCodeDisplay, sectorLabel } from "@/services/SectorService";

// KeyValuePair component for individual fields with colored labels and values
const KeyValuePair = ({ name, value }) => {
  return (
    <div className="flex justify-between py-2">
      <div className="font-semibold text-gray-600 dark:text-gray-300">
        {name}
      </div>
      <div className="text-gray-900 dark:text-gray-100">{value}</div>
    </div>
  );
};

// StatusBadge component to handle the color of status based on its value
const StatusBadge = ({ status, label }) => {
  const statusColors = {
    approved: "bg-green-500 text-white",
    pending: "bg-orange-500 text-white",
    declined: "bg-red-500 text-white",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-sm font-semibold ${statusColors[status]}`}
    >
      {label}
    </span>
  );
};

// Main SectorDetails component
const SectorDetails = ({ details }) => {
  const { t } = useTranslation("translation", { keyPrefix: "sectorPage" });
  const localizedType = (value) => {
    const keys = {
      Chicks: "chicks",
      Feed: "feed",
      Egg: "egg",
      "Live Bird": "liveBird",
      "Cull Bird": "cullBird",
      Fertilizer: "fertilizer",
      "Feed And Chicks": "feedAndChicks",
      Vehicle: "vehicle",
      Main: "mainStore",
      Sub: "subStore",
    };
    return keys[value] ? t(keys[value]) : value || t("notAvailable");
  };
  const isEnabled = (value) =>
    value === true || value === 1 || value === "1" || value === "true";

  if (!details) {
    return <div>{t("loading")}</div>;
  }

  return (
    <div className="mx-auto max-w-3xl rounded-lg bg-white p-6 shadow-lg dark:bg-gray-800">
      <h2 className="mb-4 text-center text-2xl font-bold text-gray-800 dark:text-white">
        {t("salesPointDetails")}
      </h2>
      <p className="mb-4 text-center text-sm font-semibold text-gray-600 dark:text-gray-300">
        {sectorLabel(details, t("notAvailable"))}
      </p>

      {/* Flexbox layout for two columns */}
      <div className="flex flex-col gap-6 sm:flex-row">
        {/* Left Column */}
        <div className="w-full sm:w-1/2">
          <KeyValuePair value={details?.company?.nameEn} name={t("company")} />
          <KeyValuePair
            value={!!Number(details?.isFarm) ? t("yes") : t("no")}
            name={t("isFarm")}
          />
          <KeyValuePair
            name={t("salesPointType")}
            value={localizedType(details?.sectorType)}
          />
          <KeyValuePair
            name={t("feedDepotCost")}
            value={details?.feedDepotCost || t("notAvailable")}
          />
          <KeyValuePair
            name={t("inchargeName")}
            value={details?.inchargeName || t("notAvailable")}
          />
          <KeyValuePair
            name={t("inchargeAddress")}
            value={details?.inchargeAddress || t("notAvailable")}
          />
          <KeyValuePair name={t("description")} value={details?.description} />
        </div>

        {/* Middle Divider with blue border */}
        <div className="border-t-2 border-blue-500 sm:border-l-2 sm:border-t-0"></div>

        {/* Right Column */}
        <div className="w-full sm:w-1/2">
          <KeyValuePair name={t("name")} value={details?.name} />
          <KeyValuePair
            name={t("code", { defaultValue: "Code" })}
            value={
              <span className="font-mono text-sm">
                {sectorCodeDisplay(details)}
              </span>
            }
          />
          <KeyValuePair
            value={!!Number(details?.isSalesPoint) ? t("yes") : t("no")}
            name={t("salesPoint")}
          />
          <KeyValuePair
            name={t("salesPointName")}
            value={details?.salesPointName || t("notAvailable")}
          />
          <KeyValuePair
            name={t("chicksDepotCost")}
            value={details?.chicksDepotCost || t("notAvailable")}
          />
          <KeyValuePair
            name={t("inchargePhone")}
            value={details?.inchargePhone || t("notAvailable")}
          />
          <KeyValuePair name={t("storeType")} value={localizedType(details?.storeType)} />
          <KeyValuePair
            name={t("isMainInventory")}
            value={isEnabled(details?.isMainInventory) ? t("yes") : t("no")}
          />
        </div>
      </div>

      {/* Status at the bottom */}
      <div className="mt-4 text-center">
        <span>{t("status")}:</span>{" "}
        <StatusBadge
          status={details?.status}
          label={t(details?.status || "pending")}
        />
      </div>
    </div>
  );
};

export default SectorDetails;
