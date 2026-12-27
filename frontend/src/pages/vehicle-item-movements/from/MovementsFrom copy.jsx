import { useState, useEffect } from "react";
import {
  LabelField,
  SelectField,
  TextareaField,
  DatePickerField,
} from "@/components/ui/FromField.jsx";

import { moduleType, trxType } from "@/data/selectDemoData.js";

import Card from "@/pages/Trips/Card.jsx";
import SubCategoryService from "@/services/SubCategoryService.js";
import SectorService from "@/services/SectorService.js";

import { toast } from "react-toastify";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import TVMaintenanceJobService from "@/services/TVMaintenanceJobService.js";

export default function MovementsFrom({
  selectedType,
  setTypeSelect,
  formData,
  setFormData,
}) {
  const [subCategoriesData, setSubCategoriesData] = useState([]);
  const [sectorsData, setSectorsData] = useState([]);
  const [ maintenanceJobData, setmaintenanceJobData ] = useState([])

  const { employeesData,vehiclesData, companiesData, fetchData } =
    useGlobalData();

  useEffect(() => {
    if (employeesData.length === 0) fetchData("employees");
    if (companiesData.length === 0) fetchData("companies");
    if (vehiclesData.length === 0) fetchData("vehicles");
  }, []);

  const [error, setError] = useState("");

  // ------------------------------
  // FIXED fetchAllService()
  // ------------------------------
  const fetchAllService = async () => {
    try {
      const subCategoryService = new SubCategoryService();
      const sectorService = new SectorService();
      const tvMaintenanceService = new TVMaintenanceJobService()

      const [
        subCategoriesResponseRaw,
        sectorsResponseRaw,
        maintenanceJobResponseRaw,
      ] = await Promise.all([
        subCategoryService.getVehicleSubActiveList(),
        sectorService.getAll(),
        tvMaintenanceService.getAll()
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

      setSubCategoriesData(
        subCategories.map((s) => ({
          value: s.id,
          label: s.childCategoryName,
        })),
      );

      setSectorsData(
        sectors.map((s) => ({
          value: s.id,
          label: s.name,
        })),
      );

      setmaintenanceJobData(
        maintenance.map((s) => ({
          value: s.id,
          label: s.job_title,
        })),
      );
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load dropdown data.");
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
      setError("Please select a from vehicle first");
      return;
    }
    setError("");
    const { value } = e.target;
    setTypeSelect(value);
    setFormData((prev) => ({ ...prev, product_type: value }));
  };

  return (
    <Card className="shadow-lg shadow-gray-400" title={"Create Vehicle Item Movements"}>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* from_vehicle_id */}
        <div>
          <LabelField htmlFor="from_vehicle_id">from vehicle</LabelField>
          <SelectField
            name="from_vehicle_id"
            options={vehiclesData}
            value={formData.from_vehicle_id}
            onChange={handleChange}
            placeholder="Select from vehicle..."
          />

          {error && (
            <p className="mt-1 text-sm font-medium text-red-500">{error}</p>
          )}
        </div>

        {/* to_vehicle_id */}
        <div>
          <LabelField htmlFor="to_vehicle_id">to vehicle</LabelField>
          <SelectField
            name="to_vehicle_id"
            options={vehiclesData}
            value={formData.to_vehicle_id}
            onChange={handleChange}
            placeholder="Select to vehicle..."
          />
        </div>

        {/* company_id */}
        <div>
          <LabelField htmlFor="company_id">company</LabelField>
          <SelectField
            name="company_id"
            value={formData.company_id}
            options={companiesData}
            onChange={handleChange}
            placeholder="Select Company"
          />
        </div>

        {/* module */}
        <div>
          <LabelField htmlFor="module">module</LabelField>
          <SelectField
            name="module"
            options={moduleType}
            value={formData.module}
            onChange={handleChange}
            placeholder="Select Module"
          />
        </div>

        {/* trx_type */}
        <div>
          <LabelField htmlFor="trx_type">trx type</LabelField>
          <SelectField
            name="trx_type"
            options={trxType}
            value={formData.trx_type}
            onChange={handleChange}
            placeholder="Select trx type"
          />
        </div>

        {/* trx_date */}
        <div>
          <LabelField htmlFor="trx_date">trx date</LabelField>
          <DatePickerField
            name="trx_date"
            value={formData.trx_date}
            onChange={(date) =>
              handleChange({ target: { name: "trx_date", value: date } })
            }
          />
        </div>

        {/* maintenance_job_id */}
        <div>
          <LabelField htmlFor="maintenance_job_id">maintenance</LabelField>
          <SelectField
            name="maintenance_job_id"
            options={maintenanceJobData}
            value={formData.maintenance_job_id}
            onChange={handleChange}
            placeholder="Select to vehicle..."
          />
        </div>

        {/* Products Type */}
        <div>
          <LabelField htmlFor="product_type">Products Type</LabelField>
          <SelectField
            name="product_type"
            options={subCategoriesData}
            value={formData.product_type}
            onChange={selectTypeHandleChange}
            placeholder="Select Type"
          />
        </div>

        {/* note */}
        <div className="md:col-span-2">
          <LabelField htmlFor="note">movement note</LabelField>
          <TextareaField
            name="note"
            value={formData.note}
            onChange={handleChange}
            placeholder="Enter note..."
          />
        </div>
      </div>
    </Card>
  );
}
