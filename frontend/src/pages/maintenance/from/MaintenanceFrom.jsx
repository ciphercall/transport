import React, { useState, useEffect } from "react";
import {
  LabelField,
  SelectField,
  TextareaField,
  DatePickerField,
  InputField,
} from "@/components/ui/FromField.jsx";

import Card from "@/pages/Trips/Card.jsx";

import TVMaintenanceRequestService from "@/services/TVMaintenanceRequestService";
import TWorkshopService from "@/services/TWorkshopService";
import DealerService from "@/services/DealerService.js";
import SubCategoryService from "@/services/SubCategoryService.js";

import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { PlusIcon } from "@heroicons/react/16/solid";

export default function MaintenanceForm({
  setTypeSelect,
  setPro_id,
  formData,
  setFormData,
  setShow,
  reload,
  setReload,
  setError,
  error,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "createMaintenance",
  });
  const [maintenanceRequestsData, setMaintenanceRequestsData] = useState([]);
  const [workshopsData, setWorkshopsData] = useState([]);
  const [dealersData, setDealersData] = useState([]);
  const [subCategoriesData, setSubCategoriesData] = useState([]);

  const {
    employeesData,
    vehiclesData,
    issueTypesData,
    transportSector,
    fetchData,
  } = useGlobalData();

  useEffect(() => {
    if (employeesData.length === 0) fetchData("employees");
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (issueTypesData.length === 0) fetchData("issueTypes");
    if (transportSector.length === 0) fetchData("transport-sector");
  }, []);

  useEffect(() => {
    if (reload) {
      fetchData("issueTypes");
    }
  }, [reload]);

  const fetchAllService = async () => {
    try {
      const tvMaintenanceRequestService = new TVMaintenanceRequestService();
      const tWorkshopService = new TWorkshopService();
      const subCategoryService = new SubCategoryService();
      const dealerService = new DealerService();

      const [
        dealersResponseRaw,
        workshopsResponseRaw,
        maintenanceResponseRaw,
        subCategoriesResponseRaw,
      ] = await Promise.all([
        dealerService.getServiceDealList(),
        tWorkshopService.getAll(),
        tvMaintenanceRequestService.getValidMaintenanceRequests(),
        subCategoryService.getVehicleSubActiveList(),
      ]);

      const dealers = Array.isArray(dealersResponseRaw?.data)
        ? dealersResponseRaw.data
        : Array.isArray(dealersResponseRaw)
          ? dealersResponseRaw
          : [];

      const workshops = Array.isArray(workshopsResponseRaw?.data)
        ? workshopsResponseRaw.data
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
        : [];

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

      console.log("maintenanceRequests", maintenanceRequests);

      setMaintenanceRequestsData(
        maintenanceRequests.map((r) => ({
          value: r.id,
          label: `${r.tVehicleNo} - [${r.issue_type_info?.map((e) => e.name).join(", ")}]→${r?.request_date}`,
        })),
      );

      setSubCategoriesData(
        Array.from(
          new Map(
            subCategories
              .map((s) => ({
                value: Number(s.childCategoryId ?? s.id),
                label: s.childCategoryName,
              }))
              .filter(
                (option) => Number.isFinite(option.value) && option.value > 0,
              )
              .map((option) => [option.value, option]),
          ).values(),
        ),
      );
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error(t("load_dropdown_failed"));
    } finally {
      setReload(false);
    }
  };

  useEffect(() => {
    fetchAllService();

    if (reload) {
      if (employeesData.length === 0) fetchData("employees");
      if (vehiclesData.length === 0) fetchData("vehicles");
      if (issueTypesData.length === 0) fetchData("issueTypes");
      if (transportSector.length === 0) fetchData("transport-sector");
    }
  }, [reload]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSectorChange = (event) => {
    const sectorId = event?.target?.value ?? event?.value ?? "";

    setError("");

    setFormData((prev) => ({
      ...prev,
      sector_id: sectorId,
    }));
  };

  const selectTypeHandleChange = (event, selectedOptions) => {
    if (!formData.sector_id) {
      setError(t("select_sector_first"));
      return;
    }

    const rawValues = Array.isArray(selectedOptions)
      ? selectedOptions
      : Array.isArray(event?.target?.value)
        ? event.target.value
        : Array.isArray(event)
          ? event
          : [];

    const selectedTypeIds = [
      ...new Set(
        rawValues
          .map((item) =>
            Number(item && typeof item === "object" ? item.value : item),
          )
          .filter((id) => Number.isFinite(id) && id > 0),
      ),
    ];

    const selectedTypeIdSet = new Set(selectedTypeIds);

    setError("");
    setTypeSelect(selectedTypeIds);

    // Product dropdown selection is only an optional list filter. Reset it
    // whenever the selected product types change.
    setPro_id?.([]);

    setFormData((prev) => ({
      ...prev,
      product_type: selectedTypeIds,

      // Remove already-added detail rows whose type was deselected.
      details: (prev.details || []).filter((detail) =>
        selectedTypeIdSet.has(
          Number(detail.childCategoryId ?? detail.subCategoryId),
        ),
      ),
    }));
  };

  return (
    <Card
      className="shadow-lg shadow-gray-400"
      title={t("maintenance")}
      loader
      reload={reload}
      setReload={setReload}
    >
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Request */}
        <div>
          <LabelField htmlFor="maintenance_request_id">
            {t("requests")}
          </LabelField>
          <SelectField
            name="maintenance_request_id"
            options={maintenanceRequestsData.map((r) => ({
              value: r.value,
              label: r.label,
            }))}
            value={formData.maintenance_request_id}
            onChange={handleChange}
            placeholder={t("select_request")}
          />
        </div>

        {/* Workshop */}
        <div>
          <LabelField htmlFor="workshop_id">{t("workshop")}</LabelField>
          <SelectField
            name="workshop_id"
            options={workshopsData}
            value={formData.workshop_id}
            onChange={handleChange}
            placeholder={t("select_workshop")}
          />
        </div>

        {/* Sector select */}
        <div>
          <LabelField htmlFor="sector_id">{t("sector")}</LabelField>
          <SelectField
            name="sector_id"
            options={transportSector}
            value={formData.sector_id}
            onChange={handleSectorChange}
            placeholder={t("select_sector")}
          />

          {error && (
            <p className="mt-1 text-sm font-medium text-red-500">{error}</p>
          )}
        </div>

        {/* Job Title */}
        <div>
          <LabelField htmlFor="job_title">{t("job_title")}</LabelField>
          <InputField
            name="job_title"
            placeholder={t("enter_job_title")}
            value={formData.job_title}
            onChange={handleChange}
          />
        </div>

        {/* Job Type */}
        <div>
          <LabelField htmlFor="job_type">{t("job_type")}</LabelField>
          <SelectField
            name="job_type"
            options={[
              { value: "internal", label: t("internal") },
              { value: "external", label: t("external") },
            ]}
            value={formData.job_type}
            onChange={handleChange}
            placeholder={t("select_job_type")}
          />
        </div>

        {/* Vehicle */}
        <div>
          <LabelField htmlFor="vehicle_id">{t("vehicle")}</LabelField>
          <SelectField
            name="vehicle_id"
            options={vehiclesData}
            value={formData.vehicle_id}
            onChange={handleChange}
            placeholder={t("select_vehicle")}
          />
        </div>

        {/* Driver */}
        <div>
          <LabelField htmlFor="driver_id">{t("driver")}</LabelField>
          <SelectField
            name="driver_id"
            options={employeesData}
            value={formData.driver_id}
            onChange={handleChange}
            placeholder={t("select_driver")}
          />
        </div>

        {/* Mechanic */}
        <div>
          <LabelField htmlFor="mechanic_id">{t("mechanic")}</LabelField>
          <SelectField
            name="mechanic_id"
            options={employeesData}
            value={formData.mechanic_id}
            onChange={handleChange}
            placeholder={t("select_mechanic")}
          />
        </div>

        {/* Job Date */}
        <div>
          <LabelField htmlFor="job_date">{t("job_date")}</LabelField>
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
          <LabelField htmlFor="issue_type">{t("issue_type")}</LabelField>

          <div className="flex items-end gap-2">
            <div className="flex-1">
              <SelectField
                name="issue_type"
                options={issueTypesData} // includes "Brake Noise"
                value={formData.issue_type}
                onChange={handleChange}
                placeholder={t("select_issue_type")}
                isClearable
                isMultiple
                isSearchable
              />
            </div>

            <button
              type="button"
              onClick={() => setShow("issueType")}
              className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-500 text-white transition-colors hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
            >
              <PlusIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* maintenanceOdometer */}
        <div>
          <LabelField htmlFor="maintenanceOdometer">
            {t("maintenance_odometer")}
          </LabelField>
          <InputField
            type="number"
            name="maintenanceOdometer"
            placeholder={t("enter_maintenance_odometer")}
            value={formData.maintenanceOdometer}
            onChange={handleChange}
          />
        </div>

        {/* Performed By */}
        <div>
          <LabelField htmlFor="performed_by">{t("performed_by")}</LabelField>
          <SelectField
            name="performed_by"
            options={dealersData}
            value={formData.performed_by}
            onChange={handleChange}
            placeholder={t("select_performed_by")}
          />
        </div>

        {/* Products Type */}
        <div>
          <LabelField htmlFor="product_type">{t("product_type")}</LabelField>
          <SelectField
            name="product_type"
            options={subCategoriesData}
            value={
              Array.isArray(formData.product_type) ? formData.product_type : []
            }
            onChange={selectTypeHandleChange}
            placeholder={t("select_type")}
            isClearable
            isMultiple
            isDisabled={!formData.sector_id}
          />
        </div>

        {/* Description */}
        <div className="md:col-span-2">
          <LabelField htmlFor="job_description">
            {t("job_description")}
          </LabelField>
          <TextareaField
            name="job_description"
            value={formData.job_description}
            onChange={handleChange}
            placeholder={t("enter_job_description")}
          />
        </div>
      </div>
    </Card>
  );
}
