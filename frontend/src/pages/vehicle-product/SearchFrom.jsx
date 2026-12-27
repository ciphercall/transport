import { LabelField, SelectField } from "@/components/ui/FromField.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useEffect, useState } from "react";
import CategoryService from "@/services/CategoryService.js";
import ProductService from "@/services/ProductService.js";
import { toast } from "react-toastify"; // you can replace with your actual data
import { useTranslation } from "react-i18next";

export default function SearchFrom({
  fromData,
  setFromData,
  setProductList,
  productList,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "vehicleProductPage",
  });
  const { vehiclesData, vTypesData, fetchData } = useGlobalData();
  const [allcategories, setAllCategories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubCategories] = useState([]);
  const [childCategories, setChildCategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);

  useEffect(() => {
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (vTypesData.length === 0) fetchData("v-types");
  }, []);

  const fetchCategories = async (type) => {
    try {
      let response = [];
      switch (type) {
        case "allCategories":
          response = await new CategoryService().getAll();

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

        case "allProducts":
          response = await new ProductService().getApproveProList();

          setAllProducts(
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

  useEffect(() => {
    fetchCategories("allProducts");
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFromData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // When product selected
    if (name === "product_id" && value) {
      const selectedProduct =
        childCategories.length > 0
          ? childCategories.find((item) => item.value == value)
          : allProducts.find((item) => item.value == value);

      if (!selectedProduct) return;

      setProductList((prev) => {
        // prevent duplicate product
        const alreadyExists = prev.some((item) => item.product_id == value);

        if (alreadyExists) {
          toast.warning(t("product_exists"));
          return prev;
        }

        return [
          ...prev,
          {
            name: fromData.vehicleType,
            vehicleTypeId: fromData.vehicleType,
            productName: selectedProduct.label,
            company_id: 3, // you can make dynamic later
            product_id: value,
            qty: 1,
            batch_no: "001",
            isNew: true,
          },
        ];
      });
    }
  };

  // const filteredProducts =
  //   childCategories && childCategories.length > 0
  //     ? childCategories
  //     : allProducts.filter(
  //         (product) =>
  //           !productList.some((added) => added.product_id === product.value),
  //       );

  const filteredProducts =
    childCategories.length > 0
      ? childCategories.filter(
          (product) =>
            !productList.some((added) => added.product_id == product.value),
        )
      : allProducts.filter(
          (product) =>
            !productList.some((added) => added.product_id == product.value),
        );

  return (
    <div className="rounded-lg p-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
        {/* vehicleType */}
        <div>
          <LabelField htmlFor="vehicleType">{t("vehicle_type")}</LabelField>
          <SelectField
            name="vehicleType"
            value={fromData?.vehicleType}
            onChange={handleChange}
            placeholder={t("select_vehicle_type")}
            options={vTypesData}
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

        {/* product_id */}
        <div>
          <LabelField htmlFor="product_id">{t("product")}</LabelField>
          <SelectField
            name="product_id"
            value={fromData?.product_id}
            onChange={handleChange}
            placeholder={t("select_product")}
            options={filteredProducts}
            isSearchable={true}
          />
        </div>
      </div>
    </div>
  );
}
