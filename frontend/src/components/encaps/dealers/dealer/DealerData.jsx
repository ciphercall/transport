import NameValue from "./NameValue";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";

// change prop name to data
const DealerData = ({ data }) => {
  const { t } = useTranslation("translation", { keyPrefix: "dealerPage" });

  return (
    <div>
      <h1 className="my-4 px-4 text-xl">{t("partnerDetails")}</h1>

      <div
        className="grid grid-cols-7 border border-gray-300 px-4"
        style={{ fontSize: "smaller" }}
      >
        <NameValue name={t("tradeNameBn")} value={data?.tradeNameBn} />
        <NameValue name={t("contactPerson")} value={data?.contactPerson} />

        {/* <NameValue
          name='Is Form Farm'
          value={!!Number(data?.isFromFarm) ? 'Farm' : 'Not Farm'}
        /> */}
        <NameValue name={t("address")} value={data?.address} />
        <NameValue name={t("addressBn")} value={data?.addressBn} />
        <NameValue name={t("shippingAddress")} value={data?.shippingAddress} />
        <NameValue name={t("zone")} value={data?.zone} />
        <NameValue name={t("division")} value={data?.division} />
        <NameValue name={t("district")} value={data?.district} />
        <NameValue name={t("upazila")} value={data?.upazila} />
        <NameValue name={t("guarantor")} value={data?.guarantor} />
        <NameValue name={t("guarantorPerson")} value={data?.guarantorPerson} />
        <NameValue name={t("partnerType")} value={data?.dealerType} />
        <NameValue name={t("referenceBy")} value={data?.referenceBy} />
      </div>
    </div>
  );
};

export default DealerData;
