import Card from "@/components/transport/SearchCard.jsx";
import { useEffect } from "react";
import { useGlobalData } from "@/context/GlobalDataContext";
import {
  LabelField,
  SelectField,
  DatePickerField,
} from "@/components/ui/FromField.jsx";
import { useTranslation } from "react-i18next";

export default function SearchFrom({
  handlePrint,
  print,
  fromData,
  setFromData,
  handleSearch,
  statusOptions,
  handleClick,
  printPermission,
  addPermission,
}) {
  const { t } = useTranslation();
  const { employeesData, vehiclesData, fetchData } = useGlobalData();

  useEffect(() => {
    if (employeesData.length === 0) fetchData("employees");
    if (vehiclesData.length === 0) fetchData("vehicles");
  }, []);

  // Handle select/input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFromData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  console.log(statusOptions);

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
      employee_id: "",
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
      link="/create-kmpl"
      addBtn={true}
      printBtn={true}
      addPermission={addPermission}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-5">
        {/* Vehicle */}
        <div>
          <LabelField htmlFor="vehicle_id">{t("kmplPage.vehicle")}</LabelField>
          <SelectField
            name="vehicle_id"
            value={fromData?.vehicle_id}
            placeholder={t("kmplPage.selectVehicle")}
            onChange={handleChange}
            options={vehiclesData}
            isMultiple
          />
        </div>

        {/* Employee */}
        <div>
          <LabelField htmlFor="employee_id">
            {t("kmplPage.employee")}
          </LabelField>
          <SelectField
            name="employee_id"
            value={fromData?.employee_id}
            placeholder={t("kmplPage.selectEmployee")}
            onChange={handleChange}
            options={employeesData}
            isMultiple
          />
        </div>

        {/* Start Date */}
        <div>
          <LabelField htmlFor="start">{t("kmplPage.startDate")}</LabelField>
          <DatePickerField
            name="start"
            value={fromData?.start}
            onChange={(date) => handleDateChange("start", date)}
          />
        </div>

        {/* end Date */}
        <div>
          <LabelField htmlFor="end">{t("kmplPage.endDate")}</LabelField>
          <DatePickerField
            name="end"
            value={fromData?.end}
            onChange={(date) => handleDateChange("end", date)}
          />
        </div>

        {/* Status */}
        <div>
          <LabelField htmlFor="status">{t("kmplPage.status")}</LabelField>
          <SelectField
            name="status"
            value={fromData?.status}
            onChange={handleChange}
            placeholder={t("kmplPage.selectStatus")}
            options={statusOptions}
          />
        </div>
      </div>
    </Card>
  );
}
