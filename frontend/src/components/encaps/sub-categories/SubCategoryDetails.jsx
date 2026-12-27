import React from "react";
import { KeyValuePair } from "../employees/EmployeeDetails";
import { useTranslation } from "react-i18next";

const SubCategoryDetails = ({ details }) => {
  const { t } = useTranslation("translation", {
    keyPrefix: "subCategoryPage",
  });
  if (!details) {
    return <div>{t("loading")}</div>;
  }
  return (
    <div className="text-left">
      <KeyValuePair
        name={t("subCategoryName")}
        value={details?.subCategoryName}
      />
      <KeyValuePair name={t("subCategoryPrefix")} value={details?.sPrefix} />
      <KeyValuePair name={t("category")} value={details?.category?.name} />
      <KeyValuePair name={t("description")} value={details?.description} />
      <KeyValuePair value={details?.crBy} name={t("createdBy")} />
      <KeyValuePair value={details?.appBy} name={t("approvedBy")} />
      <KeyValuePair value={details?.status} name={t("status")} />
    </div>
  );
};

export default SubCategoryDetails;
