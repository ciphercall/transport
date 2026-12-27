import Card from "@/pages/Trips/Card";
import {
  LabelField,
  SelectField,
  InputField,
  TextareaField,
} from "@/components/ui/FromField";
import { useTranslation } from "react-i18next";

export default function SettingAreaFrom({
  areaFrom,
  setAreaFrom,
  companies,
  sectors,
  divisions,
  districts,
  upazilas,
  title,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "settingAreasPage",
  });
  const areaTypeOptions = [
    { label: t("depot"), value: "depot" },
    { label: t("hatchery"), value: "hatchery" },
    { label: t("salesPoint"), value: "salesPoint" },
    { label: t("farm"), value: "farm" },
    { label: t("office"), value: "office" },
    { label: t("others"), value: "others" },
  ];
  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setAreaFrom((prevData) => ({
      ...prevData,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  return (
    <Card title={title || t("createTripArea")}>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4">
        {/* Company */}
        <div>
          <LabelField htmlFor="company_id">{t("company")}</LabelField>
          <SelectField
            id="company_id"
            name="company_id"
            options={companies}
            value={areaFrom.company_id || ""}
            onChange={handleChange}
            placeholder={t("selectCompany")}
          />
        </div>

        {/* Sector */}
        <div>
          <LabelField htmlFor="sector_id">{t("sector")}</LabelField>
          <SelectField
            id="sector_id"
            name="sector_id"
            options={sectors}
            value={areaFrom.sector_id || ""}
            onChange={handleChange}
            placeholder={t("selectSector")}
          />
        </div>
        {/* Area Name En */}
        <div>
          <LabelField htmlFor="area_name_en">{t("areaNameEnglish")}</LabelField>
          <InputField
            type="text"
            placeholder={t("enterAreaNameEnglish")}
            name="area_name_en"
            value={areaFrom.area_name_en || ""}
            onChange={handleChange}
          />
        </div>

        {/* Area Name Bn */}
        <div>
          <LabelField htmlFor="area_name_bn">{t("areaNameBangla")}</LabelField>
          <InputField
            type="text"
            placeholder={t("enterAreaNameBangla")}
            name="area_name_bn"
            value={areaFrom.area_name_bn || ""}
            onChange={handleChange}
          />
        </div>

        {/* Type */}
        <div>
          <LabelField htmlFor="type">{t("areaType")}</LabelField>
          <SelectField
            name="type"
            options={areaTypeOptions}
            value={areaFrom.type || ""}
            onChange={handleChange}
            placeholder={t("selectAreaType")}
          />
        </div>

        {/* Division */}
        <div>
          <LabelField htmlFor="division_id">{t("division")}</LabelField>
          <SelectField
            id="division_id"
            name="division_id"
            options={divisions}
            value={areaFrom.division_id || ""}
            onChange={handleChange}
            placeholder={t("selectDivision")}
          />
        </div>

        {/* District */}
        <div>
          <LabelField htmlFor="district_id">{t("district")}</LabelField>
          <SelectField
            id="district_id"
            name="district_id"
            options={districts}
            value={areaFrom.district_id || ""}
            onChange={handleChange}
            placeholder={t("selectDistrict")}
          />
        </div>

        {/* Thana */}
        <div>
          <LabelField htmlFor="thana_id">{t("upazila")}</LabelField>
          <SelectField
            id="thana_id"
            name="thana_id"
            options={upazilas}
            value={areaFrom.thana_id || ""}
            onChange={handleChange}
            placeholder={t("selectUpazila")}
          />
        </div>

        {/* Union */}
        {/* <div>
          <LabelField htmlFor="union_id">Union</LabelField>
          <SelectField
            id="union_id"
            name="union_id"
            options={unionName}
            value={areaFrom.union_id || ""}
            onChange={handleChange}
          />
        </div> */}

        {/* Address */}
        <div>
          <LabelField htmlFor="address">{t("address")}</LabelField>
          <TextareaField
            id="address"
            name="address"
            value={areaFrom.address || ""}
            onChange={handleChange}
            placeholder={t("enterAddress")}
          />
        </div>

        {/* Latitude */}
        <div>
          <LabelField htmlFor="latitude">{t("latitude")}</LabelField>
          <InputField
            type="number"
            placeholder={t("enterLatitude")}
            name="latitude"
            value={areaFrom.latitude || ""}
            onChange={handleChange}
          />
        </div>

        {/* Longitude */}
        <div>
          <LabelField htmlFor="longitude">{t("longitude")}</LabelField>
          <InputField
            type="number"
            placeholder={t("enterLongitude")}
            name="longitude"
            value={areaFrom.longitude || ""}
            onChange={handleChange}
          />
        </div>

        {/* Status */}
        {/* <div>
          <LabelField htmlFor="status">Status</LabelField>
          <InputField
            type="text"
            placeholder="Enter Status..."
            name="status"
            value={areaFrom.status || ""}
            onChange={handleChange}
          />
        </div> */}
      </div>
    </Card>
  );
}
