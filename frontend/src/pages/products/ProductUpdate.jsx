import { useEffect, useState } from "react";
import Select from "../../components/ui/Select";
import Select2 from "react-select";
import Textinput from "../../components/ui/Textinput";
import Fileinput from "@/components/ui/Fileinput";
import Textarea from "../../components/ui/Textarea";
import Button from "../../components/ui/Button";
import Loading from "@/components/Loading";
import Alert from "@/components/ui/Alert";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Icon from "@/components/ui/Icon";
import Card from "@/components/ui/Card";
import Checkbox from "@/components/ui/Checkbox";
import ProductService from "@/services/ProductService";
import CategoryService from "@/services/CategoryService";
import SubCategoryService from "@/services/SubCategoryService";
import ChildCategoryService from "@/services/ChildCategoryService";
import UnitService from "@/services/UnitService";
import CompanyService from "@/services/CompanyService";
import BrandService from "@/services/BrandService";

// Redux
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import { getErrorMessage } from "@/lib/errorEnvelope";

const ProductUpdate = () => {
  const navigate = useNavigate();
  const params = useParams();
  const { id } = params;

  const [details, setDetails] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  // Supplementary form states
  const [companies, setCompanies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubCategories] = useState([]);
  const [childcategories, setChildCategories] = useState([]);
  const [units, setUnits] = useState([]);
  const [brands, setBrands] = useState([]);

  // Form state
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

  useEffect(() => {
    if (details) {
      setProductName(details.productName || "");
      setProductType(details.productType || "");
      setSn(details.sn || "");
      setQrCode(details.qrCode || "");
      setIsSaleAble(details.isSaleAble || "");
      setAssetType(details.assetType || "");
      setIsConsumable(details.is_consumable || "");
      setUsageType(details.usage_type || "");
      setBatchNo(details.batchNo || "");
      setCompanyId(details.company?.id || "");
      setCategoryId(details.category?.id || "");
      setSubCategoryId(details.subCategory?.id || "");
      setChildCategoryId(details.childCategory?.id || "");
      setAddBrandName(details.brand?.id || "");
      setUnitId(details.unit?.id || "");
      setBasePrice(details.basePrice || "");
      setSizeOrWeight(details.sizeOrWeight || "");
      setShortName(details.shortName || "");
      setOldProductId(details.oldProductId || "");
      setOldProductName(details.oldProductName || "");
      setDepreciationGrade(details.depreciationGrade || "");
      setProductForm(details.productForm || "");
      setWarranty(details.warranty || "");
      setMinStock(details.minStock || "");
      setDescription(details.description || "");
      setCrBy(details.crBy || "");
      setAppBy(details.appBy || "");
      setStatus(details.status || "");
    }
  }, [details]);

  // UX state
  const [success, setSuccess] = useState("");
  const [readLoading, setReadLoading] = useState(false);
  const [uLoading, setULoading] = useState(false);
  const [error, setError] = useState("");
  const [valMsgs, setValMsgs] = useState({});
  const [loading, setLoading] = useState(false);

  async function handleUpdate(e) {
    e.preventDefault();

    setULoading(true);
    try {
      setSuccess("");
      setError("");

      const payload = new FormData();
      payload.append("_method", "PATCH");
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
      payload.append("depreciationGrade", depreciationGrade);
      payload.append("addBrandName", addBrandName);
      payload.append("productForm", productForm);
      payload.append("warranty", warranty);
      payload.append("minStock", minStock);
      payload.append("description", description);
      payload.append("crBy", crBy);
      payload.append("appBy", appBy);
      payload.append("status", status);

      const svc = new ProductService();
      const data = await svc.update(details?.id, payload);
      const msg = "Product updated successfully";
      setSuccess(msg);
      toast.success(msg);
      navigate("/products-index");
    } catch (err) {
      setError(getErrorMessage(err, "Could not save your changes. Check the highlighted fields and try again."));
      console.log(err);
      setValMsgs(err?.response?.data?.errors);
    }
    setULoading(false);
  }

  async function getOne(id) {
    setReadLoading(true);
    try {
      const data = await new ProductService().getOne(id);
      setDetails(data);
    } catch (err) {
      console.log(err);
    }
    setReadLoading(false);
  }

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
        // label: cat?.name,
        label: `${cat?.name}-${cat?.cPrefix}`,
        value: cat?.id,
      }));

      const subs = subData?.map((sub) => ({
        // label: `${sub?.subCategoryName}-${sub?.category?.name}`,
        label: `${sub?.subCategoryName}-${sub?.sPrefix}`,
        value: sub?.id,
        cateId: sub?.category?.id,
      }));

      const chils = chiData?.map((chi) => ({
        // label: `${chi?.childCategoryName}-${chi?.subCategory?.subCategoryName}`,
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
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(() => {
    getOne(id);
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

  if (readLoading) return <Loading />;

  return (
    <>
      <div className="my-2 flex justify-end gap-4">
        <Link to="/products-index">
          <Button
            text="Back"
            icon="heroicons:arrow-left"
            className="btn-sm bg-primary-500"
          />
        </Link>
      </div>
      <div>
        <Card title="Update Product">
          <div>
            <div className="conten-box">
              <form onSubmit={handleUpdate}>
                <div className="flex min-h-screen flex-col">
                  <div className="flex items-center justify-between bg-white p-4 shadow dark:bg-[#0F172A]">
                    <div className="flex w-full flex-col gap-x-6 gap-y-4 md:flex-row">
                      <div className="flex flex-col gap-2 rounded border-[1px] border-primary-500 p-4 md:w-[45%]">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="w-full">
                            <label className="form-label mb-0">
                              Product Type
                            </label>
                            <Select
                              className="whitespace-nowrap text-xs"
                              classNamePrefix="select"
                              placeholder="Sale Type"
                              options={[
                                {
                                  label: "Product from Purchase",
                                  value: "Product from Purchase",
                                },
                                {
                                  label: "Product from Production",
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
                            <label className="form-label mb-0">Company</label>
                            <Select
                              className="whitespace-nowrap text-xs"
                              classNamePrefix="select"
                              placeholder="Company"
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
                              disabled
                            />
                          </div>
                          <div className="w-full">
                            <label className="form-label mb-0">Category</label>
                            <Select2
                              className="react-select"
                              classNamePrefix="select"
                              placeholder="Category"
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
                              isDisabled={true}
                            />
                          </div>
                          <div className="w-full">
                            <label className="form-label mb-0">
                              SubCategory
                            </label>
                            <Select2
                              className="react-select"
                              classNamePrefix="select"
                              placeholder="SubCategory"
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
                              isDisabled={true}
                            />
                          </div>
                          <div className="w-full">
                            <label className="form-label mb-0">
                              ChildCategory
                            </label>
                            <Select2
                              className="react-select"
                              classNamePrefix="select"
                              placeholder="ChildCategory"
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
                              isDisabled={true}
                            />
                          </div>
                          <div className="w-full">
                            <label className="form-label mb-0">
                              Brand Name
                            </label>
                            <Select2
                              className="react-select"
                              classNamePrefix="select"
                              placeholder="Brand"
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
                        </div>
                        <div className="grid grid-cols-1">
                          <div className="w-full">
                            <label className="form-label mb-0">
                              Product Name
                            </label>
                            <Textinput
                              className="whitespace-nowrap text-xs"
                              placeholder="Product Name"
                              classLabel="mb-1 text-sm text-gray-600 font-medium"
                              value={productName}
                              onChange={(e) => setProductName(e.target.value)}
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="w-full">
                            <label className="form-label mb-0">
                              Product Short Name
                            </label>
                            <Textinput
                              className="whitespace-nowrap text-xs"
                              placeholder="Product Short Name"
                              classLabel="mb-1 text-sm text-gray-600 font-medium"
                              value={shortName}
                              onChange={(e) => setShortName(e.target.value)}
                            />
                          </div>
                          <div className="w-full">
                            <label className="form-label mb-0">
                              Old Product Name
                            </label>
                            <Textinput
                              className="whitespace-nowrap text-xs"
                              placeholder="Old Product Name"
                              classLabel="mb-1 text-sm text-gray-600 font-medium"
                              value={oldProductName}
                              onChange={(e) =>
                                setOldProductName(e.target.value)
                              }
                            />
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 rounded border-[1px] border-primary-500 p-4 md:w-[55%]">
                        <div className="grid grid-cols-4 gap-2">
                          <div className="w-full">
                            <label className="form-label mb-0">
                              Old Product ID
                            </label>
                            <Textinput
                              className="whitespace-nowrap text-xs"
                              placeholder="Old Product ID"
                              classLabel="mb-1 text-sm text-gray-600 font-medium"
                              value={oldProductId}
                              onChange={(e) => setOldProductId(e.target.value)}
                            />
                          </div>
                          <div className="w-full">
                            <label className="form-label mb-0">Unit</label>
                            <Select
                              className="whitespace-nowrap text-xs"
                              classNamePrefix="select"
                              placeholder="Unit"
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
                              Size Or Weight
                            </label>
                            <Textinput
                              className="whitespace-nowrap text-xs"
                              placeholder="SizeOrWeight"
                              classLabel="mb-1 text-sm text-gray-600 font-medium"
                              value={sizeOrWeight}
                              onChange={(e) => setSizeOrWeight(e.target.value)}
                            />
                          </div>
                          <div className="w-full">
                            <label className="form-label mb-0">
                              Base Price
                            </label>
                            <Textinput
                              className="whitespace-nowrap text-xs"
                              placeholder="Base Price"
                              classLabel="mb-1 text-sm text-gray-600 font-medium"
                              value={basePrice}
                              onChange={(e) => setBasePrice(e.target.value)}
                              required
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div className="w-full">
                            <label className="form-label mb-0">Warranty</label>
                            <Textinput
                              className="whitespace-nowrap text-xs"
                              placeholder="Warranty"
                              classLabel="mb-1 text-sm text-gray-600 font-medium"
                              value={warranty}
                              onChange={(e) => setWarranty(e.target.value)}
                            />
                          </div>
                          <div className="w-full">
                            <label className="form-label mb-0">Min Stock</label>
                            <Textinput
                              className="whitespace-nowrap text-xs"
                              placeholder="Min Stock"
                              classLabel="mb-1 text-sm text-gray-600 font-medium"
                              value={minStock}
                              onChange={(e) => setMinStock(e.target.value)}
                            />
                          </div>
                          <div className="w-full">
                            <label className="form-label mb-0">
                              Product Form
                            </label>
                            <Textinput
                              className="whitespace-nowrap text-xs"
                              placeholder="Product Form"
                              classLabel="mb-1 text-sm text-gray-600 font-medium"
                              value={productForm}
                              onChange={(e) => setProductForm(e.target.value)}
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div className="w-full">
                            <label className="form-label mb-0">
                              Depreciation Grade
                            </label>
                            {/* <Textinput
                              className="whitespace-nowrap text-xs"
                              placeholder="Depreciation Grade"
                              classLabel="mb-1 text-sm text-gray-600 font-medium"
                              value={depreciationGrade}
                              onChange={(e) =>
                                setDepreciationGrade(e.target.value)
                              }
                            /> */}
                            <Textinput
                              type="text"
                              inputMode="decimal"
                              className="whitespace-nowrap text-xs"
                              placeholder="Depreciation Grade"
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
                              Asset Type
                            </label>
                            <Select
                              className="whitespace-nowrap text-xs"
                              classNamePrefix="select"
                              placeholder="Asset Type"
                              options={[
                                {
                                  label: "Current Assets",
                                  value: "Current Assets",
                                },
                                {
                                  label: "Non Current Assets",
                                  value: "Non Current Assets",
                                },
                                {
                                  label: "Fixed Assets",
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
                              Usage Type
                            </label>
                            <Select
                              className="whitespace-nowrap text-xs"
                              classNamePrefix="select"
                              placeholder="Usage Type"
                              options={[
                                {
                                  label: "General",
                                  value: "general",
                                },
                                {
                                  label: "Maintenance Part",
                                  value: "Maintenance Part",
                                },
                                {
                                  label: "Vehicle Personal Item",
                                  value: "Vehicle Personal Item",
                                },
                                {
                                  label: "Both",
                                  value: "Both",
                                },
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
                        <div className="grid grid-cols-5 gap-2">
                          <div className="flex w-full items-center">
                            <Checkbox
                              label="Batch"
                              type="checkbox"
                              value={batchNo}
                              onChange={() => setBatchNo(!batchNo)}
                              activeClass="outline-1 outline-primary-500 bg-primary-500"
                            />
                          </div>
                          <div className="flex w-full items-center">
                            <Checkbox
                              label="SN"
                              type="checkbox"
                              value={sn}
                              onChange={() => setSn(!sn)}
                              activeClass="outline-1 outline-primary-500 bg-primary-500"
                            />
                          </div>
                          <div className="flex w-full items-center">
                            <Checkbox
                              label="Qr Code"
                              type="checkbox"
                              value={qrCode}
                              onChange={() => setQrCode(!qrCode)}
                              activeClass="outline-1 outline-primary-500 bg-primary-500"
                            />
                          </div>
                          <div className="flex w-full items-center">
                            <Checkbox
                              label="Is SaleAble"
                              type="checkbox"
                              value={isSaleAble}
                              onChange={() => setIsSaleAble(!isSaleAble)}
                              activeClass="outline-1 outline-primary-500 bg-primary-500"
                              required
                            />
                          </div>
                          <div className="flex w-full items-center">
                            <Checkbox
                              label="Is ConsumeAble"
                              type="checkbox"
                              value={is_consumable}
                              onChange={() => setIsConsumable(!is_consumable)}
                              activeClass="outline-1 outline-primary-500 bg-primary-500"
                              required
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2"></div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="w-full">
                            <label className="form-label mb-0">Image</label>
                            <Fileinput
                              label={image?.name || "Image"}
                              selectedFile={image}
                              preview
                              className="my-4"
                              onChange={(e) => setImage(e?.target?.files[0])}
                            />
                            {!image ? (
                              <div className="flex justify-center">
                                <img
                                  className="mx-4 mb-4 h-[150px] w-[150px] object-cover"
                                  src={details?.image}
                                />
                              </div>
                            ) : null}
                          </div>
                          <div className="w-full">
                            <label className="form-label mb-0">
                              Description
                            </label>
                            <Textarea
                              classLabel="mb-0.5 text-sm text-gray-600 font-medium"
                              placeholder="Add any extra details here..."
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
                      text={"update"}
                      isLoading={uLoading}
                      disabled={uLoading}
                      className="btn-dark"
                      type="submit"
                    />
                  </div>
                </div>
              </form>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
};

export default ProductUpdate;
