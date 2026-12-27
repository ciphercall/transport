import React, { useState, useMemo, useEffect, useCallback } from "react";
import Card from "@/components/ui/Card";
import ReactSelect from "react-select";
import Flatpickr from "react-flatpickr";
import { useDispatch } from "react-redux";
import Button from "@/components/ui/Button";
import dayjs from "dayjs";
import SectorService, { sectorLabel } from "@/services/SectorService";
import ProductService from "@/services/ProductService";
import ChildCategoryService from "@/services/ChildCategoryService";
import { handleSidebarCollapsed } from "@/store/layout";
import FeedStockService from "@/services/FeedStockService";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import QSURL from "@/services/QSURL";
import { Link } from "react-router-dom";
import { FiRotateCw } from "react-icons/fi";
import { useTranslation } from "react-i18next";

import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";

const SERIAL_STATUS_OPTIONS = [
  { labelKey: "all", value: "" },
  { labelKey: "in_stock", value: "in_stock" },
  { labelKey: "issued", value: "issued" },
  { labelKey: "returned", value: "returned" },
  { labelKey: "warranty_claimed", value: "warranty_claimed" },
  { labelKey: "scrapped", value: "scrapped" },
  { labelKey: "reserved", value: "reserved" },
];

const TOTAL_STOCK_PER_PAGE = 50;
const TRANSPORT_STOCK_PER_PAGE = 200;

const TablePagination = ({
  page,
  totalPages,
  totalRows,
  perPage,
  onPageChange,
  t,
}) => {
  const startRow = totalRows ? (page - 1) * perPage + 1 : 0;
  const endRow = Math.min(page * perPage, totalRows || 0);

  return (
    <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {t("showing_rows", { start: startRow, end: endRow, total: totalRows || 0 })}
      </div>

      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(1)}
          className="rounded border border-slate-300 px-2 py-1 font-semibold disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600"
        >
          {t("first")}
        </button>

        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded border border-slate-300 px-2 py-1 font-semibold disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600"
        >
          {t("previous")}
        </button>

        <span className="rounded bg-white px-3 py-1 font-bold dark:bg-slate-900">
          {page} / {totalPages}
        </span>

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded border border-slate-300 px-2 py-1 font-semibold disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600"
        >
          {t("next")}
        </button>

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(totalPages)}
          className="rounded border border-slate-300 px-2 py-1 font-semibold disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600"
        >
          {t("last")}
        </button>
      </div>
    </div>
  );
};

const FeedStockIndex = () => {
  const dispatch = useDispatch();
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "feedStockPage",
  });

  const serialStatusOptions = useMemo(
    () => SERIAL_STATUS_OPTIONS.map((option) => ({
      ...option,
      label: t(option.labelKey),
    })),
    [t],
  );

  const [hasSearched, setHasSearched] = useState(false);

  const [feedstocks, setFeedStocks] = useState([]);
  const [lastClosingBalances, setLastClosingBalances] = useState([]);
  const [getLoading, setGetLoading] = useState(false);
  const [reloading, setReloading] = useState(false);

  const [sectors, setSectors] = useState([]);
  const [products, setProducts] = useState([]);
  const [childCategories, setChildCategories] = useState([]);
  const [childCategoryId, setChildCategoryId] = useState("");

  const [filterSector, setFilterSectorId] = useState(null);
  const [filterChildCategory, setFilterChildCategoryId] = useState(null);
  const [filterProduct, setFilterProductId] = useState(null);

  const [serialStatus, setSerialStatus] = useState(SERIAL_STATUS_OPTIONS[0]);
  const [serialNo, setSerialNo] = useState("");

  const [start, setStart] = useState(null);
  const [end, setEnd] = useState(dayjs());

  const [totalStockPage, setTotalStockPage] = useState(1);
  const [transportStockPage, setTransportStockPage] = useState(1);

  const selectMenuPortalTarget =
    typeof document !== "undefined" ? document.body : null;

  const selectMenuStyles = {
    menuPortal: (base) => ({ ...base, zIndex: 9999 }),
  };

  async function getAll(
    sectorId = "",
    childCateId = "",
    productId = "",
    serial_no = "",
    status = "",
    startDate = null,
    endDate = dayjs(),
    markSearched = true,
  ) {
    setGetLoading(true);
    setReloading(true);

    try {
      const s = startDate ? dayjs(startDate).format("YYYY-MM-DD") : "";
      const e = endDate ? dayjs(endDate).format("YYYY-MM-DD") : "";

      const data = await new FeedStockService().getAll(
        sectorId || "",
        childCateId || "",
        productId || "",
        serial_no || "",
        status || "",
        s,
        e,
      );

      const today = dayjs().format("YYYY-MM-DD");
      const yesterday = dayjs().subtract(1, "day").format("YYYY-MM-DD");

      const feedStocksWithOpening = (data || []).map((stock) => {
        const isToday = dayjs(stock.trDate).isSame(today, "day");
        const lastClosing = (data || []).find((x) =>
          dayjs(x.trDate).isSame(yesterday, "day"),
        )?.closingBalance;

        return {
          ...stock,
          openingBalance: isToday
            ? (lastClosing ?? stock.openingBalance)
            : stock.openingBalance,
        };
      });

      setFeedStocks(feedStocksWithOpening);

      if (markSearched) setHasSearched(true);
    } catch (err) {
      console.log(err);
    } finally {
      setGetLoading(false);
      setReloading(false);
    }
  }

  const getSupplements = useCallback(async () => {
    try {
      const secData = await new SectorService().getSectorFilterList();
      const proData = await new ProductService().getChildCateProApproveList();
      const chiData =
        await new ChildCategoryService().getTransportChildCateList();

      const secs = (secData || []).map((sec) => ({
        // `Name (code)` — sectorCode is read-only (assigned by HRM sync).
        label: `${sectorLabel(sec)} (${Number(sec?.isSalesPoint) ? t("sales_point") : t("not_sales_point")})`,
        value: sec?.id,
        code: sec?.sectorCode ?? "",
      }));

      const pros = (proData || []).map((pro) => ({
        label: pro?.productName,
        value: pro?.id,
        childCateId: pro?.childCategoryId,
        childCateName: pro?.childCategoryName,
      }));

      const chis = (chiData || []).map((chi) => ({
        label: `${chi?.childCategoryName}-(${chi?.subCategoryName})`,
        value: chi?.id,
      }));

      setSectors(secs);
      setProducts(pros);
      setChildCategories(chis);
    } catch (err) {
      console.log(err);
    }
  }, [t]);

  const calculateLastClosingBalances = useCallback((rows) => {
    const grouped = {};

    (rows || []).forEach((row) => {
      const sector = row.sectorName || t("unknown_sector");
      const sectorId = row.sectorId || null;
      const productId = row.productId || null;
      const product = row.productName || t("unknown_product");

      const key = `${sectorId || sector}__${productId || product}`;

      if (!grouped[key]) {
        grouped[key] = {
          sectorId,
          sector,
          sectorCode: row.sectorCode ?? row.sector_code ?? "",
          productId,
          product,
          lastClosingBalance: 0,
          issueQty: 0,
          serialTotal: Number(row.serialTotal || 0),
          serialGroups: row.serialGroups || [],
        };
      }

      grouped[key].lastClosingBalance += Number(row.closingBalance || 0);
      grouped[key].issueQty += Number(row.issueQty || 0);

      if ((row.serialGroups || []).length) {
        grouped[key].serialTotal = Number(row.serialTotal || 0);
        grouped[key].serialGroups = row.serialGroups || [];
      }
    });

    return Object.values(grouped);
  }, [t]);

  useEffect(() => {
    getAll("", "", "", "", "", null, dayjs(), false);

    getSupplements();
    dispatch(handleSidebarCollapsed(true));

    return () => dispatch(handleSidebarCollapsed(false));
  }, [dispatch, getSupplements]);

  useEffect(() => {
    setLastClosingBalances(calculateLastClosingBalances(feedstocks));
  }, [calculateLastClosingBalances, feedstocks]);

  useEffect(() => {
    setTotalStockPage(1);
  }, [lastClosingBalances]);

  useEffect(() => {
    setTransportStockPage(1);
  }, [feedstocks]);

  const filteredProducts = useMemo(() => {
    const selectedChild = filterChildCategory?.value || childCategoryId;

    return (products || []).filter((p) => p.childCateId === selectedChild);
  }, [products, filterChildCategory, childCategoryId]);

  const totalClosingBalance = useMemo(() => {
    return (lastClosingBalances || []).reduce(
      (sum, item) => sum + Number(item.lastClosingBalance || 0),
      0,
    );
  }, [lastClosingBalances]);

  //
  const totalIssueQty = useMemo(() => {
    return (lastClosingBalances || []).reduce(
      (sum, item) => sum + Number(item.issueQty || 0),
      0,
    );
  }, [lastClosingBalances]);

  const totalStockBySector = useMemo(() => {
    const grouped = {};

    (lastClosingBalances || []).forEach((item) => {
      const sectorKey = item.sectorId || item.sector || "unknown";
      const sectorName = item.sector || t("unknown_sector");

      if (!grouped[sectorKey]) {
        grouped[sectorKey] = {
          sectorId: item.sectorId,
          sectorName,
          sectorCode: item.sectorCode ?? "",
          rows: [],
          totalClosingBalance: 0,
          totalIssueQty: 0,
        };
      }

      grouped[sectorKey].rows.push(item);
      grouped[sectorKey].totalClosingBalance += Number(
        item.lastClosingBalance || 0,
      );
      grouped[sectorKey].totalIssueQty += Number(item.issueQty || 0);
    });

    return Object.values(grouped).sort((a, b) =>
      String(a.sectorName).localeCompare(String(b.sectorName)),
    );
  }, [lastClosingBalances, t]);
  //

  const totalStockTotalPages = Math.max(
    1,
    Math.ceil((lastClosingBalances?.length || 0) / TOTAL_STOCK_PER_PAGE),
  );

  const transportStockTotalPages = Math.max(
    1,
    Math.ceil((feedstocks?.length || 0) / TRANSPORT_STOCK_PER_PAGE),
  );

  const paginatedTotalStockRows = useMemo(() => {
    const startIndex = (totalStockPage - 1) * TOTAL_STOCK_PER_PAGE;

    return (lastClosingBalances || []).slice(
      startIndex,
      startIndex + TOTAL_STOCK_PER_PAGE,
    );
  }, [lastClosingBalances, totalStockPage]);

  const paginatedTransportStockRows = useMemo(() => {
    const startIndex = (transportStockPage - 1) * TRANSPORT_STOCK_PER_PAGE;

    return (feedstocks || []).slice(
      startIndex,
      startIndex + TRANSPORT_STOCK_PER_PAGE,
    );
  }, [feedstocks, transportStockPage]);

  const totalStockStartIndex = (totalStockPage - 1) * TOTAL_STOCK_PER_PAGE;

  const formatSerialNos = (serialGroups = []) => {
    if (!Array.isArray(serialGroups) || !serialGroups.length) return "-";

    const serials = serialGroups.flatMap((group) =>
      Array.isArray(group?.serialNos) ? group.serialNos : [],
    );

    return serials.length ? serials.join(", ") : "-";
  };

  const handleResetFilters = () => {
    setFilterSectorId(null);
    setFilterChildCategoryId(null);
    setFilterProductId(null);
    setChildCategoryId("");
    setSerialNo("");
    setSerialStatus(serialStatusOptions[0]);
    setStart(null);
    setEnd(dayjs());
  };

  const handleReload = async () => {
    await getAll(
      filterSector?.value || "",
      filterChildCategory?.value || "",
      filterProduct?.value || "",
      serialNo || "",
      serialStatus?.value || "",
      start,
      end,
      true,
    );
  };

  const printUrl = useMemo(() => {
    return new QSURL("/_print/transport-stock-print")
      .append("filterSector", filterSector?.value)
      .append("filterSectorName", filterSector?.label || "")
      .append("filterChildCategory", filterChildCategory?.value)
      .append("filterChildCategoryName", filterChildCategory?.label || "")
      .append("filterProduct", filterProduct?.value)
      .append("filterProductName", filterProduct?.label || "")
      .append("serial_no", serialNo || "")
      .append("status", serialStatus?.value || "")
      .append("statusName", serialStatusOptions.find((option) => option.value === serialStatus?.value)?.label || t("all"))
      .append("start", start ? dayjs(start).format("YYYY-MM-DD") : "")
      .append("end", end ? dayjs(end).format("YYYY-MM-DD") : "")
      .get();
  }, [
    filterSector,
    filterChildCategory,
    filterProduct,
    serialNo,
    serialStatus,
    serialStatusOptions,
    start,
    end,
    t,
  ]);

  return (
    <div>
      <h4>{t("search_transport_stocks")}</h4>

      {/* Filters */}
      <div className="my-4 grid grid-cols-1 gap-2 rounded-xl border-[1px] border-primary-500 p-4 shadow-neutral-400 md:grid-cols-4">
        <div>
          <label className="form-label">{t("sector")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={sectors}
            value={filterSector}
            onChange={setFilterSectorId}
            placeholder={t("select_sector")}
            menuPortalTarget={selectMenuPortalTarget}
            styles={selectMenuStyles}
          />
        </div>

        <div>
          <label className="form-label">{t("child_category")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={childCategories}
            value={filterChildCategory}
            onChange={(selected) => {
              setFilterChildCategoryId(selected);
              setChildCategoryId(selected?.value || "");
              setFilterProductId(null);
            }}
            placeholder={t("select_child_category")}
            menuPortalTarget={selectMenuPortalTarget}
            styles={selectMenuStyles}
          />
        </div>

        <div>
          <label className="form-label">{t("product")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={filteredProducts}
            value={filterProduct}
            onChange={setFilterProductId}
            placeholder={t("select_product")}
            menuPortalTarget={selectMenuPortalTarget}
            styles={selectMenuStyles}
          />
        </div>

        <div>
          <label className="form-label">{t("serial_no")}</label>
          <input
            className="form-control py-2"
            placeholder={t("search_serial")}
            value={serialNo}
            onChange={(e) => setSerialNo(e.target.value)}
          />
        </div>

        <div>
          <label className="form-label">{t("serial_status")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            value={serialStatusOptions.find((option) => option.value === serialStatus?.value)}
            onChange={setSerialStatus}
            options={serialStatusOptions}
            placeholder={t("select_serial_status")}
            menuPortalTarget={selectMenuPortalTarget}
            styles={selectMenuStyles}
          />
        </div>

        <div>
          <label className="form-label">{t("start_date")}</label>
          <Flatpickr
            value={start}
            className="form-control py-2"
            onChange={(date) => setStart(date?.[0] || null)}
          />
        </div>

        <div>
          <label className="form-label">{t("end_date")}</label>
          <Flatpickr
            value={end}
            className="form-control py-2"
            onChange={(date) => setEnd(date?.[0] || dayjs())}
          />
        </div>

        <div></div>

        <div className="mt-2 flex flex-wrap items-end gap-2">
          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-bl focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800"
            isLoading={getLoading}
            disabled={getLoading}
            onClick={() =>
              getAll(
                filterSector?.value || "",
                filterChildCategory?.value || "",
                filterProduct?.value || "",
                serialNo || "",
                serialStatus?.value || "",
                start,
                end,
                true,
              )
            }
          >
            {t("search")}
          </Button>

          <Button
            className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 via-purple-600 to-purple-700 px-5 py-2 text-sm font-medium text-white transition-all duration-150 hover:bg-gradient-to-br focus:outline-none focus:ring-4 focus:ring-purple-300 dark:focus:ring-purple-800"
            onClick={handleResetFilters}
          >
            <FiRotateCw className="text-base" />
            {t("reset")}
          </Button>
        </div>
      </div>

      {/* Print */}
      <div className="my-2 flex justify-end gap-4">
        <Renderer permissions={[permissions.feedStock.print]}>
          <Link to={printUrl}>
            <Button
              text={t("print")}
              icon={"heroicons:printer"}
              className="btn-sm bg-success-600"
              textColor="text-black"
            />
          </Link>
        </Renderer>
      </div>

      <div className="flex justify-between">
        <h5 className="mb-4 text-2xl font-semibold">{t("stock_info")}</h5>
        {reloading && <SpinnerSquare />}
        <ReloadButton reloading={reloading} onClick={handleReload} />
      </div>

      {/* Total Stock */}
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              {t("total_stock_title")}
            </h4>
            <p className="mt-1 text-xs text-slate-500">
              {t("total_stock_subtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
              {t("total_issue")}: {totalIssueQty}
            </span>

            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
              {t("total_closing")}: {totalClosingBalance}
            </span>
          </div>
        </div>

        {(totalStockBySector || []).length ? (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {totalStockBySector.map((sectorBlock) => (
              <div
                key={sectorBlock.sectorId || sectorBlock.sectorName}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-100 px-4 py-3 dark:border-slate-700 dark:bg-slate-800">
                  <div>
                    <h5 className="text-base font-extrabold text-slate-800 dark:text-slate-100">
                      {sectorLabel(
                        {
                          name: sectorBlock.sectorName,
                          sectorCode: sectorBlock.sectorCode,
                        },
                        sectorBlock.sectorName,
                      )}
                    </h5>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {t("product_wise_summary")}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
                      {t("issue")}: {sectorBlock.totalIssueQty}
                    </span>

                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                      {t("closing")}: {sectorBlock.totalClosingBalance}
                    </span>
                  </div>
                </div>

                <div className="w-full overflow-x-auto">
                  <table className="w-full min-w-[850px] border-collapse text-left text-xs text-slate-700 dark:text-slate-200 sm:text-sm">
                    <thead className="bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-800 text-xs uppercase text-white">
                      <tr>
                        <th className="border border-slate-300 px-3 py-2 font-bold dark:border-slate-700">
                          {t("sl")}
                        </th>

                        <th className="border border-slate-300 px-3 py-2 font-bold dark:border-slate-700">
                          {t("product_id")}
                        </th>

                        <th className="border border-slate-300 px-3 py-2 font-bold dark:border-slate-700">
                          {t("product")}
                        </th>

                        <th className="border border-slate-300 px-3 py-2 font-bold dark:border-slate-700">
                          {t("serial_no")}
                        </th>

                        <th className="border border-slate-300 px-3 py-2 text-right font-bold dark:border-slate-700">
                          {t("issue_qty")}
                        </th>

                        <th className="border border-slate-300 px-3 py-2 text-right font-bold dark:border-slate-700">
                          {t("closing_balance")}
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {(sectorBlock.rows || []).map((item, index) => (
                        <tr
                          key={`${sectorBlock.sectorId || sectorBlock.sectorName}-${item.productId}-${item.product}-${index}`}
                          className="select-text odd:bg-white even:bg-slate-50 hover:bg-blue-50 dark:odd:bg-slate-900 dark:even:bg-slate-800 dark:hover:bg-slate-700"
                        >
                          <td className="border border-slate-300 px-3 py-2 dark:border-slate-700">
                            {index + 1}
                          </td>

                          <td className="border border-slate-300 px-3 py-2 font-bold text-blue-700 dark:border-slate-700">
                            {item.productId || "-"}
                          </td>

                          <td className="border border-slate-300 px-3 py-2 font-semibold dark:border-slate-700">
                            {item.product || "-"}
                          </td>

                          <td className="max-w-[420px] whitespace-normal break-words border border-slate-300 px-3 py-2 text-xs leading-5 dark:border-slate-700">
                            {formatSerialNos(item.serialGroups)}
                          </td>

                          <td className="border border-slate-300 px-3 py-2 text-right font-bold text-orange-600 dark:border-slate-700">
                            {Number(item.issueQty || 0)}
                          </td>

                          <td className="border border-slate-300 px-3 py-2 text-right font-bold text-green-700 dark:border-slate-700">
                            {Number(item.lastClosingBalance || 0)}
                          </td>
                        </tr>
                      ))}
                    </tbody>

                    <tfoot className="bg-slate-100 dark:bg-slate-800">
                      <tr>
                        <td
                          colSpan={4}
                          className="border border-slate-300 px-3 py-2 text-right font-bold dark:border-slate-700"
                        >
                          {t("total")}
                        </td>

                        <td className="border border-slate-300 px-3 py-2 text-right font-bold text-orange-600 dark:border-slate-700">
                          {sectorBlock.totalIssueQty}
                        </td>

                        <td className="border border-slate-300 px-3 py-2 text-right font-bold text-green-700 dark:border-slate-700">
                          {sectorBlock.totalClosingBalance}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
            {t("no_stock_data")}
          </div>
        )}
      </Card>

      {/* Transport Stocks */}
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              {t("transport_stocks")}
            </h4>
            <p className="mt-1 text-xs text-slate-500">
              {t("transport_stock_subtitle")}
            </p>
          </div>
        </div>

        {!hasSearched ? (
          <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
            {t("search_prompt")}
          </div>
        ) : (
          <div className="w-full overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <table className="w-full min-w-[1100px] border-collapse text-left text-xs text-slate-700 dark:text-slate-200 sm:text-sm">
              <thead className="sticky top-0 z-10 bg-gradient-to-r from-emerald-700 via-teal-700 to-slate-800 text-xs uppercase text-white">
                {" "}
                <tr>
                  <th className="border border-slate-300 px-3 py-2 font-bold dark:border-slate-700">
                    ID
                  </th>
                  <th className="border border-slate-300 px-3 py-2 font-bold dark:border-slate-700">
                    {t("sector")}
                  </th>

                  <th className="border border-slate-300 px-3 py-2 font-bold dark:border-slate-700">
                    {t("product")}
                  </th>

                  <th className="border border-slate-300 px-3 py-2 font-bold dark:border-slate-700">
                    {t("stock_date")}
                  </th>
                  <th className="border border-slate-300 px-3 py-2 text-right font-bold dark:border-slate-700">
                    {t("opening_stock")}
                  </th>
                  <th className="border border-slate-300 px-3 py-2 text-right font-bold dark:border-slate-700">
                    {t("closing_balance")}
                  </th>
                  <th className="border border-slate-300 px-3 py-2 text-center font-bold dark:border-slate-700">
                    {t("quantity_short")}
                  </th>
                  <th className="border border-slate-300 px-3 py-2 text-right font-bold dark:border-slate-700">
                    {t("unit_cost")}
                  </th>
                  <th className="border border-slate-300 px-3 py-2 font-bold dark:border-slate-700">
                    {t("batch_no")}
                  </th>
                </tr>
              </thead>

              <tbody>
                {(paginatedTransportStockRows || []).length ? (
                  paginatedTransportStockRows.map((rowData) => (
                    <tr
                      key={rowData.id}
                      className="select-text odd:bg-white even:bg-slate-50 hover:bg-blue-50 dark:odd:bg-slate-900 dark:even:bg-slate-800 dark:hover:bg-slate-700"
                    >
                      <td className="border border-slate-300 px-3 py-2 dark:border-slate-700">
                        {rowData.id}
                      </td>

                      <td className="border border-slate-300 px-3 py-2 dark:border-slate-700">
                        {sectorLabel(
                          {
                            name: rowData.sectorName,
                            sectorCode: rowData.sectorCode ?? rowData.sector_code,
                          },
                          "-",
                        )}
                      </td>

                      <td className="min-w-[320px] border border-slate-300 px-3 py-2 font-semibold dark:border-slate-700">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-extrabold text-blue-700 ring-1 ring-blue-300 dark:bg-blue-950/70 dark:text-blue-300 dark:ring-blue-700">
                            P-{rowData.productId || "-"}
                          </span>

                          <span>{rowData.productName || "-"}</span>
                        </div>
                      </td>

                      <td className="border border-slate-300 px-3 py-2 font-semibold dark:border-slate-700">
                        {rowData.trDate
                          ? new Date(rowData.trDate).toLocaleDateString(
                              i18n.language === "bn" ? "bn-BD" : "en-GB",
                              { year: "numeric", month: "long", day: "numeric" },
                            )
                          : "-"}
                      </td>

                      <td className="border border-slate-300 px-3 py-2 text-right font-semibold dark:border-slate-700">
                        {rowData.openingBalance ?? 0}
                      </td>

                      <td className="border border-slate-300 px-3 py-2 text-right font-bold text-green-700 dark:border-slate-700">
                        {rowData.closingBalance ?? 0}
                      </td>

                      <td className="border border-slate-300 px-3 py-2 text-center text-xs font-bold leading-5 dark:border-slate-700">
                        <div>{t("lock")}: {rowData.lockQty ?? 0}</div>
                        <div>{t("receive_short")}: {rowData.receiveQty ?? 0}</div>
                        <div>{t("issue")}: {rowData.issueQty ?? 0}</div>
                      </td>

                      <td className="border border-slate-300 px-3 py-2 text-right font-semibold dark:border-slate-700">
                        {rowData.unitCost ?? 0}
                      </td>

                      <td className="border border-slate-300 px-3 py-2 font-semibold dark:border-slate-700">
                        {rowData.batchNo ?? "-"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={9}
                      className="border border-slate-300 px-3 py-6 text-center text-slate-500 dark:border-slate-700"
                    >
                      {t("no_stock_data")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <TablePagination
              page={transportStockPage}
              totalPages={transportStockTotalPages}
              totalRows={feedstocks?.length || 0}
              perPage={TRANSPORT_STOCK_PER_PAGE}
              onPageChange={setTransportStockPage}
              t={t}
            />
          </div>
        )}
      </Card>
    </div>
  );
};

export default FeedStockIndex;
