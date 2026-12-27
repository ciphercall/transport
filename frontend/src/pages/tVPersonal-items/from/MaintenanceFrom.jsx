import { useState, useEffect } from "react";
import {
  LabelField,
  SelectField,
  TextareaField,
  DatePickerField,
  InputField,
} from "@/components/ui/FromField.jsx";

import { issueTypes } from "@/data/selectDemoData.js";

import Card from "@/pages/Trips/Card.jsx";

import TVMaintenanceRequestService from "@/services/TVMaintenanceRequestService";
import TWorkshopService from "@/services/TWorkshopService";
import EmployeeService from "@/services/EmployeeService.js";
import TpVehiclesService from "@/services/TpVehiclesService.js";
import DealerService from "@/services/DealerService.js";
import SubCategoryService from "@/services/SubCategoryService.js";
import SectorService, { sectorLabel } from "@/services/SectorService.js";

import { toast } from "react-toastify";

export default function MaintenanceForm({
  selectedType,
  setTypeSelect,
  formData,
  setFormData,
}) {
  const [maintenanceRequestsData, setMaintenanceRequestsData] = useState([]);
  const [workshopsData, setWorkshopsData] = useState([]);
  const [employeesData, setEmployeesData] = useState([]);
  const [vehiclesData, setVehiclesData] = useState([]);
  const [dealersData, setDealersData] = useState([]);
  const [subCategoriesData, setSubCategoriesData] = useState([]);
  const [sectorsData, setSectorsData] = useState([]);

  const [error, setError] = useState("");

  // ------------------------------
  // FIXED fetchAllService()
  // ------------------------------
  const fetchAllService = async () => {
    try {
      const tvMaintenanceRequestService = new TVMaintenanceRequestService();
      const tWorkshopService = new TWorkshopService();
      const employeeService = new EmployeeService();
      const vehicleService = new TpVehiclesService();
      const subCategoryService = new SubCategoryService();
      const sectorService = new SectorService();

      const dealerService = new DealerService();

      const [
        employeesResponseRaw,
        vehiclesResponseRaw,
        dealersResponseRaw,
        workshopsResponseRaw,
        maintenanceResponseRaw,
        subCategoriesResponseRaw,
        sectorsResponseRaw,
      ] = await Promise.all([
        employeeService.getSalesEmpList(),
        vehicleService.getAll(),
        dealerService.getDealList(),
        tWorkshopService.getAll(),
        tvMaintenanceRequestService.getAll(),
        subCategoryService.getVehicleSubActiveList(),
        sectorService.getAll(),
      ]);

      console.log("subCategoriesResponseRaw", subCategoriesResponseRaw);

      // Normalize arrays safely
      const employees = Array.isArray(employeesResponseRaw?.data)
        ? employeesResponseRaw.data
        : Array.isArray(employeesResponseRaw)
          ? employeesResponseRaw
          : [];

      const vehicles = Array.isArray(vehiclesResponseRaw?.data)
        ? vehiclesResponseRaw.data
        : Array.isArray(vehiclesResponseRaw)
          ? vehiclesResponseRaw
          : [];

      const dealers = Array.isArray(dealersResponseRaw?.data)
        ? dealersResponseRaw.data
        : Array.isArray(dealersResponseRaw)
          ? dealersResponseRaw
          : [];

      const workshops = Array.isArray(workshopsResponseRaw?.mergedData)
        ? workshopsResponseRaw.mergedData
        : Array.isArray(workshopsResponseRaw)
          ? workshopsResponseRaw
          : [];

      const maintenanceRequests = Array.isArray(maintenanceResponseRaw?.data)
        ? maintenanceResponseRaw.data
        : Array.isArray(maintenanceResponseRaw)
          ? maintenanceResponseRaw
          : [];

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

      // Prepare dropdown data
      setEmployeesData(
        employees.map((e) => ({
          value: e.employeeId,
          label: e.employeeName,
        })),
      );

      setVehiclesData(
        vehicles.map((v) => ({
          value: v.id,
          label: v.tVehicleNo,
        })),
      );

      setDealersData(
        dealers.map((d) => ({
          value: d.id,
          label: d.tradeName,
        })),
      );

      setWorkshopsData(
        workshops.map((w) => ({
          value: w.id,
          label: w.workshop_name,
        })),
      );

      setMaintenanceRequestsData(
        maintenanceRequests.map((r) => ({
          value: r.id,
          label: r.vehicle?.tVehicleNo,
          issue_type: r.issue_type,
        })),
      );

      setSubCategoriesData(
        subCategories.map((s) => ({
          value: s.id,
          label: s.subCategoryName,
        })),
      );

      console.log("sectorsasas", sectors);

      setSectorsData(
        sectors.map((s) => ({
          value: s.id,
          // `Name (code)` — sectorCode is read-only (assigned by HRM sync).
          label: sectorLabel(s, s.name),
          code: s?.sectorCode ?? "",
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
    if (!formData.sector_id) {
      setError("Please select a sector first");
      return;
    }
    setError("");
    const { value } = e.target;
    setTypeSelect(value);
    setFormData((prev) => ({ ...prev, product_type: value }));
  };

  console.log(selectedType, "fdfd");

  return (
    <Card className="shadow-lg shadow-gray-400" title={"Maintenance"}>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Sector select */}
        <div>
          <LabelField htmlFor="sector_id">Sector</LabelField>
          <SelectField
            name="sector_id"
            options={sectorsData}
            value={formData.sector_id}
            onChange={(e) => {
              handleChange(e);
              setError("");
            }}
            placeholder="Select Sector..."
          />

          {error && (
            <p className="mt-1 text-sm font-medium text-red-500">{error}</p>
          )}
        </div>

        {/* Job Title */}
        <div>
          <LabelField htmlFor="job_title">Job Title</LabelField>
          <InputField
            name="job_title"
            placeholder="Enter Job Title..."
            value={formData.job_title}
            onChange={handleChange}
          />
        </div>

        {/* Job Type */}
        <div>
          <LabelField htmlFor="job_type">Job Type</LabelField>
          <SelectField
            name="job_type"
            options={[
              { value: "internal", label: "Internal" },
              { value: "external", label: "External" },
            ]}
            value={formData.job_type}
            onChange={handleChange}
            placeholder="Select Job Type"
          />
        </div>

        {/* Request */}
        <div>
          <LabelField htmlFor="maintenance_request_id">Requests</LabelField>
          <SelectField
            name="maintenance_request_id"
            options={maintenanceRequestsData.map((r) => ({
              value: r.value,
              label: r.label + " - " + r.issue_type,
            }))}
            value={formData.maintenance_request_id}
            onChange={handleChange}
            placeholder="Select Request"
          />
        </div>

        {/* Vehicle */}
        <div>
          <LabelField htmlFor="vehicle_id">Vehicle</LabelField>
          <SelectField
            name="vehicle_id"
            options={vehiclesData}
            value={formData.vehicle_id}
            onChange={handleChange}
            placeholder="Select Vehicle"
          />
        </div>

        {/* Mechanic */}
        <div>
          <LabelField htmlFor="mechanic_id">Mechanic</LabelField>
          <SelectField
            name="mechanic_id"
            options={employeesData}
            value={formData.mechanic_id}
            onChange={handleChange}
            placeholder="Select Mechanic"
          />
        </div>

        {/* Workshop */}
        <div>
          <LabelField htmlFor="workshop_id">WorkShop</LabelField>
          <SelectField
            name="workshop_id"
            options={workshopsData}
            value={formData.workshop_id}
            onChange={handleChange}
            placeholder="Select WorkShop"
          />
        </div>

        {/* Job Date */}
        <div>
          <LabelField htmlFor="job_date">Job Date</LabelField>
          <DatePickerField
            name="job_date"
            value={formData.job_date}
            onChange={(date) =>
              handleChange({ target: { name: "job_date", value: date } })
            }
          />
        </div>

        {/* Issue Type */}
        <div>
          <LabelField htmlFor="issue_type">Issue Type</LabelField>
          <SelectField
            name="issue_type"
            options={issueTypes} // includes "Brake Noise"
            value={formData.issue_type}
            onChange={handleChange}
            placeholder="Select Issue Type"
          />
        </div>

        {/* Performed By */}
        <div>
          <LabelField htmlFor="performed_by">Performed By</LabelField>
          <SelectField
            name="performed_by"
            options={dealersData}
            value={formData.performed_by}
            onChange={handleChange}
            placeholder="Select Performed By"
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

        {/* Description */}
        <div className="md:col-span-2">
          <LabelField htmlFor="job_description">Job Description</LabelField>
          <TextareaField
            name="job_description"
            value={formData.job_description}
            onChange={handleChange}
            placeholder="Enter Job Description..."
          />
        </div>
      </div>
    </Card>
  );
}
