import { useTranslation } from "react-i18next";
import React from 'react';
import { KeyValuePair } from '../employees/EmployeeDetails';

const DesignationDetails = ({ details }) => {
  const { t } = useTranslation();
  if (!details) {
    return <div>{t("designationPage.loading")}</div>;
  }
  return (
    <div className='text-left'>
      <KeyValuePair name={t("designationPage.name")} value={details?.name} />
      <KeyValuePair name={t("designationPage.department")} value={details?.department?.name} />
      <KeyValuePair name={t("designationPage.leaveCount")} value={details?.leaveCount} />
      <KeyValuePair name={t("designationPage.description")} value={details?.description} />
      <KeyValuePair name={t("designationPage.status")} value={t(`designationPage.${details?.status?.toLowerCase()}`, { defaultValue: details?.status })} />
    </div>
  );
};

export default DesignationDetails;
