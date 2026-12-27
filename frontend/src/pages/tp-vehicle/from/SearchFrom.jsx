import {
  LabelField,
  SelectField,
  DatePickerField,
  InputField,
} from "@/components/ui/FromField.jsx";
import SearchCard from "@/components/transport/SearchCard.jsx";
import { vehicleModels, vehicleSizes } from "@/data/selectDemoData.js";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function SearchFrom({
  handlePrint,
  fromData,
  setFromData,
  handleSearch,
  print,
  handleReset,
  addBtn,
  printBtn,
  indexData,
  printPermission,
  addPermission,
}) {
  const { t } = useTranslation("translation", { keyPrefix: "vehicleInfoPage" });
  const { vehiclesData, fetchData } = useGlobalData();

  useEffect(() => {
    if (vehiclesData.length === 0) fetchData("vehicles");
  }, []);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFromData({
      ...fromData,
      [name]: type === "number" ? Number(value) : value,
    });
  };

  const handleDateChange = (name, value) => {
    setFromData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const vehicleOptions = indexData?.map((item) => ({
    // value: item.id, // PRIMARY KEY
    value: item.tVehicleNo, // PRIMARY KEY
    label: `${item.tVehicleNo}`,
    //  label: `${item.tVehicleNo} | ${item.regNo} | ${item.numberPlate}`,
  }));

  return (
    <SearchCard
      handleSearch={handleSearch}
      print={print}
      handlePrint={handlePrint}
      handleReset={handleReset}
      link="/create-vehicle"
      addBtn={addBtn}
      printBtn={printBtn}
      addPermission={addPermission}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {/* Vehicle */}
        <div>
          <LabelField htmlFor="vehicle">{t("vehicle")}</LabelField>

          <SelectField
            id="tVehicleNo"
            name="tVehicleNo"
            // options={vehiclesData}
            options={vehicleOptions}
            value={fromData.tVehicleNo || ""}
            onChange={handleChange}
            placeholder={t("select_vehicle")}
            isMultiple
            isClearable
          />
        </div>

        {/* Vehicle Model */}
        <div>
          <LabelField htmlFor="vehicleModelId">{t("vehicle_model")}</LabelField>

          <SelectField
            id="vehicleModelId"
            name="vehicleModelId"
            options={vehicleModels}
            value={fromData.vehicleModelId || ""}
            onChange={handleChange}
            placeholder={t("select_vehicle_model")}
          />
        </div>

        {/* GPS Driver */}
        {/*<div>*/}
        {/*  <LabelField htmlFor="gpsDeviceId">GPS Device </LabelField>*/}

        {/*  <SelectField*/}
        {/*    id="gpsDeviceId"*/}
        {/*    name="gpsDeviceId"*/}
        {/*    options={vehicleOptions}*/}
        {/*    value={fromData.gpsDeviceId || ""}*/}
        {/*    onChange={handleChange}*/}
        {/*    placeholder="Select Driver"*/}
        {/*  />*/}
        {/*</div>*/}

        {/* Vehicle size */}
        <div>
          <LabelField htmlFor="vehicleSize">{t("vehicle_size")}</LabelField>

          <SelectField
            id="vehicleSize"
            name="vehicleSize"
            options={vehicleSizes}
            value={fromData.vehicleSize || ""}
            onChange={handleChange}
            placeholder={t("select_size")}
          />
        </div>

        {/* Purchase Date From */}
        <div>
          <LabelField htmlFor="purchaseDateFrom">
            {t("purchase_date_from")}
          </LabelField>

          <DatePickerField
            id="purchaseDateFrom"
            name="purchaseDateFrom"
            options={vehicleOptions}
            value={fromData.purchaseDateFrom || ""}
            onChange={(date) => handleDateChange("purchaseDateFrom", date)}
            placeholder={t("select_date")}
          />
        </div>

        {/* Purchase Date To */}
        <div>
          <LabelField htmlFor="purchaseDateTo">
            {t("purchase_date_to")}
          </LabelField>

          <DatePickerField
            id="purchaseDateTo"
            name="purchaseDateTo"
            options={vehicleOptions}
            value={fromData.purchaseDateTo || ""}
            onChange={(date) => handleDateChange("purchaseDateTo", date)}
            placeholder={t("select_date")}
          />
        </div>

        {/* Vehicle Type */}
        {/*<div>*/}
        {/*  <LabelField htmlFor="vehicleTypeId">Vehicle Type</LabelField>*/}
        {/*  <SelectField*/}
        {/*    name="vehicleTypeId"*/}
        {/*    value={fromData.vehicleTypeId}*/}
        {/*    placeholder="Select Vehicle Type..."*/}
        {/*    onChange={handleChange}*/}
        {/*    options={[*/}
        {/*      { label: "Truck", value: 1 },*/}
        {/*      { label: "Trailer", value: 2 },*/}
        {/*      { label: "Pickup", value: 3 },*/}
        {/*      { label: "Van", value: 4 },*/}
        {/*      { label: "Cargo Van", value: 5 },*/}
        {/*      { label: "Box Truck", value: 6 },*/}
        {/*      { label: "Flatbed", value: 7 },*/}
        {/*      { label: "Reefer", value: 8 },*/}
        {/*    ]}*/}
        {/*  />*/}
        {/*</div>*/}

        {/* Fuel Type */}
        <div>
          <LabelField htmlFor="fuelType">{t("fuel_type")}</LabelField>
          <SelectField
            name="fuelType"
            value={fromData.fuelType}
            placeholder={t("select_fuel_type")}
            onChange={handleChange}
            options={[
              { label: t("diesel"), value: "diesel" },
              { label: t("petrol"), value: "petrol" },
              { label: t("cng"), value: "cng" },
              { label: t("electric"), value: "electric" },
              { label: t("lpg"), value: "lpg" },
            ]}
          />
        </div>

        {/* Ownership */}
        {/*<div>*/}
        {/*  <LabelField htmlFor="ownership">Ownership</LabelField>*/}
        {/*  <SelectField*/}
        {/*    name="ownership"*/}
        {/*    value={fromData.ownership}*/}
        {/*    onChange={handleChange}*/}
        {/*    placeholder="Select Ownership..."*/}
        {/*    options={[*/}
        {/*      { label: "Owned", value: "owned" },*/}
        {/*      { label: "Leased", value: "leased" },*/}
        {/*      { label: "Rented", value: "rented" },*/}
        {/*      { label: "Contract", value: "contract" },*/}
        {/*    ]}*/}
        {/*  />*/}
        {/*</div>*/}

        {/* Status */}
        <div>
          <LabelField htmlFor="status">{t("status")}</LabelField>
          <SelectField
            name="status"
            value={fromData.status}
            onChange={handleChange}
            placeholder={t("select_status")}
            options={[
              { label: t("active"), value: "active" },
              { label: t("maintenance"), value: "maintenance" },
              { label: t("inactive"), value: "inactive" },
              { label: t("retired"), value: "retired" },
            ]}
          />
        </div>

        {/* keyword */}
        <div className="md:col-span-2">
          <LabelField htmlFor="keyword">{t("keyword")}</LabelField>
          <InputField
            type="text"
            placeholder={t("keyword_placeholder")}
            value={fromData.keyword}
            onChange={(e) =>
              setFromData((prev) => ({
                ...prev,
                keyword: e.target.value,
              }))
            }
          />
        </div>
      </div>
    </SearchCard>
  );
}
