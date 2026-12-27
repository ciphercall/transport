import React from "react";
import SearchCard from "@/components/transport/SearchCard.jsx";
import { LabelField, SelectField } from "@/components/ui/FromField.jsx";
import { useTranslation } from "react-i18next";

export default function SettingAreaFilter({
  filters,
  setFilters,
  onSearch,
  onReset,
  areaNameEnList,
  handlePrint,
  print,
  printPermission,
  addPermission,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "settingAreasPage",
  });
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <SearchCard
      handleSearch={onSearch}
      handleReset={onReset}
      link="/create-setting-area"
      addBtn="true"
      printBtn="true"
      handlePrint={handlePrint}
      print={print}
      addPermission={addPermission}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        <div>
          <LabelField htmlFor="type">{t("areaType")}</LabelField>
          <SelectField
            name="type"
            value={filters.type}
            placeholder={t("selectAreaType")}
            onChange={handleChange}
            options={[
              { label: t("depot"), value: "depot" },
              { label: t("hatchery"), value: "hatchery" },
              { label: t("salesPoint"), value: "salesPoint" },
              { label: t("farm"), value: "farm" },
              { label: t("office"), value: "office" },
              { label: t("others"), value: "others" },
            ]}
          />
        </div>

        <div>
          <LabelField htmlFor="area_name_en">{t("areaName")}</LabelField>
          <SelectField
            id="area_name_en"
            name="area_name_en"
            options={areaNameEnList}
            value={
              areaNameEnList.find(
                (s) => String(s.value) === String(filters.area_name_en),
              ) || null
            }
            onChange={handleChange}
          />
        </div>

        <div>
          <LabelField htmlFor="status">{t("status")}</LabelField>
          <SelectField
            name="status"
            value={filters.status}
            onChange={handleChange}
            placeholder={t("selectStatus")}
            options={[
              { label: t("active"), value: "active" },
              { label: t("inactive"), value: "inactive" },
            ]}
          />
        </div>
      </div>
    </SearchCard>
  );
}
