import Card from "@/components/transport/SearchCard.jsx";
import {
  LabelField,
  SelectField,
  TailwindDatePicker,
} from "@/components/ui/FromField.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function DocSearch({
  handlePrint,
  print,
  fromData,
  setFromData,
  handleSearch,
  statusOptions,
  addBtn,
  handleClear,
  printBtn,
  handleClick,
  vehicleList,
  printPermission,
  addPermission,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "vehicleDocumentsPage",
  });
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

  const handleReset = () => {
    setFromData({
      companyId: "",
      vehicleTypeId: "",
      fuelType: "",
      ownership: "",
      status: "",
      start_date: "",
      end_date: "",
    });
  };

  return (
    <Card
      handleSearch={handleSearch}
      print={print}
      handlePrint={handlePrint}
      handleReset={handleReset}
      addBtn={addBtn}
      handleClear={handleClear}
      printBtn={printBtn}
      handleClick={handleClick}
      addPermission={addPermission}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
        {/* vehicleId */}
        <div>
          <LabelField htmlFor="vehicleId">{t("vehicle")}</LabelField>
          <SelectField
            id="vehicleId"
            name="vehicleId"
            options={vehiclesData}
            value={fromData.vehicleId}
            placeholder={t("select_vehicle")}
            onChange={handleChange}
            isMultiple
            isClearable
          />
        </div>

        {/* Paper Type */}
        <div>
          <LabelField htmlFor="type">{t("paper_type")}</LabelField>
          <SelectField
            name="type"
            value={fromData.type}
            placeholder={t("select_paper_type")}
            onChange={handleChange}
            options={[
              ...[
                "registration",
                "fitness",
                "route_permit",
                "tax_token",
                "import_documents",
                "pollution",
                "lease_agreement",
                "other",
              ].map((value) => ({ label: t(value), value })),
            ]}
          />
        </div>

        {/* Status */}
        <div>
          <LabelField htmlFor="status">{t("status")}</LabelField>
          <SelectField
            name="status"
            value={fromData.status}
            onChange={handleChange}
            placeholder={t("select_status")}
            options={statusOptions}
          />
        </div>

        {/* Date */}
        <div>
          <LabelField htmlFor="dateRange">{t("date_range")}</LabelField>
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
