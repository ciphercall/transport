import React, { useEffect } from "react";
import SearchCard from "@/components/transport/SearchCard.jsx";
import { LabelField, SelectField } from "@/components/ui/FromField.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useTranslation } from "react-i18next";

export default function TripPointFilter({
  filters,
  setFilters,
  onSearch,
  onReset,
  handlePrint,
  print,
  printPermission,
  addPermission,
}) {
  const { t } = useTranslation("translation", { keyPrefix: "tripPointsPage" });
  const { tripsData, fetchData } = useGlobalData();

  useEffect(() => {
    if (tripsData.length === 0) fetchData("trips");
  }, []);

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
      link="/create-trip-point"
      addBtn="true"
      printBtn="true"
      handlePrint={handlePrint}
      print={print}
      addPermission={addPermission}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        <div>
          <LabelField htmlFor="trip_id">{t("trip")}</LabelField>
          <SelectField
            id="trip_id"
            name="trip_id"
            options={tripsData}
            value={filters.trip_id}
            onChange={handleChange}
          />
        </div>
        <div>
          <LabelField htmlFor="point_type">{t("pointType")}</LabelField>
          <SelectField
            name="point_type"
            value={filters.point_type}
            placeholder={t("selectPointType")}
            onChange={handleChange}
            options={[
              { label: t("loadPoint"), value: "load" },
              { label: t("unloadPoint"), value: "unload" },
            ]}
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
