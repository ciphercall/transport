import Card from "@/components/transport/SearchCard.jsx";
import {
  LabelField,
  SelectField,
  DatePickerField,
  TailwindDatePicker,
} from "@/components/ui/FromField.jsx";
// import { drivers, TripType, issueTypes } from "@/data/selectDemoData.js";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useEffect } from "react"; // you can replace with your actual data
import { useTranslation } from "react-i18next";

export default function SearchFrom({
  handlePrint,
  print,
  fromData,
  setFromData,
  handleSearch,
  statusOptions,
  // handleClick,
  printPermission,
  addPermission,
}) {
  const { t } = useTranslation();
  const {
    vehiclesData,
    workshopsData,
    employeesData,
    issueTypesData,
    vehicleProductsData,
    fetchData,
  } = useGlobalData();

  useEffect(() => {
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (workshopsData.length === 0) fetchData("workshops");
    if (employeesData.length === 0) fetchData("employees");
    if (issueTypesData.length === 0) fetchData("issueTypes");
    if (vehicleProductsData.length === 0) fetchData("products");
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
  const handleReset = () => {
    setFromData({
      vehicle_id: "",
      issue_type: "",
      status: "",
      part_id: "",
    });
  };

  return (
    <Card
      handleSearch={handleSearch}
      print={print}
      handlePrint={handlePrint}
      handleReset={handleReset}
      // handleClick={handleClick}
      addBtn={true}
      printBtn={true}
      link={"/create-request"}
      addPermission={addPermission}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {/* Vehicle */}
        {/*<div>*/}
        {/*  <LabelField htmlFor="request_id">Request</LabelField>*/}
        {/*  <SelectField*/}
        {/*    name="request_id"*/}
        {/*    value={fromData?.request_id}*/}
        {/*    placeholder="Select request..."*/}
        {/*    onChange={handleChange}*/}
        {/*    options={vehiclesData}*/}
        {/*  />*/}
        {/*</div>*/}

        {/* Vehicle */}
        <div>
          <LabelField htmlFor="vehicle_id">{t("maintenanceRequest.vehicle")}</LabelField>
          <SelectField
            name="vehicle_id"
            value={fromData?.vehicle_id}
            placeholder={t("maintenanceRequest.select_vehicle")}
            onChange={handleChange}
            options={vehiclesData}
            isMultiple
          />
        </div>

        {/* issue Type */}
        <div>
          <LabelField htmlFor="issue_type">{t("maintenanceRequest.issue_types")}</LabelField>
          <SelectField
            name="issue_type"
            value={fromData?.issue_type}
            placeholder={t("maintenanceRequest.select_issue_types")}
            onChange={handleChange}
            options={issueTypesData}
            isMultiple
            isClearable
          />
        </div>

        {/* workshop_id */}
        <div>
          <LabelField htmlFor="workshop_id">{t("maintenanceRequest.workshop")}</LabelField>
          <SelectField
            name="workshop_id"
            value={fromData?.workshop_id}
            placeholder={t("maintenanceRequest.select_workshop")}
            onChange={handleChange}
            options={workshopsData}
          />
        </div>

        {/* driver_id */}
        <div>
          <LabelField htmlFor="driver_id">{t("maintenanceRequest.employee")}</LabelField>
          <SelectField
            name="driver_id"
            value={fromData?.driver_id}
            placeholder={t("maintenanceRequest.select_employee")}
            onChange={handleChange}
            options={employeesData}
            isMultiple
          />
        </div>

        <div>
          <LabelField htmlFor="part_id">{t("maintenanceRequest.parts")}</LabelField>
          <SelectField
            name="part_id"
            value={fromData?.part_id}
            placeholder={t("maintenanceRequest.select_parts")}
            onChange={handleChange}
            options={vehicleProductsData}
            isMultiple
          />
        </div>

        {/* Status */}
        <div>
          <LabelField htmlFor="status">{t("maintenanceRequest.status")}</LabelField>
          <SelectField
            name="status"
            value={fromData?.status}
            onChange={handleChange}
            placeholder={t("maintenanceRequest.select_status")}
            options={statusOptions}
          />
        </div>

        {/* Date */}
        <div>
          <LabelField htmlFor="status">{t("maintenanceRequest.start_end_date")}</LabelField>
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
