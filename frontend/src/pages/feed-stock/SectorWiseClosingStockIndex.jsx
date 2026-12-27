import React, { useCallback, useEffect, useMemo, useState } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ReactSelect from "react-select";
import { Link } from "react-router-dom";
import { FiRotateCw, FiSearch } from "react-icons/fi";
import { useTranslation } from "react-i18next";

import SectorService, { sectorLabel } from "@/services/SectorService";
import ProductService from "@/services/ProductService";
import ChildCategoryService from "@/services/ChildCategoryService";
import SectorWiseClosingStockService from "@/services/SectorWiseClosingStockService";
import QSURL from "@/services/QSURL";

import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";

const LIMIT_OPTIONS = [
  { label: "50", value: 50 },
  { label: "100", value: 100 },
  { label: "200", value: 200 },
  { label: "500", value: 500 },
];

const initialMeta = {
  total: 0,
  current_page: 1,
  last_page: 1,
  per_page: 50,
};

const TablePagination = ({ meta, onPageChange, t }) => {
  const currentPage = Number(meta?.current_page || 1);
  const lastPage = Number(meta?.last_page || 1);
  const total = Number(meta?.total || 0);
  const perPage = Number(meta?.per_page || 50);

  const startRow = total ? (currentPage - 1) * perPage + 1 : 0;
  const endRow = Math.min(currentPage * perPage, total);

  return (
    <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {t("showing_rows", { start: startRow, end: endRow, total })}
      </div>

      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(1)}
          className="rounded border border-slate-300 px-2 py-1 font-semibold disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600"
        >
          {t("first")}
        </button>

        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="rounded border border-slate-300 px-2 py-1 font-semibold disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600"
        >
          {t("previous")}
        </button>

        <span className="rounded bg-white px-3 py-1 font-bold dark:bg-slate-900">
          {currentPage} / {lastPage}
        </span>

        <button
          type="button"
          disabled={currentPage >= lastPage}
          onClick={() => onPageChange(currentPage + 1)}
          className="rounded border border-slate-300 px-2 py-1 font-semibold disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600"
        >
          {t("next")}
        </button>

        <button
          type="button"
          disabled={currentPage >= lastPage}
          onClick={() => onPageChange(lastPage)}
          className="rounded border border-slate-300 px-2 py-1 font-semibold disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600"
        >
          {t("last")}
        </button>
      </div>
    </div>
  );
};

const SectorWiseClosingStockIndex = () => {
  const { t } = useTranslation("translation", {
    keyPrefix: "sectorWiseClosingStockPage",
  });
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(initialMeta);

  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [reloading, setReloading] = useState(false);

  const [sectors, setSectors] = useState([]);
  const [products, setProducts] = useState([]);
  const [childCategories, setChildCategories] = useState([]);

  const [filterSector, setFilterSector] = useState(null);
  const [filterProduct, setFilterProduct] = useState(null);
  const [filterChildCategory, setFilterChildCategory] = useState(null);
  const [search, setSearch] = useState("");

  const [limit, setLimit] = useState(LIMIT_OPTIONS[0]);
  const [page, setPage] = useState(1);

  const selectMenuPortalTarget =
    typeof document !== "undefined" ? document.body : null;

  const selectMenuStyles = {
    menuPortal: (base) => ({ ...base, zIndex: 9999 }),
  };

  const filteredProducts = useMemo(() => {
    const selectedChildId = filterChildCategory?.value || "";

    if (!selectedChildId) return products;

    return (products || []).filter(
      (item) => Number(item.childCateId) === Number(selectedChildId),
    );
  }, [products, filterChildCategory]);

  const summary = useMemo(() => {
    return (rows || []).reduce(
      (acc, row) => {
        acc.totalBatch += Number(row.batchCount || 0);
        acc.totalQty += Number(row.totalBalanceQty || 0);
        acc.totalPrice += Number(row.totalPrice || 0);
        return acc;
      },
      {
        totalProduct: rows?.length || 0,
        totalBatch: 0,
        totalQty: 0,
        totalPrice: 0,
      },
    );
  }, [rows]);

  const printUrl = useMemo(() => {
    return new QSURL("/_print/sector-wise-closing-stock-print")
      .append("sectorId", filterSector?.value || "")
      .append("sectorName", filterSector?.label || "")
      .append("productId", filterProduct?.value || "")
      .append("productName", filterProduct?.label || "")
      .append("childCategoryId", filterChildCategory?.value || "")
      .append("childCategoryName", filterChildCategory?.label || "")
      .append("search", search || "")
      .append("limit", 500)
      .get();
  }, [filterSector, filterProduct, filterChildCategory, search]);

  const getSupplements = useCallback(async () => {
    try {
      const secData = await new SectorService().getSectorFilterList();
      const proData = await new ProductService().getChildCateProApproveList();
      const childData =
        await new ChildCategoryService().getTransportChildCateList();

      setSectors(
        (secData || []).map((sec) => ({
          // `Name (code)` — sectorCode is read-only (assigned by HRM sync).
          label: `${sectorLabel(sec)} (${Number(sec?.isSalesPoint) ? t("sales_point") : t("not_sales_point")})`,
          value: sec?.id,
          code: sec?.sectorCode ?? "",
        })),
      );

      setProducts(
        (proData || []).map((pro) => ({
          label: pro?.productName,
          value: pro?.id,
          childCateId: pro?.childCategoryId,
          childCateName: pro?.childCategoryName,
        })),
      );

      setChildCategories(
        (childData || []).map((child) => ({
          label: `${child?.childCategoryName}-(${child?.subCategoryName})`,
          value: child?.id,
        })),
      );
    } catch (error) {
      console.error("Supplement loading error:", error);
    }
  }, [t]);

  async function getAll(nextPage = page) {
    setLoading(true);

    try {
      const res = await new SectorWiseClosingStockService().getAll({
        sectorId: filterSector?.value || "",
        productId: filterProduct?.value || "",
        childCategoryId: filterChildCategory?.value || "",
        search: search || "",
        page: nextPage,
        limit: limit?.value || 50,
      });

      setRows(res.data || []);
      setMeta(res.meta || initialMeta);
      setPage(Number(res?.meta?.current_page || nextPage || 1));
    } catch (error) {
      console.error(error);
      setRows([]);
      setMeta(initialMeta);
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch() {
    setPage(1);
    await getAll(1);
  }

  async function handleSync() {
    setSyncing(true);

    try {
      await new SectorWiseClosingStockService().sync({
        sectorId: filterSector?.value || "",
        productId: filterProduct?.value || "",
        childCategoryId: filterChildCategory?.value || "",
      });

      await getAll(1);
    } catch (error) {
      console.error(error);
    } finally {
      setSyncing(false);
    }
  }

  function handleReset() {
    setFilterSector(null);
    setFilterProduct(null);
    setFilterChildCategory(null);
    setSearch("");
    setLimit(LIMIT_OPTIONS[0]);
    setPage(1);
  }

  const handleReload = async () => {
    setReloading(true);

    try {
      await getAll(page || 1);
    } catch (error) {
      console.error(error);
    } finally {
      setReloading(false);
    }
  };

  useEffect(() => {
    getSupplements();
    getAll(1);
  }, [getSupplements]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h5 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {t("page_title")}
          </h5>
          {/* <p className="mt-1 text-sm text-slate-500">
            Sector + product wise batch count, balance quantity and stock value.
          </p> */}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            text={syncing ? t("syncing") : t("sync_stock")}
            icon={"heroicons:arrow-path"}
            className="btn-sm bg-warning-500 text-white"
            disabled={syncing}
            isLoading={syncing}
            onClick={handleSync}
          />

          <Link to={printUrl}>
            <Button
              text={t("print")}
              icon={"heroicons:printer"}
              className="btn-sm bg-success-600"
              textColor="text-black"
            />
          </Link>
        </div>
      </div>

      <Card>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          <div>
            <label className="form-label">{t("sector")}</label>
            <ReactSelect
              className="react-select"
              classNamePrefix="select"
              options={sectors}
              value={filterSector}
              onChange={setFilterSector}
              menuPortalTarget={selectMenuPortalTarget}
              styles={selectMenuStyles}
              placeholder={t("select_sector")}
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
                setFilterChildCategory(selected);
                setFilterProduct(null);
              }}
              menuPortalTarget={selectMenuPortalTarget}
              styles={selectMenuStyles}
              placeholder={t("select_child_category")}
            />
          </div>

          <div>
            <label className="form-label">{t("product")}</label>
            <ReactSelect
              className="react-select"
              classNamePrefix="select"
              options={filteredProducts}
              value={filterProduct}
              onChange={setFilterProduct}
              menuPortalTarget={selectMenuPortalTarget}
              styles={selectMenuStyles}
              placeholder={t("select_product")}
            />
          </div>

          <div>
            <label className="form-label">{t("search")}</label>
            <input
              className="form-control py-2"
              placeholder={t("search_placeholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div>
            <label className="form-label">{t("limit")}</label>
            <ReactSelect
              className="react-select"
              classNamePrefix="select"
              options={LIMIT_OPTIONS}
              value={limit}
              onChange={setLimit}
              menuPortalTarget={selectMenuPortalTarget}
              styles={selectMenuStyles}
            />
          </div>

          <div className="flex items-end gap-2">
            <Button
              className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 px-5 py-2 text-sm font-medium text-white"
              isLoading={loading}
              disabled={loading}
              onClick={handleSearch}
            >
              <FiSearch />
              {t("search")}
            </Button>

            <Button
              className="btn-sm flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-500 via-purple-600 to-purple-700 px-5 py-2 text-sm font-medium text-white"
              onClick={handleReset}
            >
              <FiRotateCw />
              {t("reset")}
            </Button>
          </div>
        </div>
      </Card>

      <div className="my-4 grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card>
          <p className="text-sm text-slate-500">{t("products")}</p>
          <h4 className="mt-1 text-2xl font-bold text-blue-600">
            {summary.totalProduct}
          </h4>
        </Card>

        <Card>
          <p className="text-sm text-slate-500">{t("batch_count")}</p>
          <h4 className="mt-1 text-2xl font-bold text-indigo-600">
            {summary.totalBatch}
          </h4>
        </Card>

        <Card>
          <p className="text-sm text-slate-500">{t("balance_qty")}</p>
          <h4 className="mt-1 text-2xl font-bold text-green-600">
            {summary.totalQty.toFixed(2)}
          </h4>
        </Card>

        <Card>
          <p className="text-sm text-slate-500">{t("total_price")}</p>
          <h4 className="mt-1 text-2xl font-bold text-emerald-600">
            {summary.totalPrice.toFixed(2)}
          </h4>
        </Card>
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="inline-flex rounded-md bg-blue-100 px-3 py-1 text-lg font-bold text-blue-800 dark:bg-blue-950/70 dark:text-blue-200">
              {t("list_title")}
            </h4>
          </div>

          <div className="flex items-center gap-2">
            {loading && !reloading && <SpinnerSquare />}
            {reloading && <SpinnerSquare />}

            <ReloadButton reloading={reloading} onClick={handleReload} />
          </div>
        </div>

        <div className="w-full overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <table className="w-full min-w-[1200px] border-collapse text-left text-xs text-slate-700 dark:text-slate-200 sm:text-sm">
            <thead className="sticky top-0 z-10 bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-800 text-xs uppercase text-white">
              <tr>
                <th className="border border-white/20 px-3 py-2 font-bold">
                  {t("sl")}
                </th>
                <th className="border border-white/20 px-3 py-2 font-bold">
                  {t("sector")}
                </th>
                <th className="border border-white/20 px-3 py-2 font-bold">
                  {t("product_id_short")}
                </th>
                <th className="border border-white/20 px-3 py-2 font-bold">
                  {t("product")}
                </th>
                <th className="border border-white/20 px-3 py-2 font-bold">
                  {t("category")}
                </th>
                <th className="border border-white/20 px-3 py-2 font-bold">
                  {t("child_category")}
                </th>
                <th className="border border-white/20 px-3 py-2 text-right font-bold">
                  {t("batch")}
                </th>
                <th className="border border-white/20 px-3 py-2 text-right font-bold">
                  {t("balance_qty")}
                </th>
                <th className="border border-white/20 px-3 py-2 text-right font-bold">
                  {t("avg_price")}
                </th>
                <th className="border border-white/20 px-3 py-2 text-right font-bold">
                  {t("total_price")}
                </th>
                <th className="border border-white/20 px-3 py-2 text-right font-bold">
                  {t("stock_id")}
                </th>
              </tr>
            </thead>

            <tbody>
              {(rows || []).length ? (
                rows.map((row, index) => (
                  <tr
                    key={row.id}
                    className="select-text odd:bg-white even:bg-slate-50 hover:bg-blue-50 dark:odd:bg-slate-900 dark:even:bg-slate-800 dark:hover:bg-slate-700"
                  >
                    <td className="border border-slate-300 px-3 py-2 dark:border-slate-700">
                      {(Number(meta.current_page || 1) - 1) *
                        Number(meta.per_page || 50) +
                        index +
                        1}
                    </td>

                    <td className="border border-slate-300 px-3 py-2 font-semibold dark:border-slate-700">
                      {sectorLabel(
                        {
                          name: row.sectorName,
                          sectorCode: row.sectorCode ?? row.sector_code,
                        },
                        "-",
                      )}
                    </td>

                    <td className="border border-slate-300 px-3 py-2 dark:border-slate-700">
                      <span className="inline-flex rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-extrabold text-blue-700 ring-1 ring-blue-300 dark:bg-blue-950/70 dark:text-blue-300 dark:ring-blue-700">
                        P-{row.productId || "-"}
                      </span>
                    </td>

                    <td className="min-w-[260px] border border-slate-300 px-3 py-2 font-semibold dark:border-slate-700">
                      {row.productName || "-"}
                    </td>

                    <td className="border border-slate-300 px-3 py-2 dark:border-slate-700">
                      {row.categoryName || "-"}
                    </td>

                    <td className="border border-slate-300 px-3 py-2 dark:border-slate-700">
                      {row.childCategoryName || "-"}
                    </td>

                    <td className="border border-slate-300 px-3 py-2 text-right font-bold dark:border-slate-700">
                      {row.batchCount || 0}
                    </td>

                    <td className="border border-slate-300 px-3 py-2 text-right font-bold text-green-700 dark:border-slate-700">
                      {Number(row.totalBalanceQty || 0).toFixed(2)}
                    </td>

                    <td className="border border-slate-300 px-3 py-2 text-right font-semibold dark:border-slate-700">
                      {Number(row.avgPrice || 0).toFixed(4)}
                    </td>

                    <td className="border border-slate-300 px-3 py-2 text-right font-bold text-emerald-700 dark:border-slate-700">
                      {Number(row.totalPrice || 0).toFixed(2)}
                    </td>

                    <td className="border border-slate-300 px-3 py-2 text-right dark:border-slate-700">
                      {row.stockId || "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={11}
                    className="border border-slate-300 px-3 py-6 text-center text-slate-500 dark:border-slate-700"
                  >
                    {loading ? t("loading") : t("no_stock_data")}
                  </td>
                </tr>
              )}
            </tbody>

            <tfoot className="bg-slate-100 dark:bg-slate-800">
              <tr>
                <td
                  colSpan={6}
                  className="border border-slate-300 px-3 py-2 text-right font-bold dark:border-slate-700"
                >
                  {t("page_total")}
                </td>
                <td className="border border-slate-300 px-3 py-2 text-right font-bold dark:border-slate-700">
                  {summary.totalBatch}
                </td>
                <td className="border border-slate-300 px-3 py-2 text-right font-bold text-green-700 dark:border-slate-700">
                  {summary.totalQty.toFixed(2)}
                </td>
                <td className="border border-slate-300 px-3 py-2 dark:border-slate-700"></td>
                <td className="border border-slate-300 px-3 py-2 text-right font-bold text-emerald-700 dark:border-slate-700">
                  {summary.totalPrice.toFixed(2)}
                </td>
                <td className="border border-slate-300 px-3 py-2 dark:border-slate-700"></td>
              </tr>
            </tfoot>
          </table>

          <TablePagination meta={meta} onPageChange={getAll} t={t} />
        </div>
      </Card>
    </div>
  );
};

export default SectorWiseClosingStockIndex;
