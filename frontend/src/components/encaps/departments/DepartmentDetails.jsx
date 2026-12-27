import { useTranslation } from "react-i18next";
import React from 'react';
import { KeyValuePair } from '../employees/EmployeeDetails';

const DepartmentDetails = ({ details }) => {
  const { t } = useTranslation();
  if (!details) {
    return <div>{t("departmentPage.loading")}</div>;
  }
  return (
    <div className='text-left'>
      <KeyValuePair name={t("departmentPage.name")} value={details?.name} />
      <KeyValuePair name={t("departmentPage.description")} value={details?.description} />
      <KeyValuePair name={t("departmentPage.location")} value={details?.depLocation} />
      <KeyValuePair name={t("departmentPage.status")} value={t(`departmentPage.${details?.status?.toLowerCase()}`, { defaultValue: details?.status })} />
    </div>
  );
};

export default DepartmentDetails;
