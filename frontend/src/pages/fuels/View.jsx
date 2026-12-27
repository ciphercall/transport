import { useTranslation } from "react-i18next";

export default function View({ data }) {
  const { t } = useTranslation();
  if (!data)
    return <p className="text-center text-gray-500">{t("fuelPage.no_data")}</p>;

  return (
    <>
      <div className="space-y-2">
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">{t("fuelPage.fuel_name")}:</span>
          <span className="font-medium">{data.fuel_name}</span>
        </div>
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">{t("fuelPage.unit")}:</span>
          <span className="font-medium">{data?.unit?.name}</span>
        </div>
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">{t("fuelPage.farm_price")}:</span>
          <span className="font-medium">৳ {data.farm_price}</span>
        </div>
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">{t("fuelPage.outside_farm_price")}:</span>
          <span className="font-medium">৳ {data.outside_farm_price}</span>
        </div>
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">{t("fuelPage.head_office_price")}:</span>
          <span className="font-medium">৳ {data.head_office_price}</span>
        </div>
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">{t("fuelPage.outside_head_office_price")}:</span>
          <span className="font-medium">
            ৳ {data.outside_head_office_price}
          </span>
        </div>
        <div className="flex justify-between border-b border-gray-700 py-2">
          <span className="text-gray-400">{t("fuelPage.others")}:</span>
          <span className="font-medium">৳ {data.others}</span>
        </div>
      </div>
    </>
  );
}
