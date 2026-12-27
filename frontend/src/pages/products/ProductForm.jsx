import React, { useEffect, useState } from "react";
import Select from "@/components/ui/Select";
import Select2 from "react-select";
import Textinput from "@/components/ui/Textinput";
import Fileinput from "@/components/ui/Fileinput";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import { PlusIcon } from "@heroicons/react/16/solid";
import Modal from "@/components/ui/Modal";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import Alert from "@/components/ui/Alert";
import Checkbox from "@/components/ui/Checkbox";
import ProductService from "@/services/ProductService";
import CategoryService from "@/services/CategoryService";
import SubCategoryService from "@/services/SubCategoryService";
import ChildCategoryService from "@/services/ChildCategoryService";
import UnitService from "@/services/UnitService";
import CompanyService from "@/services/CompanyService";
import ChildCategoryProducts from "./components/ChildCategoryProducts";

import CategoryModal from "./components/modals/CategoryModal";
import SubCategoryModal from "./components/modals/SubCategoryModal";
import ChildCategoryModal from "./components/modals/ChildCategoryModal";
import BrandModal from "./components/modals/BrandModal";

// Redux
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import BrandService from "@/services/BrandService";

import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import { useTranslation } from "react-i18next";

const ProductForm = ({ poweredBy, setReload, setShow }) => {
  const { t } = useTranslation("translation", { keyPrefix: "productPage" });
  //
  const [showModal, setShowModal] = useState(null); // category / sub / child / brand
  const [newName, setNewName] = useState("");
  const [newPrefix, setNewPrefix] = useState("");
  const [contactNumber, setContactNumber] = useState("");

  // Category/Sub/Child Add Handler
  const handleAddNew = async () => {
    try {
      if (!newName || !newPrefix) {
        toast.error(t("fill_both_fields"));
        return;
      }

      if (showModal === "category") {
        await new CategoryService().create({
          name: newName,
          cPrefix: newPrefix,
          companyId: companyId,
        });
        toast.success(t("category_added"));
        getSupplements();
      } else if (showModal === "subcategory") {
        await new SubCategoryService().create({
          subCategoryName: newName,
          sPrefix: newPrefix,
          categoryId: categoryId,
        });
        toast.success(t("sub_category_added"));
        getSupplements();
      } else if (showModal === "childcategory") {
        await new ChildCategoryService().create({
          childCategoryName: newName,
          chPrefix: newPrefix,
          subCategoryId: subCategoryId,
        });
        toast.success(t("child_category_added"));
        getSupplements();
      } else if (showModal === "brand") {
        await new BrandService().create({
          name: newName,
          contactNumber: contactNumber,
          description: description,
        });
        toast.success(t("brand_added"));
        getSupplements();
      }

      setNewName("");
      setNewPrefix("");
      setShowModal(null);
    } catch (err) {
      console.log(err);
      toast.error(t("failed_to_add_item"));
    }
  };

  //
  // Supplementary form states
  const [companies, setCompanies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubCategories] = useState([]);
  const [childcategories, setChildCategories] = useState([]);
  const [units, setUnits] = useState([]);
  const [brands, setBrands] = useState([]);

  // UX
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});

  // flow
  const [flow, setFlow] = useState("");

  const [productName, setProductName] = useState("");
  const [productType, setProductType] = useState("");
  const [sn, setSn] = useState(false);
  const [qrCode, setQrCode] = useState(false);
  const [isSaleAble, setIsSaleAble] = useState(false);
  const [assetType, setAssetType] = useState("");
  const [is_consumable, setIsConsumable] = useState(false);
  const [usage_type, setUsageType] = useState("");
  const [batchNo, setBatchNo] = useState(false);
  const [companyId, setCompanyId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subCategoryId, setSubCategoryId] = useState("");
  const [childCategoryId, setChildCategoryId] = useState("");
  const [unitId, setUnitId] = useState("");
  const [image, setImage] = useState(null);
  const [basePrice, setBasePrice] = useState("");
  const [sizeOrWeight, setSizeOrWeight] = useState("");
  const [shortName, setShortName] = useState("");
  const [oldProductId, setOldProductId] = useState("");
  const [oldProductName, setOldProductName] = useState("");
  const [depreciationGrade, setDepreciationGrade] = useState("");
  const [addBrandName, setAddBrandName] = useState("");
  const [productForm, setProductForm] = useState("");
  const [warranty, setWarranty] = useState("");
  const [minStock, setMinStock] = useState("");
  const [description, setDescription] = useState("");
  const [crBy, setCrBy] = useState("");
  const [appBy, setAppBy] = useState("");
  const [status, setStatus] = useState("");

  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {}, []);

  const [productId, setProductId] = useState("");

  useEffect(() => {
    const fetchLatestId = async () => {
      try {
        const productService = new ProductService();
        const nextId = await productService.getLatestProductId();
        if (nextId) setProductId(nextId);
      } catch (err) {
        console.error("Error fetching latest product ID:", err);
      }
    };

    fetchLatestId();
  }, []);

  const handleSubCategoryChange = (e) => {
    const subId = e.target.value;
    setSubCategoryId(subId);

    const selectedSub = subcategories.find((s) => s.value === parseInt(subId));
    if (!selectedSub) return;

    const prefix = selectedSub.label.split("-").pop().trim();

    setProductId((prev) => {
      const baseId = prev.replace(/[A-Za-z]+$/, "");
      // return baseId + prefix;
      return prefix + baseId;
    });
  };

  const handlePrev = () => {
    setStepNumber(stepNumber - 1);
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    setLoading(true);
    try {
      setSuccess("");
      setError("");
      setValMsgs({});

      const payload = new FormData();
      payload.append("productName", productName);
      payload.append("productType", productType);
      payload.append("sn", sn ? "true" : "false");
      payload.append("qrCode", qrCode ? "true" : "false");
      payload.append("isSaleAble", isSaleAble ? "true" : "false");
      payload.append("assetType", assetType);
      payload.append("is_consumable", is_consumable ? "true" : "false");
      payload.append("usage_type", usage_type);
      payload.append("batchNo", batchNo ? "true" : "false");
      payload.append("companyId", companyId);
      payload.append("categoryId", categoryId);
      payload.append("subCategoryId", subCategoryId);
      payload.append("childCategoryId", childCategoryId);
      payload.append("unitId", unitId);
      payload.append("image", image);
      payload.append("basePrice", basePrice);
      payload.append("sizeOrWeight", sizeOrWeight);
      payload.append("shortName", shortName);
      payload.append("oldProductId", oldProductId);
      payload.append("oldProductName", oldProductName);
      // payload.append("depreciationGrade", depreciationGrade);
      payload.append(
        "depreciationGrade",
        depreciationGrade === "" ? "" : Number(depreciationGrade).toFixed(2),
      );
      payload.append("addBrandName", addBrandName);
      payload.append("productForm", productForm);
      payload.append("warranty", warranty);
      payload.append("minStock", minStock);
      payload.append("description", description);
      payload.append("crBy", crBy);
      payload.append("appBy", appBy);
      payload.append("status", status);

      // const data = await new ProductService().create(payload);
      // const msg = "Product added successfully!";
      // setSuccess(msg);
      // toast.success(msg);
      // navigate("/products-index");

      //
      const res = await new ProductService().create(payload);
      toast.success(res?.message || t("product_created"));
      //

      // Reset form fields
      resetFormFields();
      const productService = new ProductService();
      const nextId = await productService.getLatestProductId();
      setProductId(nextId);
      setReload(true);
      setShow("");
    } catch (err) {
      console.log(err);
      setError(t("something_went_wrong"));
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  };

  const resetFormFields = () => {
    setProductName("");
    setProductType("");
    setSn(false);
    setQrCode(false);
    setIsSaleAble(false);
    setAssetType("");
    setIsConsumable(false);
    setUsageType("");
    setBatchNo(false);
    setCompanyId("");
    setCategoryId("");
    setSubCategoryId("");
    setChildCategoryId("");
    setUnitId("");
    setImage("");
    setBasePrice("");
    setSizeOrWeight("");
    setShortName("");
    setOldProductId("");
    setOldProductName("");
    setDepreciationGrade("");
    setAddBrandName("");
    setProductForm("");
    setWarranty("");
    setMinStock("");
    setDescription("");
    setCrBy("");
    setAppBy("");
    setStatus("");
  };

  // Helper data
  async function getSupplements() {
    try {
      const comData = await new CompanyService().getAll();
      const cateData = await new CategoryService().getCateList();
      const subData = await new SubCategoryService().getAll();
      const chiData = await new ChildCategoryService().getAll();
      const uniData = await new UnitService().getAll();
      const bnData = await new BrandService().getAll();

      const coms = comData?.map((com) => ({
        label: com?.nameEn,
        value: com?.id,
      }));

      const cates = cateData?.map((cat) => ({
        label: `${cat?.name}-${cat?.cPrefix}`,
        value: cat?.id,
      }));

      const subs = subData?.map((sub) => ({
        label: `${sub?.subCategoryName}-${sub?.sPrefix}`,
        value: sub?.id,
        cateId: sub?.category?.id,
      }));

      const chils = chiData?.map((chi) => ({
        label: `${chi?.childCategoryName}-${chi?.chPrefix}`,
        value: chi?.id,
        subCateId: chi?.subCategory?.id,
      }));

      const units = uniData?.map((uni) => ({
        label: uni?.name,
        value: uni?.id,
      }));

      const bnds = bnData?.map((bnd) => ({
        label: bnd?.name,
        value: bnd?.id,
      }));

      setCompanies(coms);
      setCategories(cates);
      setSubCategories(subs);
      setChildCategories(chils);
      setUnits(units);
      setBrands(bnds);
      setCompanyId(3);
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(() => {
    getSupplements();
    dispatch(handleSidebarCollapsed(true));
    // Detect dark mode based on a CSS class or theme setting
    setIsDarkMode(
      window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches,
    );
    return () => {
      dispatch(handleSidebarCollapsed(false));
    };
  }, []);

  useEffect(() => {
    const selectedCategory = categories.find(
      (cat) => cat.value === parseInt(categoryId),
    );
    const selectedSubCategory = subcategories.find(
      (sub) => sub.value === parseInt(subCategoryId),
    );
    const selectedChildCategory = childcategories.find(
      (child) => child.value === parseInt(childCategoryId),
    );

    const categoryName = selectedCategory?.label || "";
    const subCategoryName = selectedSubCategory?.label || "";
    const childCategoryName = selectedChildCategory?.label || "";

    setProductName(
      `${categoryName} ${subCategoryName} ${childCategoryName}`.trim(),
    );
  }, [
    categoryId,
    subCategoryId,
    childCategoryId,
    categories,
    subcategories,
    childcategories,
  ]);

  return (
    <>
      {poweredBy !== "maintenance" && (
        <div className="my-2 flex justify-end gap-4">
          <Link to="/products-index">
            <Button
              // text="Back"
              icon="heroicons:arrow-left"
              className="btn-sm bg-primary-500"
            />
          </Link>
          <Renderer permissions={[permissions.feedReceive.create]}>
            <Link to="/transport-receive-create">
              <Button
                text={t("receive")}
                icon={"heroicons:plus"}
                className="btn-sm bg-success-500"
              />
            </Link>
          </Renderer>
        </div>
      )}

      {poweredBy !== "maintenance" && (
        <div className="mb-6">
          <ChildCategoryProducts childCategoryId={childCategoryId} />
        </div>
      )}

      <Card title={poweredBy !== "maintenance" && t("create_product")}>
        {/*<Card>*/}
        <div>
          <div className="content-box">
            <div className="mb-4 flex w-full items-center justify-between border-b border-gray-600 pb-2">
              <div className="rounded-md bg-primary-600 px-4 py-1 text-sm font-bold text-white shadow">
                {t("product_id")}: {productId || "----"}
              </div>
            </div>
            <form onSubmit={handleCreate}>
              <div className="flex flex-col">
                <div className="bg-white p-4 shadow dark:bg-[#0F172A]">
                  <div
                    className={`grid grid-cols-1 ${
                      poweredBy !== "maintenance"
                        ? "gap-4 lg:grid-cols-5"
                        : "space-y-4"
                    }`}
                  >
                    {/* LEFT COLUMN */}
                    <div className="flex flex-col gap-2 rounded border-[1px] border-primary-500 p-4 lg:col-span-2">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div className="w-full">
                          <label className="form-label mb-0">
                            {t("product_type")}
                          </label>
                          <Select
                            className="whitespace-nowrap text-xs"
                            classNamePrefix="select"
                            placeholder={t("product_type")}
                            options={[
                              {
                                label: t("product_from_purchase"),
                                value: "Product from Purchase",
                              },
                              {
                                label: t("product_from_production"),
                                value: "Product from Production",
                              },
                            ]}
                            value={productType}
                            onChange={(e) => setProductType(e.target.value)}
                            styles={{
                              container: (provided) => ({
                                ...provided,
                                width: "100%",
                              }),
                              singleValue: (provided) => ({
                                ...provided,
                                whiteSpace: "nowrap",
                              }),
                            }}
                          />
                        </div>

                        <div className="w-full">
                          <label className="form-label mb-0">
                            {t("company")}
                          </label>
                          <Select
                            className="whitespace-nowrap text-xs"
                            classNamePrefix="select"
                            placeholder={t("company")}
                            options={companies}
                            value={companyId}
                            onChange={(e) => setCompanyId(e.target.value)}
                            required
                            styles={{
                              container: (provided) => ({
                                ...provided,
                                width: "100%",
                              }),
                              singleValue: (provided) => ({
                                ...provided,
                                whiteSpace: "nowrap",
                              }),
                            }}
                          />
                        </div>

                        <div className="flex items-end gap-1">
                          <div className="w-full">
                            <label className="form-label mb-0">
                              {t("category")}
                            </label>
                            <Select2
                              className="react-select"
                              classNamePrefix="select"
                              placeholder={t("category")}
                              options={categories}
                              value={
                                categories.find(
                                  (cat) => cat.value === categoryId,
                                ) || null
                              }
                              onChange={(selectedOption) =>
                                setCategoryId(selectedOption?.value || "")
                              }
                              required
                              styles={{
                                container: (provided) => ({
                                  ...provided,
                                  width: "100%",
                                }),
                                singleValue: (provided) => ({
                                  ...provided,
                                  whiteSpace: "nowrap",
                                }),
                              }}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowModal("category")}
                            className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded bg-indigo-500 hover:bg-indigo-600"
                          >
                            <PlusIcon className="h-5 w-5 text-white" />
                          </button>
                        </div>

                        <div className="flex items-end gap-1">
                          <div className="w-full">
                            <label className="form-label mb-0">
                              {t("sub_category")}
                            </label>
                            <Select2
                              className="react-select"
                              classNamePrefix="select"
                              placeholder={t("sub_category")}
                              options={subcategories?.filter(
                                (sub) => sub?.cateId === parseInt(categoryId),
                              )}
                              value={
                                subcategories.find(
                                  (sub) => sub.value === subCategoryId,
                                ) || null
                              }
                              onChange={(selectedOption) =>
                                setSubCategoryId(selectedOption?.value || "")
                              }
                              required
                              styles={{
                                container: (provided) => ({
                                  ...provided,
                                  width: "100%",
                                }),
                                singleValue: (provided) => ({
                                  ...provided,
                                  whiteSpace: "nowrap",
                                }),
                              }}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowModal("subcategory")}
                            className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded bg-indigo-500 hover:bg-indigo-600"
                          >
                            <PlusIcon className="h-5 w-5 text-white" />
                          </button>
                        </div>

                        <div className="flex items-end gap-1">
                          <div className="w-full">
                            <label className="form-label mb-0">
                              {t("child_category")}
                            </label>
                            <Select2
                              className="react-select"
                              classNamePrefix="select"
                              placeholder={t("child_category")}
                              options={childcategories?.filter(
                                (chi) =>
                                  chi?.subCateId === parseInt(subCategoryId),
                              )}
                              value={
                                childcategories.find(
                                  (chi) => chi.value === childCategoryId,
                                ) || null
                              }
                              onChange={(selectedOption) =>
                                setChildCategoryId(selectedOption?.value || "")
                              }
                              required
                              styles={{
                                container: (provided) => ({
                                  ...provided,
                                  width: "100%",
                                }),
                                singleValue: (provided) => ({
                                  ...provided,
                                  whiteSpace: "nowrap",
                                }),
                              }}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowModal("childcategory")}
                            className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded bg-indigo-500 hover:bg-indigo-600"
                          >
                            <PlusIcon className="h-5 w-5 text-white" />
                          </button>
                        </div>

                        <div className="flex items-end gap-1">
                          <div className="w-full">
                            <label className="form-label mb-0">
                              {t("brand_name")}
                            </label>
                            <Select2
                              className="react-select"
                              classNamePrefix="select"
                              placeholder={t("brand")}
                              options={brands}
                              value={
                                brands.find(
                                  (bnd) => bnd.value === addBrandName,
                                ) || null
                              }
                              onChange={(selectedOption) =>
                                setAddBrandName(selectedOption?.value || "")
                              }
                              styles={{
                                container: (provided) => ({
                                  ...provided,
                                  width: "100%",
                                }),
                                singleValue: (provided) => ({
                                  ...provided,
                                  whiteSpace: "nowrap",
                                }),
                              }}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowModal("brand")}
                            className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded bg-indigo-500 hover:bg-indigo-600"
                          >
                            <PlusIcon className="h-5 w-5 text-white" />
                          </button>
                        </div>
                      </div>

                      <div className="w-full">
                        <label className="form-label mb-0">
                          {t("product_name")}
                        </label>
                        <Textinput
                          className="whitespace-nowrap text-xs"
                          placeholder={t("product_name")}
                          classLabel="mb-1 text-sm text-gray-600 font-medium"
                          value={productName}
                          onChange={(e) => setProductName(e.target.value)}
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div className="w-full">
                          <label className="form-label mb-0">
                            {t("product_short_name")}
                          </label>
                          <Textinput
                            className="whitespace-nowrap text-xs"
                            placeholder={t("product_short_name")}
                            classLabel="mb-1 text-sm text-gray-600 font-medium"
                            value={shortName}
                            onChange={(e) => setShortName(e.target.value)}
                          />
                        </div>
                        <div className="w-full">
                          <label className="form-label mb-0">
                            {t("old_product_name")}
                          </label>
                          <Textinput
                            className="whitespace-nowrap text-xs"
                            placeholder={t("old_product_name")}
                            classLabel="mb-1 text-sm text-gray-600 font-medium"
                            value={oldProductName}
                            onChange={(e) => setOldProductName(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>

                    {/* RIGHT COLUMN */}
                    <div className="flex flex-col gap-2 rounded border-[1px] border-primary-500 p-4 lg:col-span-3">
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        <div className="w-full">
                          <label className="form-label mb-0">
                            {t("old_product_id")}
                          </label>
                          <Textinput
                            className="whitespace-nowrap text-xs"
                            placeholder={t("old_product_id")}
                            classLabel="mb-1 text-sm text-gray-600 font-medium"
                            value={oldProductId}
                            onChange={(e) => setOldProductId(e.target.value)}
                          />
                        </div>
                        <div className="w-full">
                          <label className="form-label mb-0">{t("unit")}</label>
                          <Select
                            className="whitespace-nowrap text-xs"
                            classNamePrefix="select"
                            placeholder={t("unit")}
                            options={units}
                            value={unitId}
                            onChange={(e) => setUnitId(e.target.value)}
                            required
                            styles={{
                              container: (provided) => ({
                                ...provided,
                                width: "100%",
                              }),
                              singleValue: (provided) => ({
                                ...provided,
                                whiteSpace: "nowrap",
                              }),
                            }}
                          />
                        </div>
                        <div className="w-full">
                          <label className="form-label mb-0">
                            {t("size_or_weight")}
                          </label>
                          <Textinput
                            className="whitespace-nowrap text-xs"
                            placeholder={t("size_or_weight")}
                            classLabel="mb-1 text-sm text-gray-600 font-medium"
                            value={sizeOrWeight}
                            onChange={(e) => setSizeOrWeight(e.target.value)}
                          />
                        </div>
                        <div className="w-full">
                          <label className="form-label mb-0">
                            {t("base_price")}
                          </label>
                          <Textinput
                            className="whitespace-nowrap text-xs"
                            placeholder={t("base_price")}
                            classLabel="mb-1 text-sm text-gray-600 font-medium"
                            value={basePrice}
                            onChange={(e) => setBasePrice(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <div className="w-full">
                          <label className="form-label mb-0">
                            {t("warranty")}
                          </label>
                          <Textinput
                            className="whitespace-nowrap text-xs"
                            placeholder={t("warranty")}
                            classLabel="mb-1 text-sm text-gray-600 font-medium"
                            value={warranty}
                            onChange={(e) => setWarranty(e.target.value)}
                          />
                        </div>
                        <div className="w-full">
                          <label className="form-label mb-0">
                            {t("minimum_stock")}
                          </label>
                          <Textinput
                            className="whitespace-nowrap text-xs"
                            placeholder={t("minimum_stock")}
                            classLabel="mb-1 text-sm text-gray-600 font-medium"
                            value={minStock}
                            onChange={(e) => setMinStock(e.target.value)}
                          />
                        </div>
                        <div className="w-full">
                          <label className="form-label mb-0">
                            {t("product_form")}
                          </label>
                          <Textinput
                            className="whitespace-nowrap text-xs"
                            placeholder={t("product_form")}
                            classLabel="mb-1 text-sm text-gray-600 font-medium"
                            value={productForm}
                            onChange={(e) => setProductForm(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <div className="w-full">
                          <label className="form-label mb-0">
                            {t("depreciation_grade")}
                          </label>
                          <Textinput
                            type="text"
                            inputMode="decimal"
                            className="whitespace-nowrap text-xs"
                            placeholder={t("depreciation_grade")}
                            classLabel="mb-1 text-sm text-gray-600 font-medium"
                            value={depreciationGrade}
                            onChange={(e) => {
                              const value = e.target.value;
                              if (
                                value === "" ||
                                /^\d*\.?\d{0,2}$/.test(value)
                              ) {
                                setDepreciationGrade(value);
                              }
                            }}
                          />
                        </div>
                        <div className="w-full">
                          <label className="form-label mb-0">
                            {t("asset_type")}
                          </label>
                          <Select
                            className="whitespace-nowrap text-xs"
                            classNamePrefix="select"
                            placeholder={t("asset_type")}
                            options={[
                              {
                                label: t("current_assets"),
                                value: "Current Assets",
                              },
                              {
                                label: t("non_current_assets"),
                                value: "Non Current Assets",
                              },
                              {
                                label: t("fixed_assets"),
                                value: "Fixed Assets",
                              },
                            ]}
                            value={assetType}
                            onChange={(e) => setAssetType(e.target.value)}
                            styles={{
                              container: (provided) => ({
                                ...provided,
                                width: "100%",
                              }),
                              singleValue: (provided) => ({
                                ...provided,
                                whiteSpace: "nowrap",
                              }),
                            }}
                            required
                          />
                        </div>
                        <div className="w-full">
                          <label className="form-label mb-0">
                            {t("usage_type")}
                          </label>
                          <Select
                            className="whitespace-nowrap text-xs"
                            classNamePrefix="select"
                            placeholder={t("usage_type")}
                            options={[
                              { label: t("general"), value: "general" },
                              {
                                label: t("maintenance_part"),
                                value: "Maintenance Part",
                              },
                              {
                                label: t("vehicle_personal_item"),
                                value: "Vehicle Personal Item",
                              },
                              { label: t("both"), value: "Both" },
                            ]}
                            value={usage_type}
                            onChange={(e) => setUsageType(e.target.value)}
                            styles={{
                              container: (provided) => ({
                                ...provided,
                                width: "100%",
                              }),
                              singleValue: (provided) => ({
                                ...provided,
                                whiteSpace: "nowrap",
                              }),
                            }}
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                        <div className="flex items-center">
                          <Checkbox
                            label={t("batch")}
                            type="checkbox"
                            value={batchNo}
                            onChange={() => setBatchNo(!batchNo)}
                            activeClass="outline-1 outline-primary-500 bg-primary-500"
                          />
                        </div>
                        <div className="flex items-center">
                          <Checkbox
                            label={t("serial_number")}
                            type="checkbox"
                            value={sn}
                            onChange={() => setSn(!sn)}
                            activeClass="outline-1 outline-primary-500 bg-primary-500"
                          />
                        </div>
                        <div className="flex items-center">
                          <Checkbox
                            label={t("qr_code")}
                            type="checkbox"
                            value={qrCode}
                            onChange={() => setQrCode(!qrCode)}
                            activeClass="outline-1 outline-primary-500 bg-primary-500"
                          />
                        </div>
                        <div className="flex items-center">
                          <Checkbox
                            label={t("is_saleable")}
                            type="checkbox"
                            value={isSaleAble}
                            onChange={() => setIsSaleAble(!isSaleAble)}
                            activeClass="outline-1 outline-primary-500 bg-primary-500"
                            required
                          />
                        </div>
                        <div className="flex items-center">
                          <Checkbox
                            label={t("is_consumable")}
                            type="checkbox"
                            value={is_consumable}
                            onChange={() => setIsConsumable(!is_consumable)}
                            activeClass="outline-1 outline-primary-500 bg-primary-500"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="w-full">
                          <label className="form-label mb-0">
                            {t("image")}
                          </label>
                          <Fileinput
                            preview
                            selectedFile={image}
                            label={image?.name || t("image")}
                            className=""
                            onChange={(e) => setImage(e?.target?.files[0])}
                          />
                        </div>
                        <div className="w-full">
                          <label className="form-label mb-0">
                            {t("description")}
                          </label>
                          <Textarea
                            classLabel="mb-0.5 text-sm text-gray-600 font-medium"
                            placeholder={t("description_placeholder")}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="my-2 flex justify-end">
                  <Button
                    text={t("submit")}
                    isLoading={loading}
                    disabled={loading}
                    className="btn-dark"
                    type="submit"
                  />
                </div>
              </div>
            </form>
          </div>
        </div>
      </Card>

      <CategoryModal
        activeModal={showModal === "category"}
        onClose={() => setShowModal(null)}
        newName={newName}
        newPrefix={newPrefix}
        description={description}
        companyId={companyId}
        companies={companies}
        setNewName={setNewName}
        setNewPrefix={setNewPrefix}
        setDescription={setDescription}
        setCompanyId={setCompanyId}
        getSupplements={getSupplements}
        setShowModal={setShowModal}
      />

      <SubCategoryModal
        activeModal={showModal === "subcategory"}
        onClose={() => setShowModal(null)}
        newName={newName}
        newPrefix={newPrefix}
        description={description}
        categoryId={categoryId}
        categories={categories}
        setNewName={setNewName}
        setNewPrefix={setNewPrefix}
        setDescription={setDescription}
        setCategoryId={setCategoryId}
        getSupplements={getSupplements}
        setShowModal={setShowModal}
      />

      <ChildCategoryModal
        activeModal={showModal === "childcategory"}
        onClose={() => setShowModal(null)}
        newName={newName}
        newPrefix={newPrefix}
        description={description}
        subCategoryId={subCategoryId}
        subcategories={subcategories}
        setNewName={setNewName}
        setNewPrefix={setNewPrefix}
        setDescription={setDescription}
        setSubCategoryId={setSubCategoryId}
        getSupplements={getSupplements}
        setShowModal={setShowModal}
      />

      <BrandModal
        activeModal={showModal === "brand"}
        onClose={() => setShowModal(null)}
        newName={newName}
        contactNumber={contactNumber}
        description={description}
        setNewName={setNewName}
        setContactNumber={setContactNumber}
        setDescription={setDescription}
        getSupplements={getSupplements}
        setShowModal={setShowModal}
      />
    </>
  );
};

export default ProductForm;
