import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Button from "@/components/ui/Button";
import LetterHead from "@/components/encaps/print/LetterHead";
import SectorWiseClosingStockService from "@/services/SectorWiseClosingStockService";
import { sectorLabel } from "@/services/SectorService";

const ROWS_PER_PRINT_PAGE = 25;

const chunkArray = (arr = [], size = 25) => {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
};

const PrintSectorWiseClosingStock = () => {
  const { t } = useTranslation("translation", {
    keyPrefix: "sectorWiseClosingStockPage",
  });
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const [searchParams] = useSearchParams();

  async function getAll() {
    setLoading(true);

    try {
      const service = new SectorWiseClosingStockService();

      const firstRes = await service.getAll({
        sectorId: searchParams.get("sectorId") || "",
        productId: searchParams.get("productId") || "",
        childCategoryId: searchParams.get("childCategoryId") || "",
        search: searchParams.get("search") || "",
        page: 1,
        limit: Number(searchParams.get("limit") || 500),
      });

      let allRows = firstRes.data || [];
      const lastPage = Number(firstRes?.meta?.last_page || 1);

      for (let page = 2; page <= lastPage; page += 1) {
        const res = await service.getAll({
          sectorId: searchParams.get("sectorId") || "",
          productId: searchParams.get("productId") || "",
          childCategoryId: searchParams.get("childCategoryId") || "",
          search: searchParams.get("search") || "",
          page,
          limit: Number(searchParams.get("limit") || 500),
        });

        allRows = [...allRows, ...(res.data || [])];
      }

      setRows(allRows);
    } catch (error) {
      console.error(error);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getAll();
  }, [searchParams]);

  const pages = useMemo(() => chunkArray(rows, ROWS_PER_PRINT_PAGE), [rows]);

  const summary = useMemo(() => {
    return (rows || []).reduce(
      (acc, row) => {
        acc.totalProduct += 1;
        acc.totalBatch += Number(row.batchCount || 0);
        acc.totalQty += Number(row.totalBalanceQty || 0);
        acc.totalPrice += Number(row.totalPrice || 0);
        return acc;
      },
      {
        totalProduct: 0,
        totalBatch: 0,
        totalQty: 0,
        totalPrice: 0,
      },
    );
  }, [rows]);

  function printNow() {
    window.print();
  }

  return (
    <div className="print-container">
      <style>{`
        @media print {
          .print\\:hidden { display: none !important; }
          .print-page-break { page-break-after: always; break-after: page; }
          .no-break { page-break-inside: avoid; break-inside: avoid; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>

      <LetterHead />

      <div className="mb-3 flex gap-3 print:hidden">
        <Button
          onClick={printNow}
          text={t("print")}
          icon={"heroicons:printer"}
          className="btn-sm bg-success-600"
          textColor="text-black"
        />

        <Link to="/sector-wise-closing-stocks">
          <Button
            text={t("go_back")}
            icon={"heroicons:arrow-left"}
            className="btn-sm bg-primary-600"
            textColor="text-black"
          />
        </Link>
      </div>

      <h5 className="print-black text-center text-lg font-bold">
        {t("report_title")}
      </h5>

      <div className="my-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
        {searchParams.get("sectorName") && (
          <span>
            <b>{t("sector")}:</b> {searchParams.get("sectorName")}
          </span>
        )}

        {searchParams.get("childCategoryName") && (
          <span>
            <b>{t("child_category")}:</b>{" "}
            {searchParams.get("childCategoryName")}
          </span>
        )}

        {searchParams.get("productName") && (
          <span>
            <b>{t("product")}:</b> {searchParams.get("productName")}
          </span>
        )}

        {searchParams.get("search") && (
          <span>
            <b>{t("search")}:</b> {searchParams.get("search")}
          </span>
        )}
      </div>

      <div className="no-break my-3 grid grid-cols-4 gap-2 text-xs">
        <div className="border border-slate-300 p-2 text-center">
          <b>{t("products")}</b>
          <br />
          {summary.totalProduct}
        </div>

        <div className="border border-slate-300 p-2 text-center">
          <b>{t("batch_count")}</b>
          <br />
          {summary.totalBatch}
        </div>

        <div className="border border-slate-300 p-2 text-center">
          <b>{t("balance_qty")}</b>
          <br />
          {summary.totalQty.toFixed(2)}
        </div>

        <div className="border border-slate-300 p-2 text-center">
          <b>{t("total_price")}</b>
          <br />
          {summary.totalPrice.toFixed(2)}
        </div>
      </div>

      {pages.length > 0 ? (
        pages.map((pageRows, pageIndex) => (
          <div
            key={pageIndex}
            className={pageIndex < pages.length - 1 ? "print-page-break" : ""}
          >
            <h3 className="mb-2 text-sm font-bold">
              {t("page_title")}
            </h3>

            <table className="mt-2 min-w-full table-fixed border-collapse border border-slate-600">
              <thead>
                <tr>
                  <th className="border border-slate-300 p-2 text-xs">
                    {t("sl")}
                  </th>
                  <th className="border border-slate-300 p-2 text-xs">
                    {t("sector")}
                  </th>
                  <th className="border border-slate-300 p-2 text-xs">
                    {t("product_id_short")}
                  </th>
                  <th className="border border-slate-300 p-2 text-xs">
                    {t("product")}
                  </th>
                  <th className="border border-slate-300 p-2 text-xs">
                    {t("category")}
                  </th>
                  <th className="border border-slate-300 p-2 text-xs">
                    {t("batch")}
                  </th>
                  <th className="border border-slate-300 p-2 text-xs">
                    {t("balance_qty")}
                  </th>
                  <th className="border border-slate-300 p-2 text-xs">
                    {t("avg_price")}
                  </th>
                  <th className="border border-slate-300 p-2 text-xs">
                    {t("total_price")}
                  </th>
                  <th className="border border-slate-300 p-2 text-xs">
                    {t("stock_id")}
                  </th>
                </tr>
              </thead>

              <tbody>
                {pageRows.map((row, index) => (
                  <tr key={`${pageIndex}-${row.id}`}>
                    <td className="border border-slate-300 p-2 text-center text-xs">
                      {pageIndex * ROWS_PER_PRINT_PAGE + index + 1}
                    </td>

                    <td className="border border-slate-300 p-2 text-center text-xs">
                      {sectorLabel(
                        {
                          name: row.sectorName,
                          sectorCode: row.sectorCode ?? row.sector_code,
                        },
                        "-",
                      )}
                    </td>

                    <td className="border border-slate-300 p-2 text-center text-xs font-bold">
                      {row.productId || "-"}
                    </td>

                    <td className="border border-slate-300 p-2 text-center text-xs">
                      {row.productName || "-"}
                    </td>

                    <td className="border border-slate-300 p-2 text-center text-xs">
                      {row.categoryName || "-"}
                    </td>

                    <td className="border border-slate-300 p-2 text-center text-xs">
                      {row.batchCount || 0}
                    </td>

                    <td className="border border-slate-300 p-2 text-center text-xs font-bold">
                      {Number(row.totalBalanceQty || 0).toFixed(2)}
                    </td>

                    <td className="border border-slate-300 p-2 text-center text-xs">
                      {Number(row.avgPrice || 0).toFixed(4)}
                    </td>

                    <td className="border border-slate-300 p-2 text-center text-xs font-bold">
                      {Number(row.totalPrice || 0).toFixed(2)}
                    </td>

                    <td className="border border-slate-300 p-2 text-center text-xs">
                      {row.stockId || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))
      ) : (
        <table className="mt-2 min-w-full table-fixed border-collapse border border-slate-600">
          <tbody>
            <tr>
              <td className="border border-slate-300 p-3 text-center">
                {loading ? t("loading") : t("no_data_found")}
              </td>
            </tr>
          </tbody>
        </table>
      )}
    </div>
  );
};

export default PrintSectorWiseClosingStock;
