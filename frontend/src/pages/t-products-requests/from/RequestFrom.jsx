import { useState, useEffect } from "react";
import {
  LabelField,
  SelectField,
  TextareaField,
  DatePickerField,
  InputField,
} from "@/components/ui/FromField.jsx";

import {
  moduleType,
  trxType,
  priority,
  RequestType,
  DestinationType,
} from "@/data/selectDemoData.js";

import Card from "@/pages/Trips/Card.jsx";
import SubCategoryService from "@/services/SubCategoryService.js";
import SectorService, { sectorLabel } from "@/services/SectorService.js";

import { toast } from "react-toastify";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import TVMaintenanceJobService from "@/services/TVMaintenanceJobService.js";
import DepartmentService from "@/services/DepartmentService.js";
import { useTranslation } from "react-i18next";

export default function RequestFrom({
  selectedType,
  setTypeSelect,
  formData,
  setFormData,
}) {
  const { t } = useTranslation("translation", { keyPrefix: "productStoreRequestPage.create" });
  const [subCategoriesData, setSubCategoriesData] = useState([]);
  const [sectorsData, setSectorsData] = useState([]);
  const [ maintenanceJobData, setmaintenanceJobData ] = useState([])
  const [ departmentData, setDepartmentData ] = useState([])
  const [reload, setReload] = useState(false)

  const { employeesData, vehiclesData, vehicleProductsData, companiesData, fetchData } =
    useGlobalData();

  useEffect(() => {
    if (employeesData.length === 0) fetchData("employees");
    if (companiesData.length === 0) fetchData("companies");
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (vehicleProductsData.length === 0) fetchData("products");
  }, [reload]);

  const [error, setError] = useState("");

  // ------------------------------
  // FIXED fetchAllService()
  // ------------------------------
  const fetchAllService = async () => {
    try {
      const subCategoryService = new SubCategoryService();
      const sectorService = new SectorService();
      const tvMaintenanceService = new TVMaintenanceJobService()
      const departmentService = new DepartmentService();

      const [
        subCategoriesResponseRaw,
        sectorsResponseRaw,
        maintenanceJobResponseRaw,
        departmentResponseRaw
      ] = await Promise.all([
        subCategoryService.getVehicleSubActiveList(),
        sectorService.getAll(),
        tvMaintenanceService.getAll(),
        departmentService.getAll()
      ]);

      const subCategories = Array.isArray(subCategoriesResponseRaw)
        ? subCategoriesResponseRaw
        : Array.isArray(subCategoriesResponseRaw)
          ? subCategoriesResponseRaw
          : [];

      const sectors = Array.isArray(sectorsResponseRaw)
        ? sectorsResponseRaw
        : Array.isArray(sectorsResponseRaw)
          ? sectorsResponseRaw
          : [];

      const maintenance = Array.isArray(maintenanceJobResponseRaw?.mergedData)
        ? maintenanceJobResponseRaw?.mergedData
        : Array.isArray(maintenanceJobResponseRaw)
          ? maintenanceJobResponseRaw
          : [];

      const departments = Array.isArray(departmentResponseRaw)
        ? departmentResponseRaw
        : Array.isArray(departmentResponseRaw)
          ? departmentResponseRaw
          : [];

      setSubCategoriesData(
        subCategories.map((s) => ({
          value: s.id,
          label: s.subCategoryName,
        })),
      );

      setSectorsData(
        sectors.map((s) => ({
          value: s.id,
          // `Name (code)` — sectorCode is read-only (assigned by HRM sync).
          label: sectorLabel(s, s.name),
          code: s?.sectorCode ?? "",
        })),
      );

      setmaintenanceJobData(
        maintenance.map((s) => ({
          value: s.id,
          label: s.job_title,
        })),
      );

      setDepartmentData(
        departments.map((s) => ({
          value: s.id,
          label: s.name,
        }))
      )
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error(t("messages.dropdownError"));
    }
  };

  useEffect(() => {
    fetchAllService();
  }, []);

  // ------------------------------
  // Handlers
  // ------------------------------
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const selectTypeHandleChange = (e) => {
    if (!formData.from_vehicle_id) {
      setError(t("messages.selectVehicleFirst"));
      return;
    }
    setError("");
    const { value } = e.target;
    setTypeSelect(value);
    setFormData((prev) => ({ ...prev, product_type: value }));
  };

  return (
    <Card className="shadow-lg shadow-gray-400" title={t("title")} loader={true} reload={reload} setReload={setReload}>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* company_id */}
        <div>
          <LabelField htmlFor="company_id">{t("fields.company")}</LabelField>
          <SelectField
            name="company_id"
            value={formData.company_id}
            options={companiesData}
            onChange={handleChange}
            placeholder={t("placeholders.selectCompany")}
          />
        </div>

        {/* department_id */}
        <div>
          <LabelField htmlFor="department_id">{t("fields.department")}</LabelField>
          <SelectField
            name="department_id"
            options={departmentData}
            value={formData.department_id}
            onChange={handleChange}
            placeholder={t("placeholders.selectDepartment")}
          />

          {error && (
            <p className="mt-1 text-sm font-medium text-red-500">{error}</p>
          )}
        </div>

        {/* vehicle_id */}
        <div>
          <LabelField htmlFor="vehicle_id">{t("fields.vehicle")}</LabelField>
          <SelectField
            name="vehicle_id"
            options={vehiclesData}
            value={formData.vehicle_id}
            onChange={handleChange}
            placeholder={t("placeholders.selectVehicle")}
          />
        </div>

        {/* maintenance_job_id */}
        <div>
          <LabelField htmlFor="maintenance_job_id">{t("fields.maintenanceJob")}</LabelField>
          <SelectField
            name="maintenance_job_id"
            options={maintenanceJobData}
            value={formData.maintenance_job_id}
            onChange={handleChange}
            placeholder={t("placeholders.selectMaintenanceJob")}
          />
        </div>

        {/* sector_id */}
        <div>
          <LabelField htmlFor="sector_id">{t("fields.sector")}</LabelField>
          <SelectField
            name="sector_id"
            options={sectorsData}
            value={formData.sector_id}
            onChange={handleChange}
            placeholder={t("placeholders.selectSector")}
          />
        </div>

        {/* source_warehouse_id */}
        <div>
          <LabelField htmlFor="source_warehouse_id">
            {t("fields.sourceWarehouse")}
          </LabelField>
          <SelectField
            name="source_warehouse_id"
            options={sectorsData}
            value={formData.source_warehouse_id}
            onChange={handleChange}
            placeholder={t("placeholders.selectWarehouse")}
          />
        </div>

        {/* destination_warehouse_id */}
        <div>
          <LabelField htmlFor="destination_warehouse_id">
            {t("fields.destinationWarehouse")}
          </LabelField>
          <SelectField
            name="destination_warehouse_id"
            options={sectorsData}
            value={formData.destination_warehouse_id}
            onChange={handleChange}
            placeholder={t("placeholders.selectWarehouse")}
          />
        </div>

        {/* request_type */}
        <div>
          <LabelField htmlFor="request_type">{t("fields.requestType")}</LabelField>
          <SelectField
            name="request_type"
            options={RequestType.map((option) => ({ ...option, label: t(`options.requestType.${option.value}`) }))}
            value={formData.request_type}
            onChange={handleChange}
            placeholder={t("placeholders.selectRequestType")}
          />
        </div>

        {/* request_date */}
        <div>
          <LabelField htmlFor="request_date">{t("fields.requestDate")}</LabelField>
          <DatePickerField
            name="request_date"
            value={formData.request_date}
            onChange={(date) =>
              handleChange({ target: { name: "request_date", value: date } })
            }
          />
        </div>

        {/* needed_by_date */}
        <div>
          <LabelField htmlFor="needed_by_date">{t("fields.neededByDate")}</LabelField>
          <DatePickerField
            name="needed_by_date"
            value={formData.needed_by_date}
            onChange={(date) =>
              handleChange({ target: { name: "needed_by_date", value: date } })
            }
          />
        </div>

        {/*/!* request_type *!/*/}
        {/*<div>*/}
        {/*  <LabelField htmlFor="request_type">request Type</LabelField>*/}
        {/*  <SelectField*/}
        {/*    name="request_type"*/}
        {/*    options={RequestType}*/}
        {/*    value={formData.request_type}*/}
        {/*    onChange={handleChange}*/}
        {/*    placeholder={t("placeholders.selectDestinationType")}*/}
        {/*  />*/}
        {/*</div>*/}

        {/* destination_type */}
        <div>
          <LabelField htmlFor="destination_type">
            {t("fields.destinationType")}
          </LabelField>
          <SelectField
            name="destination_type"
            options={DestinationType.map((option) => ({ ...option, label: t(`options.destinationType.${option.value}`) }))}
            value={formData.destination_type}
            onChange={handleChange}
            placeholder={t("placeholders.selectDestinationType")}
          />
        </div>

        {/* priority */}
        <div>
          <LabelField htmlFor="priority">{t("fields.priority")}</LabelField>
          <SelectField
            name="priority"
            options={priority.map((option) => ({ ...option, label: t(`options.priority.${option.value}`) }))}
            value={formData.priority}
            onChange={handleChange}
            placeholder={t("placeholders.selectPriority")}
          />
        </div>

        {/* purpose */}
        <div>
          <LabelField htmlFor="purpose">{t("fields.purpose")}</LabelField>
          <InputField
            name="purpose"
            value={formData.purpose}
            onChange={handleChange}
            placeholder={t("placeholders.enterPurpose")}
          />
        </div>

        {/* remarks */}
        <div className="md:col-span-2">
          <LabelField htmlFor="remarks">{t("fields.remarks")}</LabelField>
          <TextareaField
            name="remarks"
            value={formData.remarks}
            onChange={handleChange}
            placeholder={t("placeholders.enterRemarks")}
          />
        </div>
      </div>
    </Card>
  );
}
