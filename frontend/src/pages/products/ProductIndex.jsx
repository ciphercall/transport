// General imports
import React, {
  memo,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import Tooltip from "@/components/ui/Tooltip";
import Select from "@/components/ui/Select";
import Textinput from "@/components/ui/Textinput";
import Loading from "@/components/Loading";
import Button from "@/components/ui/Button";
import ReactSelect from "react-select";
import { Link } from "react-router-dom";
// New data table
import DataTable from "react-data-table-component";
import { useSelector } from "react-redux";
// For custom dark theme
import initTheme from "@/components/ui/data-table-component/CustomTheme";
//  for CSV
import ExportCSV from "@/components/ui/data-table-component/ExportCSV";
// for custom styles
import customStyles from "@/components/ui/data-table-component/CustomStyles";

// Services
import ProductService from "@/services/ProductService";

// specific components
import DeleteProductDialog from "@/components/encaps/products/DeleteProductDialog";
import UpdateProductStatus from "@/components/encaps/products/UpdateProductStatus";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import QSURL from "@/services/QSURL";
import defaultVector from "../../assets/images/avatar/no-image.svg";
import CategoryService from "@/services/CategoryService";
import SubCategoryService from "@/services/SubCategoryService";
import ChildCategoryService from "@/services/ChildCategoryService";
// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import { FiRotateCw } from "react-icons/fi";

import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import { useTranslation } from "react-i18next";

initTheme();

const productService = new ProductService();
const categoryService = new CategoryService();
const subCategoryService = new SubCategoryService();
const childCategoryService = new ChildCategoryService();

const ProductImage = memo(({ imageUrl, alt }) => {
  const handleImageError = (e) => {
    // Set the src to the default vector image URL
    e.target.src = defaultVector;
  };

  return (
    <div className="inline-flex items-center">
      <img
        src={imageUrl}
        loading="lazy"
        decoding="async"
        width="32"
        height="32"
        className="h-8 w-8 flex-none rounded bg-slate-600 ltr:mr-3 rtl:ml-3"
        alt={alt}
        onError={handleImageError}
      />
    </div>
  );
});

ProductImage.displayName = "ProductImage";

const ProductIndex = () => {
  const { t } = useTranslation("translation", { keyPrefix: "productPage" });
  // Columns for showing data
  const COLUMNS = [
    {
      name: t("id"),
      selector: (row) => row?.id,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("company"),
      selector: (row) => row?.company,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("product_type"),
      selector: (row) => row?.productType,
      sortable: true,
      wrap: true,
      width: "10.5rem",
    },
    {
      name: t("product_id_and_name"),
      cell: (row) => (
        <div>
          <span className="">
            {t("product_id_short")}: {row?.productId}
          </span>
          <br />
          <span className="text-purple-700 dark:text-purple-400">
            {t("product_name_short")}: {row?.productName || t("not_available")}
          </span>
          <br />
          <span className="text-green-700 dark:text-green-400">
            {t("short_name_short")}: {row?.shortName || t("not_available")}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "12rem",
    },
    // {
    //   name: "Product Name",
    //   selector: (row) => row?.productName,
    //   sortable: true,
    //   wrap: true,
    //   width: "10.5rem",
    // },
    {
      name: t("image"),
      cell: (row) => (
        <ProductImage imageUrl={row?.product?.image} alt={t("product_image")} />
      ),
    },
    {
      name: t("brand_name"),
      selector: (row) => row?.brand,
      sortable: true,
      wrap: true,
      width: "10.5rem",
    },
    {
      name: t("price"),
      selector: (row) => row?.basePrice,
      sortable: true,
      wrap: true,
    },

    {
      name: t("minimum_stock"),
      selector: (row) => row?.minStock,
      sortable: true,
      wrap: true,
      width: "7rem",
    },
    // {
    //   name: "Asset Type",
    //   selector: (row) => row?.assetType,
    //   sortable: true,
    //   wrap: true,
    //   width: "8rem",
    // },
    {
      name: t("type"),
      cell: (row) => (
        <div>
          <span className="">
            {t("asset_short")}: {row?.assetType || "-"}
          </span>
          <br />
          <span className="">
            {t("usage_short")}: {row?.usage_type || "-"}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("measurement"),
      cell: (row) => (
        <div>
          <span className="">
            {t("unit_short")}: {row?.unit || "-"}
          </span>
          <br />
          <span className="text-green-700 dark:text-green-400">
            {t("size_weight_short")}: {row?.sizeOrWeight || "-"}
          </span>
          <br />
          <span className="text-purple-700 dark:text-purple-400">
            {t("depreciation_grade_short")}: {row?.depreciationGrade || "-"}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "7rem",
    },
    // {
    //   name: "Old P Id",
    //   selector: (row) => row?.oldProductId,
    //   sortable: true,
    //   wrap: true,
    //   width: "8rem",
    // },
    {
      name: t("old_product"),
      cell: (row) => (
        <div>
          <span className="">
            {t("old_id_short")}: {row?.oldProductId || "-"}
          </span>
          <br />
          <span className="">
            {t("old_name_short")}: {row?.oldProductName || "-"}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "8rem",
    },
    {
      name: t("all_categories"),
      cell: (row) => (
        <div>
          <span className="">
            {t("category_short")}: {row?.category || "-"}
          </span>
          <br />
          <span className="text-green-700 dark:text-green-400">
            {t("sub_category_short")}: {row?.subCategory || "-"}
          </span>
          <br />
          <span className="text-indigo-700 dark:text-indigo-400">
            {t("child_category_short")}: {row?.childCategory || "-"}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "12rem",
    },
    // {
    //   name: "SN",
    //   selector: (row) => row?.sn,
    //   sortable: true,
    //   wrap: true,
    //   width: "7rem",
    //   cell: (row) => <span>{row?.sn ? "Yes" : "No"}</span>,
    // },
    // {
    //   name: "QR Code",
    //   selector: (row) => row?.qrCode,
    //   sortable: true,
    //   wrap: true,
    //   width: "7rem",
    //   cell: (row) => <span>{row?.qrCode ? "Yes" : "No"}</span>,
    // },
    {
      name: t("serial_and_qr_code"),
      cell: (row) => (
        <div>
          <span className="">
            {t("serial_short")}: {row?.sn ? t("yes") : t("no")}
          </span>
          <br />
          <span className="">
            {t("qr_short")}: {row?.qrCode ? t("yes") : t("no")}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "8rem",
    },
    {
      name: t("batch_and_warranty"),
      cell: (row) => (
        <div>
          <span className="">
            {t("batch_short")}: {row?.batchNo || "-"}
          </span>
          <br />
          <span className="">
            {t("warranty_short")}: {row?.warranty || "-"}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "8rem",
    },
    // {
    //   name: "P Form",
    //   selector: (row) => row?.productForm,
    //   sortable: true,
    //   wrap: true,
    //   width: "8rem",
    // },
    // {
    //   name: "Is SaleAble",
    //   selector: (row) => row?.isSaleAble,
    //   sortable: true,
    //   wrap: true,
    //   width: "7rem",
    //   cell: (row) => <span>{row?.isSaleAble ? "Yes" : "No"}</span>,
    // },

    {
      name: t("saleable_and_consumable"),
      cell: (row) => (
        <div>
          <span className="">
            {t("saleable_short")}: {row?.isSaleAble ? t("yes") : t("no")}
          </span>
          <br />
          <span className="">
            {t("consumable_short")}: {row?.is_consumable ? t("yes") : t("no")}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "8rem",
    },
    {
      name: t("description"),
      selector: (row) => row?.description,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("authorization_by"),
      cell: (row) => (
        <div>
          <span className="text-purple-700 dark:text-purple-400">
            {t("created_by_short")}: {row?.crBy}
          </span>
          <br />
          <span className="text-green-700 dark:text-green-400">
            {t("approved_by_short")}: {row?.appBy}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("status"),
      selector: (row) => row?.status,
      cell: (row) => {
        //  Product details
        const [details, setDetails] = useState(null);

        // Get details
        async function getOne(id) {
          try {
            const data = await productService.getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }
        return (
          <Renderer
            permissions={[permissions.product.approved]}
            status={row?.status?.status}
          >
            <UpdateProductStatus
              onOpen={() => getOne(row?.status?.id)}
              label={row?.status?.status}
              displayLabel={t(row?.status?.status, {
                defaultValue: row?.status?.status,
              })}
              details={details}
              onSuccess={getAll}
            />
          </Renderer>
        );
      },
    },
    {
      name: t("action"),
      selector: (row) => row?.action, // Action is id
      cell: (row) => {
        const [details, setDetails] = useState(null);

        const { id } = row;

        async function getOne(id) {
          try {
            const data = await productService.getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }
        return (
          <div className="flex space-x-3 rtl:space-x-reverse">
            <Renderer permissions={[permissions.product.read]}>
              <Link to={`/product-details/${row?.action}`}>
                <Tooltip
                  content={t("view")}
                  placement="top"
                  arrow
                  animation="shift-away"
                  theme="success"
                >
                  <button type="button" className={`action-btn bg-success-600`}>
                    <Icon icon="heroicons:eye" />
                  </button>
                </Tooltip>
              </Link>
            </Renderer>
            <Renderer permissions={[permissions.product.update]}>
              <Link to={`/update-product/${row?.action}`}>
                <Tooltip
                  content={t("update")}
                  placement="top"
                  arrow
                  animation="shift-away"
                  theme="warning"
                >
                  <button type="button" className={`action-btn bg-warning-600`}>
                    <Icon icon="heroicons:pencil-square" />
                  </button>
                </Tooltip>
              </Link>
            </Renderer>
            <Renderer permissions={[permissions.product.delete]}>
              <DeleteProductDialog
                id={row?.action}
                onSuccess={getAll}
                name={""}
              />
            </Renderer>
          </div>
        );
      },
    },
  ]?.map((item) => ({ ...item, center: true }));

  const columns = COLUMNS;

  // Product list
  const [products, setProducts] = useState([]);

  const [getLoading, setGetLoading] = useState(false);
  const [reloading, setReloading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);

  // Auto Sidebar Collapsed
  const dispatch = useDispatch();

  // Supplementary form states
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubCategories] = useState([]);
  const [childcategories, setChildCategories] = useState([]);

  async function getAll(
    filterProductId,
    filterProductName,
    filterCategory,
    filterSubCategory,
    filterChildCategory,
    filterStatus,
  ) {
    setGetLoading(true);
    setReloading(true);
    try {
      const data = await productService.getAll(
        filterProductId,
        filterProductName,
        filterCategory,
        filterSubCategory,
        filterChildCategory,
        filterStatus,
      );
      setProducts(data);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
    setReloading(false);
  }

  // Helper data
  async function getSupplements() {
    try {
      const [cateData, subData, chiData] = await Promise.all([
        categoryService.getCateList(),
        subCategoryService.getSubActiveList(),
        childCategoryService.getChildActiveList(),
      ]);

      const cates = cateData?.map((cat) => ({
        label: cat?.name,
        value: cat?.id,
      }));

      const subs = subData?.map((sub) => ({
        label: sub?.subCategoryName,
        value: sub?.id,
      }));

      const chils = chiData?.map((chi) => ({
        label: chi?.childCategoryName,
        value: chi?.id,
      }));

      setCategories(cates);
      setSubCategories(subs);
      setChildCategories(chils);
    } catch (err) {
      console.log(err);
    }
  }

  // Runs once, to get data
  useEffect(() => {
    getAll();
    getSupplements();
  }, []);

  const deferredProducts = useDeferredValue(products);
  const data = useMemo(
    () =>
      deferredProducts?.map((pro) => ({
        ...pro,
        company: pro?.company?.nameEn,
        category: pro?.category?.name,
        subCategory: pro?.subCategory?.subCategoryName,
        childCategory: pro?.childCategory?.childCategoryName,
        brand: pro?.brand?.name,
        unit: pro?.unit?.name,
        product: {
          image: pro?.image,
        },
        action: pro?.id,
        status: {
          id: pro?.id,
          status: pro?.status,
        },
      })),
    [deferredProducts],
  );

  // Filtering state
  const [filterProductId, setFilterProductId] = useState("");
  const [filterProductName, setFilterProductName] = useState("");
  const [filterCategory, setFilterCategoryId] = useState(null);
  const [filterSubCategory, setFilterSubCategoryId] = useState(null);
  const [filterChildCategory, setFilterChildCategoryId] = useState(null);
  const [filterStatus, setFilterStatus] = useState("");

  // --------------------------------------Auto Sidebar Collapsed--------------------------------------------
  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    return () => {
      dispatch(handleSidebarCollapsed(false));
    };
  }, [dispatch]);

  const handleResetFilters = () => {
    // Clear all filter states
    setFilterProductId("");
    setFilterProductName("");
    setFilterCategoryId(null);
    setFilterSubCategoryId(null);
    setFilterChildCategoryId(null);
    setFilterStatus("");
  };

  const handleReload = async () => {
    await getAll(
      filterProductId,
      filterProductName,
      filterCategory?.value,
      filterSubCategory?.value,
      filterChildCategory?.value,
      filterStatus,
    );
  };

  return (
    <div>
      <h4>{t("search_product")}</h4>
      <div className="my-4 grid grid-cols-1 gap-2 rounded-xl border-[1px] border-primary-500 p-4 shadow-neutral-400 md:grid-cols-6">
        <Textinput
          label={t("product_id")}
          type="text"
          placeholder={t("product_id")}
          value={filterProductId}
          onChange={(e) => setFilterProductId(e.target.value)}
        />
        <Textinput
          label={t("product_name")}
          type="text"
          placeholder={t("product_name")}
          value={filterProductName}
          onChange={(e) => setFilterProductName(e.target.value)}
        />
        <div className="z-10">
          <label className="form-label">{t("category")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={categories}
            value={filterCategory}
            onChange={setFilterCategoryId}
            placeholder={t("select_category")}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("sub_category")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={subcategories}
            value={filterSubCategory}
            onChange={setFilterSubCategoryId}
            placeholder={t("select_sub_category")}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("child_category")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={childcategories}
            value={filterChildCategory}
            onChange={setFilterChildCategoryId}
            placeholder={t("select_child_category")}
          />
        </div>
        <Select
          label={t("status")}
          placeholder={t("select_status")}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          options={[
            { label: t("approved"), value: "approved" },
            { label: t("declined"), value: "declined" },
            { label: t("pending"), value: "pending" },
          ]}
          className="my-2"
        />
        <div className="mt-2 flex flex-wrap items-end gap-2">
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-bl focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
            isLoading={getLoading}
            disabled={getLoading}
            onClick={() =>
              getAll(
                filterProductId,
                filterProductName,
                filterCategory?.value,
                filterSubCategory?.value,
                filterChildCategory?.value,
                filterStatus,
              )
            }
          >
            {t("search")}
          </Button>
          {/* Reset Button */}
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 via-purple-600 to-purple-700 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-br focus:outline-none focus:ring-4 focus:ring-purple-300 dark:focus:ring-purple-800"
            onClick={handleResetFilters}
          >
            <FiRotateCw className="text-base" />
            {t("reset")}
          </Button>
        </div>
      </div>

      <div className="my-2 flex justify-end gap-4">
        <Renderer permissions={[permissions.product.print]}>
          <Link
            to={new QSURL("/_print/products-print")
              .append("filterProductId", filterProductId)
              .append("filterProductName", filterProductName)
              .append("filterCategory", filterCategory?.value)
              .append("filterSubCategory", filterSubCategory?.value)
              .append("filterChildCategory", filterChildCategory?.value)
              .append("filterStatus", filterStatus)
              .get()}
          >
            <Button
              text={t("print")}
              icon={"heroicons:printer"}
              className="btn-sm bg-success-600"
              textColor="text-black"
            />
          </Link>
        </Renderer>
        <Renderer permissions={[permissions.product.create]}>
          <Link to="/product-create-form">
            <Button
              text={t("add_product")}
              icon={"heroicons:plus"}
              className="btn-sm bg-primary-500"
            />
          </Link>
        </Renderer>
      </div>
      {/* {getLoading ? (
        <Loading />
      ) : ( */}
      <div className="flex justify-between">
        {/* <h5 className="mb-4 text-2xl font-semibold">Product Info</h5> */}
        <h5 className="mb-4 text-2xl font-semibold"></h5>
        {reloading && <SpinnerSquare />}
        <ReloadButton reloading={reloading} onClick={handleReload} />
      </div>
      <Card>
        <ExportCSV data={products} label={t("export")} />

        <DataTable
          // Must use the name solarzied
          theme={darkMode ? "solarized" : "default"}
          title={t("manage_product")}
          columns={columns}
          // These two lines for fixed header and scroll size

          fixedHeader
          fixedHeaderScrollHeight="800px"
          data={data}
          // custom styles, imported above
          customStyles={customStyles}
          pagination
          progressPending={getLoading || deferredProducts !== products}
          progressComponent={<Loading />}
          paginationRowsPerPageOptions={[25, 50, 75, 100]}
          paginationPerPage={25}
          noDataComponent={t("no_products")}
          paginationComponentOptions={{
            rowsPerPageText: t("rows_per_page"),
            rangeSeparatorText: t("of"),
          }}
        />
      </Card>
      {/* )} */}
    </div>
  );
};
export default ProductIndex;
