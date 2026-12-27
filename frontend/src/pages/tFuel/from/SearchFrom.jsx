import { useGlobalData } from "@/context/GlobalDataContext.jsx"; // replace with your actual data
import { useEffect } from "react";
import Card from "@/components/transport/SearchCard.jsx";
import {
  LabelField,
  SelectField,
  DatePickerField,
} from "@/components/ui/FromField.jsx";
import { fuelTypes } from "@/data/selectDemoData.js";
import { useTranslation } from "react-i18next";

export default function SearchForm({
  handlePrint,
  print,
  fromData,
  setFromData,
  handleSearch,
  statusOptions,
  handleClick,
  addPermission,
  printPermission,
  addBtn,
  printBtn,
  type,
}) {
  const { t } = useTranslation();
  const {
    employeesData,
    vehiclesData,
    sectorData,
    tripsData,
    transportSector,
    productData,
    fetchData,
  } = useGlobalData();

  useEffect(() => {
    if (employeesData.length === 0) fetchData("employees");
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (transportSector.length === 0) fetchData("transport-sector");
    if (tripsData.length === 0) fetchData("trips");
    if (productData.length === 0) fetchData("fuel-products");
  }, []);

  // Handle input/select change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFromData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle date change
  const handleDateChange = (name, value) => {
    setFromData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Reset form
  const handleReset = () => {
    setFromData({
      product_id: "",
      station_id: "",
      trip_id: "",
      vehicle_id: "",
      driver_id: "",
      status: "",
      start: "",
      end: "",
    });
  };

  return (
    <Card
      handleSearch={handleSearch}
      print={print}
      handlePrint={handlePrint}
      handleReset={handleReset}
      link="/create-fuel"
      addBtn={addBtn}
      addPermission={addPermission}
      printBtn={printBtn}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
        {/* Group By */}
        {type === "valid" && (
          <div>
            <LabelField htmlFor="group_by">{t("fuelIssuePage.group_by")}</LabelField>
            <SelectField
              name="group_by"
              value={fromData?.group_by}
              placeholder={t("fuelIssuePage.select_group")}
              onChange={handleChange}
              options={[
                { label: t("fuelIssuePage.vehicle"), value: "vehicle" },
                { label: t("fuelIssuePage.product"), value: "product" },
                { label: t("fuelIssuePage.station"), value: "station" },
                { label: t("fuelIssuePage.trip"), value: "trip" },
                { label: t("fuelIssuePage.driver"), value: "driver" },
              ]}
            />
          </div>
        )}

        {/* Trip Dropdown */}
        <div>
          <LabelField htmlFor="product_id">{t("fuelIssuePage.product")}</LabelField>
          <SelectField
            id="product_id"
            name="product_id"
            options={productData}
            value={fromData?.product_id || ""}
            placeholder={t("fuelIssuePage.select_product")}
            onChange={handleChange}
          />
        </div>

        {/* Trip Dropdown */}
        <div>
          <LabelField htmlFor="trip_id">{t("fuelIssuePage.trip")}</LabelField>
          <SelectField
            id="trip_id"
            name="trip_id"
            options={tripsData}
            value={fromData?.trip_id || ""}
            placeholder={t("fuelIssuePage.select_trip")}
            onChange={handleChange}
          />
        </div>

        {/* Station */}
        <div>
          <LabelField htmlFor="station_id">{t("fuelIssuePage.station")}</LabelField>
          <SelectField
            name="station_id"
            value={fromData?.station_id}
            placeholder={t("fuelIssuePage.select_station")}
            onChange={handleChange}
            options={transportSector}
            isMultiple={true}
          />
        </div>

        {/* Vehicle */}
        <div>
          <LabelField htmlFor="vehicle_id">{t("fuelIssuePage.vehicle")}</LabelField>
          <SelectField
            name="vehicle_id"
            value={fromData?.vehicle_id}
            placeholder={t("fuelIssuePage.select_vehicle")}
            onChange={handleChange}
            options={vehiclesData}
            isMultiple
          />
        </div>

        {/* Driver */}
        <div>
          <LabelField htmlFor="driver_id">{t("fuelIssuePage.driver")}</LabelField>
          <SelectField
            name="driver_id"
            value={fromData?.driver_id}
            placeholder={t("fuelIssuePage.select_driver")}
            onChange={handleChange}
            options={employeesData}
            isMultiple
          />
        </div>

        {/* Status */}
        {type !== "valid" && (
          <div>
            <LabelField htmlFor="status">{t("fuelIssuePage.status")}</LabelField>
            <SelectField
              name="status"
              value={fromData?.status}
              onChange={handleChange}
              placeholder={t("fuelIssuePage.select_status")}
              options={statusOptions}
            />
          </div>
        )}

        {/* Start Date */}
        <div>
          <LabelField htmlFor="start">{t("fuelIssuePage.start_date")}</LabelField>
          <DatePickerField
            name="start"
            value={fromData?.start}
            onChange={(date) => handleDateChange("start", date)}
          />
        </div>

        {/* End Date */}
        <div>
          <LabelField htmlFor="end">{t("fuelIssuePage.end_date")}</LabelField>
          <DatePickerField
            name="end"
            value={fromData?.end}
            onChange={(date) => handleDateChange("end", date)}
          />
        </div>
      </div>
    </Card>
  );
}
