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
  data,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "itemMovementsPage",
  });
  const { employeesData, vehiclesData, maintenanceData, fetchData } =
    useGlobalData();

  useEffect(() => {
    if (employeesData.length === 0) fetchData("employees");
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
      link="/create-movements"
      addBtn={true}
      printBtn={true}
      addPermission={addPermission}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
        {/* from_vehicle_id */}
        <div>
          <LabelField htmlFor="from_vehicle_id">{t("from_vehicle")}</LabelField>
          <SelectField
            name="from_vehicle_id"
            value={fromData?.from_vehicle_id}
            placeholder={t("select_from_vehicle")}
            onChange={handleChange}
            options={vehiclesData}
          />
        </div>

        {/* to_vehicle_id */}
        <div>
          <LabelField htmlFor="to_vehicle_id">{t("to_vehicle")}</LabelField>
          <SelectField
            name="to_vehicle_id"
            value={fromData?.to_vehicle_id}
            placeholder={t("select_to_vehicle")}
            onChange={handleChange}
            options={vehiclesData}
          />
        </div>

        {/* trx_code */}
        <div>
          <LabelField htmlFor="trx_code">{t("trx_code")}</LabelField>
          <SelectField
            name="trx_code"
            value={fromData?.trx_code}
            placeholder={t("select_code")}
            onChange={handleChange}
            options={data.map((item) => ({
              value: item.trxCode,
              label: item.trxCode,
            }))}
          />
        </div>

        {/* trx_type */}
        <div>
          <LabelField htmlFor="trx_type">{t("trx_type")}</LabelField>
          <SelectField
            name="trx_type"
            value={fromData?.trx_type}
            placeholder={t("select_type")}
            onChange={handleChange}
            options={[...new Set(data.map((item) => item.trxType))].map(
              (type) => ({
                value: type,
                label: type,
              }),
            )}
          />
        </div>

        {/* maintenance_job_id */}
        <div>
          <LabelField htmlFor="maintenance_job_id">
            {t("maintenance_job")}
          </LabelField>
          <SelectField
            name="maintenance_job_id"
            value={fromData?.maintenance_job_id}
            placeholder={t("select_job")}
            onChange={handleChange}
            options={maintenanceData}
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
