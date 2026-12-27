import Card from "@/components/transport/SearchCard.jsx";
import { useEffect } from "react";
import {
  LabelField,
  SelectField,
  DatePickerField,
  TailwindDatePicker,
} from "@/components/ui/FromField.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { RequestType } from "@/data/selectDemoData.js"; // you can replace with your actual data
import { useTranslation } from "react-i18next";

export default function SearchFrom({
  handlePrint,
  print,
  fromData,
  setFromData,
  handleSearch,
  statusOptions,
  handleReload,
  printPermission,
  addPermission,
  data
}) {
  const { t } = useTranslation("translation", { keyPrefix: "productStoreRequestPage" });
  const { sectorData, vehiclesData, maintenanceData, fetchData } =
    useGlobalData();

  useEffect(() => {
    if (sectorData.length === 0) fetchData("sectors");
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (maintenanceData.length === 0) fetchData("maintenance");
  }, []);

  // Handle select/input change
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
  const handleReset = async () => {
    handleReload();
    setFromData({
      vehicle_id: "",
      mechanic_id: "",
      income_date: "",
      status: "",
    });
  };

  return (
    <Card
      handleSearch={handleSearch}
      print={print}
      handlePrint={handlePrint}
      handleReset={handleReset}
      link="/product-store-request-create"
      addBtn={true}
      printBtn={true}
      addPermission={addPermission}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {/* vehicle_id */}
        <div>
          <LabelField htmlFor="vehicle_id">{t("filters.vehicle")}</LabelField>
          <SelectField
            name="vehicle_id"
            value={fromData?.vehicle_id}
            placeholder={t("filters.selectVehicle")}
            onChange={handleChange}
            options={vehiclesData}
          />
        </div>

        {/* sector_id */}
        <div>
          <LabelField htmlFor="sector_id">{t("filters.sector")}</LabelField>
          <SelectField
            name="sector_id"
            value={fromData?.sector_id}
            placeholder={t("filters.selectSector")}
            onChange={handleChange}
            options={sectorData}
          />
        </div>

        {/*request_type */}
        <div>
          <LabelField htmlFor="request_type">{t("filters.requestType")}</LabelField>
          <SelectField
            name="request_type"
            value={fromData?.request_type}
            placeholder={t("filters.selectRequestType")}
            onChange={handleChange}
            options={RequestType}
          />
        </div>

        {/* maintenance_job_id */}
        <div>
          <LabelField htmlFor="maintenance_job_id">{t("filters.maintenanceJob")}</LabelField>
          <SelectField
            name="maintenance_job_id"
            value={fromData?.maintenance_job_id}
            placeholder={t("filters.selectMaintenanceJob")}
            onChange={handleChange}
            options={maintenanceData}
          />
        </div>

        {/* Status */}
        <div>
          <LabelField htmlFor="status">{t("filters.status")}</LabelField>
          <SelectField
            name="status"
            value={fromData?.status}
            onChange={handleChange}
            placeholder={t("filters.selectStatus")}
            options={statusOptions}
          />
        </div>

        {/* Date */}
        <div>
          <LabelField htmlFor="date_range">{t("filters.dateRange")}</LabelField>
          <TailwindDatePicker
            value={{
              startDate: fromData?.start_date || null,
              endDate: fromData?.end_date || null,
            }}
            onChange={(newValue) => {
              setFromData((prev) => ({
                ...prev,
                start_date: newValue?.startDate || "",
                end_date: newValue?.endDate || "",
              }));
            }}
            inputClassName="h-10"
          />
        </div>
      </div>
    </Card>
  );
}
