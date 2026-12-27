// General imports
import React, { useState, useMemo, useEffect, useCallback } from "react";
import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import Tooltip from "@/components/ui/Tooltip";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import Textinput from "@/components/ui/Textinput";
import Fileinput from "@/components/ui/Fileinput";
import Checkbox from "@/components/ui/Checkbox";
import Loading from "@/components/Loading";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import ReactSelect from "react-select";
import Flatpickr from "react-flatpickr";
import { toast } from "react-toastify";
import Select2 from "react-select";
import EffectModal from "@/components/ui/EffectModal";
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
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import dayjs from "dayjs";
import QSURL from "@/services/QSURL";
import SectorService, { sectorLabel } from "@/services/SectorService";
import { FiRotateCw } from "react-icons/fi";

// Redux
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import FpLedgerService from "@/services/FpLedgerService";
import ChildCategoryService from "@/services/ChildCategoryService";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import { useTranslation } from "react-i18next";

const FpLedgerIndex = () => {
  const { t } = useTranslation("translation", { keyPrefix: "fpLedgerPage" });
  // Columns for showing data
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(50);
  const [totalRows, setTotalRows] = useState(0);

  const COLUMNS = [
    {
      name: t("id"),
      selector: (row) => row?.id,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("sector"),
      selector: (row) => row?.sector,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("product"),
      selector: (row) => row?.product,
      sortable: true,
      width: "9rem",
      wrap: true,
    },
    {
      name: t("transaction_id"),
      selector: (row) => row?.transactionId,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("transaction_type_short"),
      selector: (row) => row?.trType,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("date"),
      selector: (row) => row?.date,
      sortable: true,
      format: (row) => dayjs(row?.date)?.format("MMMM D, YYYY"),
      wrap: true,
    },

    {
      name: t("quantity"),
      selector: (row) => row?.qty,
      sortable: true,
      wrap: true,
      width: "7rem",
    },
    {
      name: t("lock_quantity"),
      selector: (row) => row?.lockQty,
      sortable: true,
      wrap: true,
      width: "7rem",
    },
    {
      name: t("closing_balance"),
      selector: (row) => row?.closingBalance,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("receive_quantity"),
      selector: (row) => row?.receiveQty,
      sortable: true,
      wrap: true,
      width: "7rem",
    },
    {
      name: t("issue_quantity"),
      selector: (row) => row?.issueQty,
      sortable: true,
      wrap: true,
      width: "7rem",
    },
    {
      name: t("unit_cost"),
      selector: (row) => row?.unitCost,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("batch_no"),
      selector: (row) => row?.batchNo,
      sortable: true,
      wrap: true,
      width: "9rem",
    },

    {
      name: t("remarks"),
      selector: (row) => row?.remarks,
      sortable: true,
      wrap: true,
      width: "9.5rem",
    },
    {
      name: t("approved_by"),
      cell: (row) => (
        <div>
          <span className="text-purple-700 dark:text-purple-400">
            {row?.appBy}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("status"),
      selector: (row) => row?.status?.status,
      cell: (row) => (
        <span
          className={`font-bold capitalize ${
            row?.status?.status === "approved"
              ? "text-green-600"
              : row?.status?.status === "pending"
                ? "text-orange-500"
                : "text-red-600"
          }`}
        >
          {t(row?.status?.status, { defaultValue: row?.status?.status })}
        </span>
      ),
    },
  ]?.map((item) => ({ ...item, center: true }));

  const columns = COLUMNS;

  // fp-ledger list
  const [fpledgers, setFpLedgers] = useState([]);
  const [totalItems, setTotalItems] = useState(0);

  const [getLoading, setGetLoading] = useState(false);
  const [reloading, setReloading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  //  Call init theme like this
  initTheme();

  // Supplementary form states
  const [sectors, setSectors] = useState([]);
  const [sector, setSector] = useState(null);
  const [products, setProducts] = useState([]);
  const [product, setProduct] = useState(null);

  //filtering
  const [childCategories, setChildCategories] = useState([]);
  const [childCategoryId, setChildCategoryId] = useState("");

  async function getAll(
    filterSector,
    filterChildCategory,
    filterProduct,
    filterTrType,
    start,
    end,
    page = currentPage,
    limit = rowsPerPage,
  ) {
    setGetLoading(true);
    setReloading(true);

    try {
      start = start ? dayjs(start).format("YYYY-MM-DD") : "";
      end = dayjs(end).format("YYYY-MM-DD");
      const data = await new FpLedgerService().getAll(
        filterSector,
        filterChildCategory,
        filterProduct,
        filterTrType,
        start,
        end,
        page,
        limit,
      );
      //setFpLedgers(data);
      setFpLedgers(data.mergedData);
      setTotalItems(data.total);
      setTotalRows(data.total); // Set total rows for pagination
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
    setReloading(false);
  }

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
    getAll(
      filterSector?.value,
      filterChildCategory?.value,
      filterProduct?.value,
      filterTrType,
      start,
      end,
      page,
      rowsPerPage,
    );
  };

  // Handle rows per page change
  const handleRowsPerPageChange = (newRowsPerPage, page) => {
    setRowsPerPage(newRowsPerPage);
    setCurrentPage(1); // Reset to first page when changing rows per page
    getAll(
      filterSector?.value,
      filterChildCategory?.value,
      filterProduct?.value,
      filterTrType,
      start,
      end,
      1, // Always go to first page when changing rows per page
      newRowsPerPage,
    );
  };

  // Helper data
  const getSupplements = useCallback(async () => {
    try {
      const secData = await new SectorService().getSectorFilterList();
      const chiData =
        await new ChildCategoryService().getTransportChildCateList();
      const proData = await new ProductService().getChildCateProApproveList();

      //console.log('products', proData);
      // console.log('sectors', secData);

      const secs = secData?.map((sec) => ({
        // `Name (code)` — sectorCode is read-only (assigned by HRM sync).
        label: `${sectorLabel(sec)} (${
          !!Number(sec?.isSalesPoint) ? t("sales_point") : t("not_sales_point")
        })`,
        value: sec?.id,
        code: sec?.sectorCode ?? "",
      }));

      // const pros = proData?.map((pro) => ({
      //   label: pro?.productName,
      //   value: pro?.id,
      // }));

      const chis = chiData?.map((chi) => ({
        //label: chi?.childCategoryName,
        label: `${chi?.childCategoryName}-(${chi?.subCategoryName})`,
        value: chi?.id,
      }));

      const pros = proData?.map((pro) => ({
        // label: `${pro?.productName} (${pro?.basePrice})`,
        label: pro?.productName,
        value: pro?.id,
        childCateId: pro?.childCategoryId,
        childCateName: pro?.childCategoryName,
      }));

      setSectors(secs);
      setChildCategories(chis);
      setProducts(pros);
    } catch (err) {
      console.log(err);
    }
  }, [t]);

  // Runs once, to get data
  useEffect(() => {
    getAll();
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
  }, [dispatch, getSupplements]);

  const data = useMemo(
    () =>
      fpledgers?.map((fpl) => ({
        ...fpl,
        sector: sectorLabel(fpl?.sector, fpl?.sector?.name ?? ""),
        product: `${fpl?.product?.productName}`,
        status: {
          id: fpl?.id,
          status: fpl?.status,
        },
      })),
    [fpledgers],
  );

  // Filtering state
  const [filterSector, setFilterSectorId] = useState(null);
  const [filterChildCategory, setFilterChildCategoryId] = useState(null);
  const [filterProduct, setFilterProductId] = useState(null);
  const [filterTrType, setFilterTrType] = useState("");
  const [start, setStart] = useState(null);
  const [end, setEnd] = useState(dayjs());

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);

  // UX state, for alerts and others
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});

  const filteredProducts = useMemo(() => {
    const filtered = products.filter(
      (pro) =>
        pro.childCateId === (filterChildCategory?.value || childCategoryId),
    );
    //console.log('Filtered Products:', filtered);
    return filtered;
  }, [products, filterChildCategory, childCategoryId]);

  const handleResetFilters = () => {
    // Clear all filter states
    setFilterSectorId(null);
    setFilterChildCategoryId(null);
    setFilterProductId(null);
    setFilterTrType("");
    setStart(null);
    setEnd(dayjs());
    setCurrentPage(1);
    setRowsPerPage(50);

    // Reload all data unfiltered
    // getAll('', '', '', '', '', '', '', '', dayjs(), 1, 50);
  };

  const handleReload = async () => {
    await getAll(
      filterSector?.value,
      filterChildCategory?.value,
      filterProduct?.value,
      filterTrType,
      start,
      end,
    );
  };
  return (
    <div>
      <h4>{t("search_title")}</h4>
      <div className="my-4 grid grid-cols-1 gap-2 rounded-xl border-[1px] border-primary-500 p-4 shadow-neutral-400 md:grid-cols-6">
        <div className="z-10">
          <label className="form-label">{t("sector")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={sectors}
            value={filterSector}
            onChange={setFilterSectorId}
            placeholder={t("select_sector")}
          />
        </div>
        <div className="z-10">
          <label className="form-label">{t("child_category")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={childCategories}
            value={filterChildCategory}
            onChange={(selected) => {
              //console.log('Selected ChildCategoryID:', selected?.value);
              setFilterChildCategoryId(selected);
              setChildCategoryId(selected?.value || "");
              setFilterProductId(null); // Reset Product selection
            }}
            placeholder={t("select_child_category")}
          />
        </div>
        {/* <div className='z-10'>
          <label className='form-label'>Product</label>
          <ReactSelect
            className='react-select'
            classNamePrefix='select'
            options={products}
            value={filterProduct}
            onChange={setFilterProductId}
          />
        </div> */}
        <div className="z-10">
          <label className="form-label">{t("product")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={filteredProducts}
            value={filterProduct}
            onChange={setFilterProductId}
            placeholder={t("select_product")}
          />
        </div>
        <div>
          <Select
            label={t("transaction_type")}
            placeholder={t("select_transaction_type")}
            value={filterTrType}
            onChange={(e) => setFilterTrType(e.target.value)}
            options={[
              {
                label: t("farm_production"),
                value: "Sector Production",
              },
              { label: t("stock_adjustment"), value: "StockAdjustment" },
              { label: t("production_transfer"), value: "productionTransfer" },
              { label: t("production_receive"), value: "SalesPointReceive" },
            ]}
          />
        </div>
        <div className="">
          <label className="form-label">{t("start_date")}</label>
          <Flatpickr
            value={start}
            className="form-control py-2"
            onChange={(date) => setStart(date)}
          />
        </div>
        <div className="">
          <label className="form-label">{t("end_date")}</label>
          <Flatpickr
            value={end}
            className="form-control py-2"
            onChange={(date) => setEnd(date)}
          />
        </div>

        <div className="mt-2 flex flex-wrap items-end gap-2">
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-bl focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
            isLoading={getLoading}
            disabled={getLoading}
            onClick={() =>
              getAll(
                filterSector?.value,
                filterChildCategory?.value,
                filterProduct?.value,
                filterTrType,
                start,
                end,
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
        <Renderer permissions={[permissions.fpLedger.print]}>
          <Link
            to={new QSURL("/_print/fp-ledger-print")
              .append("filterSector", filterSector?.value)
              .append("filterChildCategory", filterChildCategory?.value)
              .append("filterProduct", filterProduct?.value)
              .append("filterTrType", filterTrType)
              .append("start", start ? dayjs(start).format("YYYY-MM-DD") : "")
              .append("end", end ? dayjs(end).format("YYYY-MM-DD") : "")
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
      </div>
      {/* {getLoading ? (
        <Loading />
      ) : ( */}
      <div className="flex justify-between">
        <h5 className="mb-4 text-2xl font-semibold"></h5>
        {reloading && <SpinnerSquare />}
        <ReloadButton reloading={reloading} onClick={handleReload} />
      </div>
      <Card>
        <ExportCSV data={fpledgers} />

        <DataTable
          // Must use the name solarzied
          theme={darkMode ? "solarized" : "default"}
          title={t("manage_title")}
          columns={columns}
          // These two lines for fixed header and scroll size
          fixedHeader
          fixedHeaderScrollHeight="800px"
          data={data}
          // custom styles, imported above
          customStyles={customStyles}
          pagination
          paginationServer // Enable server-side pagination
          paginationTotalRows={totalRows} // Total rows from backend
          paginationDefaultPage={currentPage} // Current page
          paginationPerPage={rowsPerPage} // Rows per page
          paginationRowsPerPageOptions={[50, 100, 150, 200]} // Rows per page options
          onChangePage={handlePageChange} // Handle page change
          onChangeRowsPerPage={handleRowsPerPageChange} // Handle rows per page change
          noDataComponent={t("no_data")}
          progressPending={getLoading}
          progressComponent={<Loading />}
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
export default FpLedgerIndex;
