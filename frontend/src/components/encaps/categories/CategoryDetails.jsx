import React from "react";
import { useTranslation } from "react-i18next";

export const KeyValuePair = ({ name, value }) => {
  return (
    <div className="grid grid-cols-2 px-4 py-2">
      <div className="font-bold">{name}</div>
      <div className="">{value}</div>
    </div>
  );
};

const CategoryDetails = ({ details }) => {
  const { t } = useTranslation("translation", { keyPrefix: "categoryPage" });
  if (!details) {
    return <div>{t("loading")}</div>;
  }
  return (
    <div className="text-left">
      <KeyValuePair value={details?.name} name={t("categoryName")} />
      <KeyValuePair value={details?.cPrefix} name={t("categoryPrefix")} />
      <KeyValuePair value={details?.company?.nameEn} name={t("company")} />
      <KeyValuePair value={details?.note} name={t("note")} />
      <KeyValuePair value={details?.crBy} name={t("createdBy")} />
      <KeyValuePair value={details?.appBy} name={t("approvedBy")} />
      <KeyValuePair value={details?.status} name={t("status")} />
    </div>
  );
};

export default CategoryDetails;
