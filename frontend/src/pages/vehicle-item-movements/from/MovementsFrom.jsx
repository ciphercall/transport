import { useState, useEffect } from "react";
import {
  LabelField,
  SelectField,
  TextareaField,
  DatePickerField,
  InputField,
} from "@/components/ui/FromField.jsx";

import { moduleType, trxType } from "@/data/selectDemoData.js";

import Card from "@/pages/Trips/Card.jsx";
import SubCategoryService from "@/services/SubCategoryService.js";
import SectorService, { sectorLabel } from "@/services/SectorService.js";
import EmployeeService from "@/services/EmployeeService.js";
import { toast } from "react-toastify";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import TVMaintenanceJobService from "@/services/TVMaintenanceJobService.js";
import ProductService from "@/services/ProductService.js";
import Modal from "@/components/ui/Modal.jsx";
import { PlusIcon } from "@heroicons/react/16/solid";
import { useTranslation } from "react-i18next";

export default function MovementsFrom({
  selectedType,
  setTypeSelect,
  formData,
  setFormData,
  setShow,
  reload,
  setReload,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "createMovementsPage",
  });
  const [subCategoriesData, setSubCategoriesData] = useState([]);
  const [sectorsData, setSectorsData] = useState([]);
  const [maintenanceJobData, setmaintenanceJobData] = useState([]);
  const [product, setProduct] = useState([]);

  const {
    employeesData,
    vehiclesData,
    issueTypesData,
    companiesData,
    fetchData,
    transportSector,
  } = useGlobalData();

  useEffect(() => {
    if (employeesData.length === 0) fetchData("employees");
    if (companiesData.length === 0) fetchData("companies");
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (issueTypesData.length === 0) fetchData("issueTypes");
    if (transportSector.length === 0) fetchData("transport-sector");
  }, []);

  const [error, setError] = useState("");

  // ------------------------------
  // FIXED fetchAllService()
  // ------------------------------
  const fetchAllService = async () => {
    try {
      const subCategoryService = new SubCategoryService();
      const sectorService = new SectorService();
      const productService = new ProductService();

      const [subCategoriesResponseRaw, sectorsResponseRaw, productResponseRaw] =
        await Promise.all([
          subCategoryService.getVehicleSubActiveList(),
          sectorService.getAll(),
          productService.getProductWiseChildCategoryApproveList(),
        ]);

      const subCategories = Array.isArray(subCategoriesResponseRaw)
        ? subCategoriesResponseRaw
        : [];

      const sectors = Array.isArray(sectorsResponseRaw)
        ? sectorsResponseRaw
        : [];

      const products = Array.isArray(productResponseRaw?.data)
        ? productResponseRaw.data
        : Array.isArray(productResponseRaw)
          ? productResponseRaw
          : [];

      console.log("Fetched Product:", products);

      setSubCategoriesData(
        subCategories.map((s) => ({
          value: s.id,
          label: s.childCategoryName,
        })),
      );

      setProduct(
        products
          .map((p) => ({
            value: p.childCategoryId,
            label: `${p.childCategoryName} → ${p.productName}`,
          }))
          .filter((p) => p.value),
      );

      setSectorsData(
        sectors.map((s) => ({
          value: s.id,
          // `Name (code)` — sectorCode is read-only (assigned by HRM sync).
          label: sectorLabel(s, s.name),
          code: s?.sectorCode ?? "",
        })),
      );

      setmaintenanceJobData([]);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error(t("load_dropdown_failed"));
    }
  };

  const handleReloadClick = () => {
    setReload(true);
  };

  useEffect(() => {
    fetchAllService();
  }, []);

  useEffect(() => {
    if (!reload) return;

    const refreshData = async () => {
      try {
        // old dropdown data clear
        setSubCategoriesData([]);
        setProduct([]);
        setSectorsData([]);
        setmaintenanceJobData([]);

        await fetchAllService();

        // global dropdown data reload
        fetchData("employees");
        fetchData("vehicles");
        fetchData("issueTypes");
        fetchData("transport-sector");
      } finally {
        setReload(false);
      }
    };

    refreshData();
  }, [reload]);

  // ------------------------------
  // Handlers
  // ------------------------------
  const handleChange = async (e) => {
    const { name, value } = e.target;

    const nextIsReturn =
      name === "trx_type" && String(value || "").toLowerCase() === "return";

    setFormData((prev) => ({
      ...prev,
      company_id: 3,
      [name]: value,

      // trx type RETURN হলে to vehicle clear হবে
      ...(nextIsReturn ? { to_vehicle_id: "" } : {}),
    }));

    if (name === "from_vehicle_id") {
      setFormData((prev) => ({
        ...prev,
        company_id: 3,
        from_vehicle_id: value,
        maintenance_job_id: "",
        sector_id: "",
        mechanic_id: "",
        issue_type: "",
        trx_date: new Date().toISOString().split("T")[0],
        product_type: "",
        details: [],

        // current trx_type return হলে to_vehicle blank থাকবে
        ...(String(prev.trx_type || "").toLowerCase() === "return"
          ? { to_vehicle_id: "" }
          : {}),
      }));

      setTypeSelect("");
      setmaintenanceJobData([]);

      if (!value) return;

      try {
        const tvMaintenanceService = new TVMaintenanceJobService();

        const jobs =
          await tvMaintenanceService.getVehicleWiseLastSixMonthJobs(value);

        setmaintenanceJobData(
          jobs.map((j) => ({
            value: j.id,
            label:
              j.label ||
              `${j.job_no || ""} - ${j.job_title || "Maintenance Job"} - ${
                j.job_date || ""
              }`,
          })),
        );
      } catch (err) {
        console.error(err);
        toast.error(t("load_jobs_failed"));
      }
    }
  };

  const selectTypeHandleChange = (e) => {
    if (!formData.from_vehicle_id) {
      setError(t("select_from_first"));
      return;
    }
    setError("");
    const { value } = e.target;
    setTypeSelect(value);
    setFormData((prev) => ({ ...prev, product_type: value }));
  };
  const isReturn = String(formData.trx_type || "").toLowerCase() === "return";
  return (
    <Card
      className="shadow-lg shadow-gray-400"
      title={t("title")}
      loader
      reload={reload}
      setReload={setReload}
    >
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* trx_type */}
        <div>
          <LabelField htmlFor="trx_type">{t("trx_type")}</LabelField>
          <SelectField
            name="trx_type"
            options={trxType}
            value={formData.trx_type}
            onChange={handleChange}
            placeholder={t("select_trx_type")}
          />
        </div>
        {/* Return Type */}
        <div>
          <LabelField htmlFor="return_type">{t("return_type")}</LabelField>
          <SelectField
            name="return_type"
            options={[
              { value: "Good", label: t("good") },
              { value: "Repaired", label: t("repaired") },
              { value: "Partially Repaired", label: t("partially_repaired") },
              {
                value: "Returned Without Repair",
                label: t("without_repair"),
              },
              { value: "Damaged", label: t("damaged") },
            ]}
            value={formData.return_type}
            onChange={handleChange}
            placeholder={t("select_return_type")}
          />
        </div>

        {/* from_vehicle_id */}
        <div>
          <LabelField htmlFor="from_vehicle_id">{t("from_vehicle")}</LabelField>
          <SelectField
            name="from_vehicle_id"
            options={vehiclesData}
            value={formData.from_vehicle_id}
            onChange={handleChange}
            placeholder={t("select_from_vehicle")}
          />

          {error && (
            <p className="mt-1 text-sm font-medium text-red-500">{error}</p>
          )}
        </div>
        {/* maintenance_job_id */}
        <div>
          <LabelField htmlFor="maintenance_job_id">
            {t("maintenance")}
          </LabelField>
          <SelectField
            name="maintenance_job_id"
            options={maintenanceJobData}
            value={formData.maintenance_job_id}
            onChange={handleChange}
            placeholder={t("select_maintenance")}
          />
        </div>
        {/* to_vehicle_id */}
        {!isReturn && (
          <div>
            <LabelField htmlFor="to_vehicle_id">{t("to_vehicle")}</LabelField>
            <SelectField
              name="to_vehicle_id"
              options={vehiclesData}
              value={formData.to_vehicle_id}
              onChange={handleChange}
              placeholder={t("select_to_vehicle")}
            />
          </div>
        )}
        {/* sector_id */}
        <div>
          <LabelField htmlFor="sector_id">{t("sector")}</LabelField>
          <SelectField
            name="sector_id"
            options={transportSector}
            value={formData.sector_id}
            onChange={handleChange}
            placeholder={t("select_sector")}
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
        {/* company_id */}
        {/* <div>
          <LabelField htmlFor="company_id">company</LabelField>
          <SelectField
            name="company_id"
            value={formData.company_id}
            options={companiesData}
            onChange={handleChange}
            placeholder="Select Company"
          />
        </div> */}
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
                isMultiple
              />
            </div>
            {/* <button
              type="button"
              onClick={() => setShow("issueType")}
              className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-500 text-white transition-colors hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
            >
              <PlusIcon className="h-5 w-5" />
            </button> */}
          </div>
        </div>

        {/* module */}
        <div>
          <LabelField htmlFor="module">{t("module")}</LabelField>
          <SelectField
            name="module"
            options={moduleType}
            value={formData.module}
            onChange={handleChange}
            placeholder={t("select_module")}
          />
        </div>

        {/* trx_date */}
        <div>
          <LabelField htmlFor="trx_date">{t("trx_date")}</LabelField>
          <DatePickerField
            name="trx_date"
            value={formData.trx_date}
            onChange={(date) =>
              handleChange({ target: { name: "trx_date", value: date } })
            }
          />
        </div>
        {/* note */}
        <div className="md:col-span-2">
          <LabelField htmlFor="note">{t("movement_note")}</LabelField>
          <TextareaField
            name="note"
            value={formData.note}
            onChange={handleChange}
            placeholder={t("enter_note")}
          />
        </div>
        {/* Products */}
        <div className="md:col-span-2">
          <LabelField htmlFor="product_type">{t("products")}</LabelField>

          <div className="flex items-end gap-2">
            <div className="flex-1">
              {/* <SelectField
                name="product_type"
                options={product}
                value={formData.product_type}
                onChange={selectTypeHandleChange}
                placeholder="Select Type"
              /> */}
              <SelectField
                name="product_type"
                options={product}
                value={formData.product_type}
                onChange={isReturn ? undefined : selectTypeHandleChange}
                placeholder={
                  isReturn ? t("return_product_mode") : t("select_type")
                }
                disabled={isReturn}
                isDisabled={isReturn}
              />
            </div>

            <button
              type="button"
              disabled={isReturn}
              onClick={() => {
                if (isReturn) return;
                setShow("product");
              }}
              className={`flex h-10 w-10 items-center justify-center rounded-md text-white transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
                isReturn
                  ? "cursor-not-allowed bg-gray-500 opacity-50"
                  : "bg-emerald-500 hover:bg-emerald-600"
              }`}
            >
              <PlusIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Products Type */}
        <div>
          <LabelField htmlFor="product_type">{t("product_type")}</LabelField>
          <SelectField
            name="product_type"
            options={subCategoriesData}
            value={formData.product_type}
            onChange={selectTypeHandleChange}
            placeholder={t("select_type")}
          />
        </div>
      </div>
    </Card>
  );
}
