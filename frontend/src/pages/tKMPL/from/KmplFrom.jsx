import React, { useEffect } from "react";
import { useGlobalData } from "@/context/GlobalDataContext";
import {
  LabelField,
  TextareaField,
  DatePickerField,
  SelectField,
} from "@/components/ui/FromField.jsx";
import Card from "@/pages/Trips/Card.jsx";
import { fuelTypes } from "@/data/selectDemoData.js";
import { useTranslation } from "react-i18next";

export default function KmplForm({
  formData,
  setFormData,
  typeSelect,
  setTypeSelect,
}) {
  const { t } = useTranslation();
  const { vehiclesData, employeesData, companiesData, fetchData } =
    useGlobalData();

  useEffect(() => {
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (employeesData.length === 0) fetchData("employees");
    if (companiesData.length === 0) fetchData("companies");
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTypeSelect = (event, fullObjects) => {
    // fullObjects contains the selected objects
    const normalized = Array.isArray(fullObjects)
      ? fullObjects
      : fullObjects
        ? [fullObjects]
        : [];

    setTypeSelect(normalized); // store full objects
    setFormData((prev) => ({
      ...prev,
      product_type: normalized.map((opt) => opt.value), // store only values
    }));
  };

  return (
    <Card
      className="shadow-lg shadow-gray-400"
      title={t("kmplPage.kmplRecord")}
    >
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div>
          <LabelField htmlFor="company_id">{t("kmplPage.company")}</LabelField>
          <SelectField
            name="company_id"
            options={companiesData}
            value={
              companiesData.find((c) => c.value === formData.company_id) || null
            }
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, company_id: e.target.value }))
            }
            placeholder={t("kmplPage.selectCompany")}
          />
        </div>

        <div>
          <LabelField htmlFor="vehicle_id">{t("kmplPage.vehicle")}</LabelField>
          <SelectField
            name="vehicle_id"
            options={vehiclesData}
            value={
              vehiclesData.find((v) => v.value === formData.vehicle_id) || null
            }
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, vehicle_id: e.target.value }))
            }
            placeholder={t("kmplPage.selectVehicle")}
          />
        </div>

        <div>
          <LabelField htmlFor="employee_id">
            {t("kmplPage.employee")}
          </LabelField>
          <SelectField
            name="employee_id"
            options={employeesData}
            value={
              employeesData.find((v) => v.value === formData.employee_id) ||
              null
            }
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, employee_id: e.target.value }))
            }
            placeholder={t("kmplPage.selectEmployee")}
          />
        </div>

        <div>
          <LabelField htmlFor="record_date">
            {t("kmplPage.recordDate")}
          </LabelField>
          <DatePickerField
            name="record_date"
            value={formData.record_date}
            onChange={(date) =>
              setFormData((prev) => ({ ...prev, record_date: date }))
            }
          />
        </div>

        <div className="md:col-span-2">
          <LabelField htmlFor="remarks">{t("kmplPage.remarks")}</LabelField>
          <TextareaField
            name="remarks"
            value={formData.remarks}
            onChange={handleChange}
            placeholder={t("kmplPage.enterRemarks")}
          />
        </div>

        <div className="md:col-span-2">
          <LabelField htmlFor="product_type">
            {t("kmplPage.productType")}
          </LabelField>
          <SelectField
            name="product_type"
            options={fuelTypes.map((option) => ({
              ...option,
              label: t(`kmplPage.${option.value}`, {
                defaultValue: option.label,
              }),
            }))}
            value={typeSelect} // keep as full objects
            onChange={handleTypeSelect}
            placeholder={t("kmplPage.selectType")}
            isMultiple={true}
          />
        </div>
      </div>
    </Card>
  );
}
