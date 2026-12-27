import Card from "@/components/transport/SearchCard.jsx";
import {
  LabelField,
  SelectField,
  DatePickerField,
} from "@/components/ui/FromField.jsx";
import {
  workshop,
} from "@/data/selectDemoData.js";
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
  handleClick,
  printPermission,
  addPermission,
}) {
  const { t } = useTranslation();
  const { vehiclesData, companiesData, fetchData } = useGlobalData();

  useEffect(() => {
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (companiesData.length === 0) fetchData("companies");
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
      company_id: "",
      workshop_type: "",
      status: "",
    });
  };

  return (
    <Card
      handleSearch={handleSearch}
      print={print}
      handlePrint={handlePrint}
      handleReset={handleReset}
      handleClick={handleClick}
      addBtn={true}
      printBtn={true}
      addPermission={addPermission}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {/* Vehicle */}
        <div>
          <LabelField htmlFor="company_id">{t("workshopPage.company")}</LabelField>
          <SelectField
            name="company_id"
            value={fromData?.company_id}
            placeholder={t("workshopPage.select_company")}
            onChange={handleChange}
            options={companiesData}
          />
        </div>

        {/* issue Type */}
        <div>
          <LabelField htmlFor="workshop_type">{t("workshopPage.workshop_type")}</LabelField>
          <SelectField
            name="workshop_type"
            value={fromData?.workshop_type}
            placeholder={t("workshopPage.select_type")}
            onChange={handleChange}
            options={workshop}
          />
        </div>

        {/* Status */}
        <div>
          <LabelField htmlFor="status">{t("workshopPage.status")}</LabelField>
          <SelectField
            name="status"
            value={fromData?.status}
            onChange={handleChange}
            placeholder={t("workshopPage.select_status")}
            options={statusOptions}
          />
        </div>
      </div>
    </Card>
  );
}
