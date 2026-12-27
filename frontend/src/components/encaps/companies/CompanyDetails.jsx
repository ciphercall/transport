import { useTranslation } from "react-i18next";
import React from "react";
import { KeyValuePair } from "../employees/EmployeeDetails";
import defaultVector from "../../../assets/images/avatar/no-image.svg";


const CompanyImage = ({ imageUrl }) => {
  const { t } = useTranslation();
  const handleImageError = (e) => {
    // Set the src to the default vector image URL
    e.target.src = defaultVector;
  };
  return (
    <div className="inline-flex items-center">
      <img
        src={imageUrl}
        className="w-[100px] h-[100px] rounded-full object-cover mb-4 mx-4"
        alt={t("companyPage.company")}
        onError={handleImageError}
      />
    </div>
  );
};
const CompanyDetails = ({ details }) => {
  const { t } = useTranslation();
  if (!details) {
    return <div>{t("companyPage.loading")}</div>;
  }
  return (
    <div className="text-left">
      <CompanyImage imageUrl={details?.image} />
      <KeyValuePair name={t("companyPage.nameEn")} value={details?.nameEn} />
      <KeyValuePair name={t("companyPage.nameBn")} value={details?.nameBn} />
      <KeyValuePair name={t("companyPage.sloganEn")} value={details?.sloganEn} />
      <KeyValuePair name={t("companyPage.sloganBn")} value={details?.sloganBn} />
      <KeyValuePair name={t("companyPage.mobile")} value={details?.mobile} />
      <KeyValuePair name={t("companyPage.phone")} value={details?.phone} />
      <KeyValuePair name={t("companyPage.email")} value={details?.email} />
      <KeyValuePair name={t("companyPage.website")} value={details?.website} />
      <KeyValuePair name={t("companyPage.tin")} value={details?.tin} />
      <KeyValuePair name={t("companyPage.bin")} value={details?.bin} />
      <KeyValuePair name={t("companyPage.addressEn")} value={details?.addressEn} />
      <KeyValuePair name={t("companyPage.addressBn")} value={details?.addressBn} />
      <KeyValuePair name={t("companyPage.others")} value={details?.comEx} />
      <KeyValuePair name={t("companyPage.status")} value={t(`companyPage.${details?.status?.toLowerCase()}`, { defaultValue: details?.status })} />
    </div>
  );
};

export default CompanyDetails;
