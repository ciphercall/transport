import Card from "@/components/transport/SearchCard.jsx";
import { useEffect } from "react";
import {
  LabelField,
  SelectField,
  TailwindDatePicker,
} from "@/components/ui/FromField.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx"; // you can replace with your actual data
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
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "maintenanceList",
  });
  const {
    employeesData,
    vehiclesData,
    fetchData,
    workshopsData,
    issueTypesData,
    vehicleProductsData,
    transportSector,
    productType,
  } = useGlobalData();

  useEffect(() => {
    if (employeesData.length === 0) fetchData("employees");
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (workshopsData.length === 0) fetchData("workshops");
    if (issueTypesData.length === 0) fetchData("issueTypes");
    if (vehicleProductsData.length === 0) fetchData("products");
    if (transportSector.length === 0) fetchData("transport-sector");
    if (productType.length === 0) fetchData("product-type");
  }, [
    employeesData.length,
    fetchData,
    issueTypesData.length,
    productType.length,
    transportSector.length,
    vehicleProductsData.length,
    vehiclesData.length,
    workshopsData.length,
  ]);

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
      sector_id: "",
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
      link="/create-maintenance"
      addBtn={true}
      printBtn={true}
      addPermission={addPermission}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
        {/* Sector */}
        <div>
          <LabelField htmlFor="sector_id">{t("sector")}</LabelField>
          <SelectField
            name="sector_id"
            value={fromData?.sector_id}
            placeholder={t("select_sector")}
            onChange={handleChange}
            options={transportSector}
            isMultiple
          />
        </div>

        {/* Vehicle */}
        <div>
          <LabelField htmlFor="vehicle_id">{t("vehicle")}</LabelField>
          <SelectField
            name="vehicle_id"
            value={fromData?.vehicle_id}
            placeholder={t("select_vehicle")}
            onChange={handleChange}
            options={vehiclesData}
            isMultiple
          />
        </div>

        {/* mechanic */}
        <div>
          <LabelField htmlFor="mechanic_id">{t("mechanic")}</LabelField>
          <SelectField
            name="mechanic_id"
            value={fromData?.mechanic_id}
            placeholder={t("select_mechanic")}
            onChange={handleChange}
            options={employeesData}
            isMultiple
          />
        </div>

        {/* workshop_id */}
        <div>
          <LabelField htmlFor="workshop_id">{t("workshop")}</LabelField>
          <SelectField
            name="workshop_id"
            value={fromData?.workshop_id}
            placeholder={t("select_workshop")}
            onChange={handleChange}
            options={workshopsData}
          />
        </div>

        {/* issue_type */}
        <div>
          <LabelField htmlFor="issue_type">{t("issue_type")}</LabelField>
          <SelectField
            name="issue_type"
            value={fromData?.issue_type}
            placeholder={t("select_issue_type")}
            onChange={handleChange}
            options={issueTypesData}
            isMultiple
            isSearchable
          />
        </div>

        {/*/!* Income Date *!/*/}
        {/*<div>*/}
        {/*  <LabelField htmlFor="income_date">Income Date</LabelField>*/}
        {/*  <DatePickerField*/}
        {/*    name="income_date"*/}
        {/*    value={fromData?.income_date}*/}
        {/*    onChange={(date) => handleDateChange("income_date", date)}*/}
        {/*  />*/}
        {/*</div>*/}

        {/* ProductType */}
        <div>
          <LabelField htmlFor="productType">{t("product_type")}</LabelField>
          <SelectField
            name="productType"
            value={fromData?.productType}
            placeholder={t("select_product_type")}
            onChange={handleChange}
            options={productType}
            isMultiple
          />
        </div>
        {/* Products */}
        <div>
          <LabelField htmlFor="product_id">{t("parts")}</LabelField>
          <SelectField
            name="product_id"
            value={fromData?.product_id}
            placeholder={t("select_parts")}
            onChange={handleChange}
            options={vehicleProductsData}
            isMultiple
          />
        </div>

        {/* Status */}
        <div>
          <LabelField htmlFor="status">{t("status")}</LabelField>
          <SelectField
            name="status"
            value={fromData?.status}
            onChange={handleChange}
            placeholder={t("select_status")}
            options={statusOptions}
          />
        </div>

        {/* Date */}
        <div>
          <LabelField htmlFor="status">{t("start_end_date")}</LabelField>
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
