import React from "react";
import { useTranslation } from "react-i18next";

export const KeyValuePair = ({ name, value }) => {
  return (
    <div className='grid grid-cols-2 px-4 py-2'>
      <div className='font-bold'>{name}</div>
      <div className=''>{value}</div>
    </div>
  );
};

function showDistricts(districts = []) {
  return districts?.map(district => district?.name)?.join(', ');
}

const ZoneDetails = ({ details }) => {
  const { t } = useTranslation("translation", { keyPrefix: "zonePage" });
  if (!details) {
    return <div>{t("loading")}</div>;
  }
  return (
    <div className='text-left'>
      <KeyValuePair value={details?.zoneName} name={t("zoneName")} />
      <KeyValuePair value={showDistricts(details?.districts)} name={t("districts")} />
      <KeyValuePair value={details?.zonalInCharge} name={t("zonalInCharge")} />
      <KeyValuePair value={details?.note} name={t("note")} />
    </div>
  );
};

export default ZoneDetails;
