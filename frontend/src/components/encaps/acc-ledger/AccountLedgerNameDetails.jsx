import React from "react";
import { useTranslation } from "react-i18next";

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

const AccountLedgerNameDetails = ({ details }) => {
  const { t } = useTranslation("translation", {
    keyPrefix: "accountLedgerNamePage",
  });

  if (!details) {
    return <div>{t("loading")}</div>;
  }

  return (
    <div className="mx-auto max-w-3xl rounded-lg bg-white p-6 shadow-lg dark:bg-gray-800">
      <h2 className="mb-4 text-center text-2xl font-bold text-gray-800 dark:text-white">
        {t("ledgerDetails")}
      </h2>

      {/* Flexbox layout for two columns */}
      <div className="flex gap-6">
        {/* Left Column */}
        <div className="w-1/2">
          <KeyValuePair value={details?.code} name={`${t("code")}:`} />
          <KeyValuePair value={details?.accountClass?.name} name={`${t("accountClass")}:`} />
          <KeyValuePair
            value={details?.accountSubGroup?.name}
            name={`${t("subGroup")}:`}
          />
          <KeyValuePair
            value={details?.opening_balance}
            name={`${t("openingBalance")}:`}
          />
          <KeyValuePair
            value={details?.chicksCurrentBalance}
            name={`${t("chicksCurrentBalance")}:`}
          />
          <KeyValuePair
            value={details?.is_active ? t("active") : t("notActive")}
            name={`${t("isActive")}:`}
          />
          <KeyValuePair value={details?.nature === "Debit" ? t("debit") : details?.nature === "Credit" ? t("credit") : details?.nature} name={`${t("nature")}:`} />
        </div>

        {/* Middle Divider with blue border */}
        <div className="border-l-2 border-blue-500"></div>

        {/* Right Column */}
        <div className="w-1/2">
          <KeyValuePair value={details?.company?.nameEn} name={`${t("company")}:`} />
          <KeyValuePair value={details?.accountGroup?.name} name={`${t("group")}:`} />
          <KeyValuePair value={details?.name} name={`${t("ledgerName")}:`} />

          <KeyValuePair
            value={details?.current_balance}
            name={`${t("currentBalance")}:`}
          />

          <KeyValuePair
            value={details?.othersPCurrentBalance}
            name={`${t("othersCurrentBalance")}:`}
          />
          <KeyValuePair
            value={details?.is_posting_allowed ? t("allowed") : t("notAllowed")}
            name={`${t("isPostingAllowed")}:`}
          />
          <KeyValuePair value={details?.description} name={`${t("description")}:`} />
        </div>
      </div>
    </div>
  );
};

export default AccountLedgerNameDetails;
