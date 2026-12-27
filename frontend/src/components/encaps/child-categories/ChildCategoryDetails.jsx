import React from "react";
import { KeyValuePair } from "../employees/EmployeeDetails";
import { useTranslation } from "react-i18next";

const ChildCategoryDetails = ({ details }) => {
  const { t } = useTranslation("translation", {
    keyPrefix: "childCategoryPage",
  });
  if (!details) {
    return <div>{t("loading")}</div>;
  }
  return (
    <div className="text-left">
      <KeyValuePair
        name={t("childCategoryName")}
        value={details?.childCategoryName}
      />
      <KeyValuePair name={t("childCategoryPrefix")} value={details?.chPrefix} />
      <KeyValuePair
        name={t("subCategory")}
        value={details?.subCategory?.subCategoryName}
      />
      <KeyValuePair name={t("description")} value={details?.description} />
      <KeyValuePair value={details?.crBy} name={t("createdBy")} />
      <KeyValuePair value={details?.appBy} name={t("approvedBy")} />
      <KeyValuePair value={details?.status} name={t("status")} />
    </div>
  );
};

export default ChildCategoryDetails;
