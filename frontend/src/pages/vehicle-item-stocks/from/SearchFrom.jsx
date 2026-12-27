import Card from "@/components/transport/SearchCard.jsx";
import {
  LabelField,
  SelectField,
  TailwindDatePicker,
} from "@/components/ui/FromField.jsx";
import { UsageType } from "@/data/selectDemoData.js";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useEffect, useState } from "react";
import CategoryService from "@/services/CategoryService.js";
import { toast } from "react-toastify"; // you can replace with your actual data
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
  const { t } = useTranslation("translation", { keyPrefix: "itemStocksPage" });
  const { vehiclesData, fetchData } = useGlobalData();
  const [allcategories, setAllCategories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubCategories] = useState([]);
  const [childCategories, setChildCategories] = useState([]);

  useEffect(() => {
    if (vehiclesData.length === 0) fetchData("vehicles");
  }, []);

  const fetchCategories = async (type) => {
    try {
      let response = [];
      switch (type) {
        case "allCategories":
          response = await new CategoryService().getCateList();

          setAllCategories(
            Array.isArray(response)
              ? response.map((e) => ({ value: e.id, label: e.name }))
              : [],
          );
          break;

        case "categories":
          response = await new CategoryService().getByCategory(
            fromData.categoryId,
          );
          setCategories(
            Array.isArray(response)
              ? response.map((e) => ({ value: e.id, label: e.subCategoryName }))
              : [],
          );
          break;

        case "subCategories":
          response = await new CategoryService().getBySubCategory(
            fromData.subCategoryId,
          );

          setSubCategories(
            Array.isArray(response)
              ? response.map((e) => ({
                  value: e.id,
                  label: e.childCategoryName,
                }))
              : [],
          );
          break;

        case "childCategories":
          response = await new CategoryService().getByFChildCategory(
            fromData.childCategoryId,
          );

          setChildCategories(
            Array.isArray(response)
              ? response.map((e) => ({
                  value: e.id,
                  label: e.productName,
                }))
              : [],
          );
          break;

        default:
          throw new Error("Unknown data type");
      }
    } catch (error) {
      console.error(`Error fetching ${type}:`, error);
      toast.error(t("load_failed", { type }));
    } finally {
      // setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories("allCategories");
  }, []);

  useEffect(() => {
    if (!fromData?.categoryId) {
      setCategories([]);
      return;
    }

    fetchCategories("categories");
  }, [fromData?.categoryId]);

  useEffect(() => {
    if (!fromData?.subCategoryId) {
      setSubCategories([]);
      return;
    }

    fetchCategories("subCategories");
  }, [fromData?.subCategoryId]);

  useEffect(() => {
    if (!fromData?.childCategoryId) {
      setChildCategories([]);
      return;
    }

    fetchCategories("childCategories");
  }, [fromData?.childCategoryId]);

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
      addBtn={false}
      printBtn={true}
      addPermission={addPermission}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {/* vehicleId */}
        <div>
          <LabelField htmlFor="vehicleId">{t("vehicle")}</LabelField>
          <SelectField
            name="vehicleId"
            value={fromData?.vehicleId}
            placeholder={t("select_vehicle")}
            onChange={handleChange}
            options={vehiclesData}
            isMultiple
          />
        </div>

        {/* usageType */}
        <div>
          <LabelField htmlFor="usageType">{t("usage_type")}</LabelField>
          <SelectField
            name="usageType"
            value={fromData?.usageType}
            placeholder={t("select_type")}
            onChange={handleChange}
            options={UsageType.map((option) => ({
              ...option,
              label: t(option.value),
            }))}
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

        {/* categoryId */}
        <div>
          <LabelField htmlFor="categoryId">{t("category")}</LabelField>
          <SelectField
            name="categoryId"
            value={fromData?.categoryId}
            onChange={handleChange}
            placeholder={t("select_category")}
            options={allcategories}
          />
        </div>

        {/* categoryId */}
        <div>
          <LabelField htmlFor="subCategoryId">{t("sub_category")}</LabelField>
          <SelectField
            name="subCategoryId"
            value={fromData?.subCategoryId}
            onChange={handleChange}
            placeholder={t("select_sub_category")}
            options={categories}
          />
        </div>

        {/* childCategoryId */}
        <div>
          <LabelField htmlFor="childCategoryId">
            {t("child_category")}
          </LabelField>
          <SelectField
            name="childCategoryId"
            value={fromData?.childCategoryId}
            onChange={handleChange}
            placeholder={t("select_child_category")}
            options={subcategories}
          />
        </div>

        {/* productId */}
        <div>
          <LabelField htmlFor="productId">{t("product")}</LabelField>
          <SelectField
            name="productId"
            value={fromData?.productId}
            onChange={handleChange}
            placeholder={t("select_product")}
            options={childCategories}
          />
        </div>

        {/* Date */}
        <div>
          <LabelField htmlFor="dateRange">{t("date_range")}</LabelField>
          <TailwindDatePicker
            value={{
              startDate: fromData?.startDate || null,
              endDate: fromData?.endDate || null,
            }}
            onChange={(newValue) => {
              setFromData((prev) => ({
                ...prev,
                startDate: newValue?.startDate || "",
                endDate: newValue?.endDate || "",
              }));
            }}
            inputClassName="h-10"
          />
        </div>
      </div>
    </Card>
  );
}
