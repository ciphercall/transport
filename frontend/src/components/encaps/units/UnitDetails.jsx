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

const UnitDetails = ({ details }) => {
  const { t } = useTranslation("translation", { keyPrefix: "unitPage" });

  if (!details) {
    return <div>{t("loading")}</div>;
  }
  return (
    <div className='text-left'>
      <KeyValuePair value={details?.name} name={t("unitName")} />
      <KeyValuePair value={details?.qty} name={t("quantity")} />
      <KeyValuePair value={details?.note} name={t("note")} />
      <KeyValuePair
        value={t(details?.status, { defaultValue: details?.status })}
        name={t("status")}
      />
    </div>
  );
};

export default UnitDetails;
