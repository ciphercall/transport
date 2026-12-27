import { useState, useEffect, useMemo, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Button from "@/components/ui/Button";
import LetterHead from "@/components/encaps/print/LetterHead";
import FeedStockService from "@/services/FeedStockService";
import { sectorLabel } from "@/services/SectorService";

// print page-wise rows
const ROWS_PER_PRINT_PAGE = 20;

const chunkArray = (arr = [], size = 20) => {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size)
    chunks.push(arr.slice(i, i + size));
  return chunks;
};

// serial extractor (supports serialGroups like index page)
const extractSerialText = (row) => {
  const groups = row?.serialGroups || [];
  const serials = [];

  // serialGroups: [{ serialNos: [] or "a,b,c" }, ...]
  groups.forEach((g) => {
    const s = g?.serialNos;
    if (Array.isArray(s)) serials.push(...s);
    else if (typeof s === "string" && s.trim()) {
      serials.push(...s.split(",").map((x) => x.trim()));
    }
  });

  // fallback
  if (!serials.length) {
    if (Array.isArray(row?.serialNos)) serials.push(...row.serialNos);
    if (typeof row?.serialNos === "string" && row.serialNos.trim()) {
      serials.push(...row.serialNos.split(",").map((x) => x.trim()));
    }
    if (typeof row?.serialNo === "string" && row.serialNo.trim()) {
      serials.push(row.serialNo.trim());
    }
  }

  const uniq = [...new Set(serials.filter(Boolean))];
  return uniq.join(", ");
};

const PrintFeedStock = () => {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "feedStockPage",
  });
  const [feedstocks, setFeedStocks] = useState([]);
  const [lastClosingBalances, setLastClosingBalances] = useState([]);
  const [loading, setLoading] = useState(false);

  const [searchParams] = useSearchParams();

  const columns = useMemo(
    () => [
      t("id"),
      t("sector"),
      t("product_id"),
      t("product"),
      t("stock_date"),
      t("opening_stock"),
      t("closing_stock"),
      t("quantity_short"),
      t("unit_cost"),
      t("batch_no"),
    ],
    [t],
  );

  const formatDate = useCallback(
    (date) =>
      new Date(date).toLocaleDateString(
        i18n.language === "bn" ? "bn-BD" : "en-GB",
        { year: "numeric", month: "long", day: "numeric" },
      ),
    [i18n.language],
  );

  async function getAll(sp = null) {
    setLoading(true);
    try {
      let filterSector = "";
      let filterChildCategory = "";
      let filterProduct = "";
      let serialNo = "";
      let status = "";
      let start = "";
      let end = "";

      if (sp) {
        filterSector = sp.get("filterSector") || "";
        filterChildCategory = sp.get("filterChildCategory") || "";
        filterProduct = sp.get("filterProduct") || "";
        serialNo = sp.get("serial_no") || "";
        status = sp.get("status") ?? "";
        start = sp.get("start") || "";
        end = sp.get("end") || "";
      }

      //  correct param order
      const data = await new FeedStockService().getAll(
        filterSector,
        filterChildCategory,
        filterProduct,
        serialNo,
        status,
        start,
        end,
      );

      setFeedStocks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log(err);
      setFeedStocks([]);
    } finally {
      setLoading(false);
    }
  }

  //  Latest closing per sector+product + serial text
  const calculateLastClosingBalances = useCallback((data = []) => {
    const grouped = {};

    (data || []).forEach((row) => {
      const sector = row.sectorName || t("not_available");
      const productId = row.productId || "-";
      const product = row.productName || t("not_available");
      const key = `${sector}__${productId || product}`;

      if (!grouped[key]) {
        grouped[key] = {
          sector,
          sectorCode: row.sectorCode ?? row.sector_code ?? "",
          productId,
          product,
          lastClosingBalance: 0,
          issueQty: 0,
          serialText: "-",
        };
      }

      grouped[key].lastClosingBalance += Number(row.closingBalance || 0);
      grouped[key].issueQty += Number(row.issueQty || 0);

      const serialText = extractSerialText(row);
      if (serialText) {
        grouped[key].serialText =
          grouped[key].serialText === "-"
            ? serialText
            : `${grouped[key].serialText}, ${serialText}`;
      }
    });

    return Object.values(grouped).map((item) => ({
      ...item,
      serialText: item.serialText
        ? [
            ...new Set(
              String(item.serialText)
                .split(",")
                .map((x) => x.trim())
                .filter(Boolean),
            ),
          ].join(", ")
        : "-",
    }));
  }, [t]);

  useEffect(() => {
    getAll(searchParams);
  }, [searchParams]);

  useEffect(() => {
    setLastClosingBalances(calculateLastClosingBalances(feedstocks));
  }, [calculateLastClosingBalances, feedstocks]);

  //  sector group for rowspan rendering
  const groupedTotalStock = useMemo(() => {
    const map = {};
    (lastClosingBalances || []).forEach((r) => {
      if (!map[r.sector]) map[r.sector] = [];
      map[r.sector].push(r);
    });
    return Object.entries(map).map(([sector, items]) => ({
      sector,
      sectorCode: items?.[0]?.sectorCode ?? "",
      items,
    }));
  }, [lastClosingBalances]);

  const totalClosingBalance = useMemo(() => {
    return (lastClosingBalances || []).reduce(
      (sum, item) => sum + (Number(item.lastClosingBalance) || 0),
      0,
    );
  }, [lastClosingBalances]);

  //
  const totalIssueQty = useMemo(() => {
    return (lastClosingBalances || []).reduce(
      (sum, item) => sum + (Number(item.issueQty) || 0),
      0,
    );
  }, [lastClosingBalances]);
  //

  const detailPages = useMemo(
    () => chunkArray(feedstocks, ROWS_PER_PRINT_PAGE),
    [feedstocks],
  );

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
        <Link to="/transport-stocks">
          <Button
            text={t("go_back")}
            icon={"heroicons:arrow-left"}
            className="btn-sm bg-primary-600"
            textColor="text-black"
          />
        </Link>
      </div>

      <h5 className="print-black text-center font-bold">
        {t("transport_stock_details")}
      </h5>

      {/* Filter info */}
      <div className="my-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
        {searchParams.get("filterSectorName") && (
          <span>
            <b>{t("sector")}:</b> {searchParams.get("filterSectorName")}
          </span>
        )}

        {searchParams.get("filterChildCategoryName") && (
          <span>
            <b>{t("child_category")}:</b>{" "}
            {searchParams.get("filterChildCategoryName")}
          </span>
        )}

        {searchParams.get("filterProductName") && (
          <span>
            <b>{t("product")}:</b> {searchParams.get("filterProductName")}
          </span>
        )}

        {searchParams.get("serial_no") && (
          <span>
            <b>{t("serial_no")}:</b> {searchParams.get("serial_no")}
          </span>
        )}

        {/* {searchParams.get("statusName") && (
          <span>
            <b>Status:</b> {searchParams.get("statusName")}
          </span>
        )} */}

        {/* {(searchParams.get("start") || searchParams.get("end")) && (
          <span>
            <b>Date:</b> {searchParams.get("start") || "Any"} →{" "}
            {searchParams.get("end") || "Any"}
          </span>
        )} */}
        {(searchParams.get("start") || searchParams.get("end")) && (
          <span>
            <b>{t("date")}:</b>{" "}
            {searchParams.get("start") && searchParams.get("end")
              ? `${formatDate(searchParams.get("start"))} → ${formatDate(searchParams.get("end"))}`
              : formatDate(searchParams.get("start") || searchParams.get("end"))}
          </span>
        )}
      </div>

      {/*  Total Stock section  */}
      <div className="no-break mt-4">
        <h3 className="mb-2 text-lg font-bold">
          {t("total_stock_title")}
        </h3>

        <table className="mt-2 min-w-full table-fixed border-collapse border border-slate-600">
          <thead>
            <tr>
              <th className="border border-slate-300 p-2">{t("sector")}</th>
              <th className="border border-slate-300 p-2">{t("product_id")}</th>
              <th className="border border-slate-300 p-2">{t("product")}</th>
              <th className="border border-slate-300 p-2">{t("serial_no")}</th>
              <th className="border border-slate-300 p-2">{t("issue_qty")}</th>
              <th className="border border-slate-300 p-2">{t("closing_balance")}</th>
            </tr>
          </thead>

          <tbody>
            {groupedTotalStock.length > 0 ? (
              groupedTotalStock.flatMap((g) => {
                const sectorIssueTotal = g.items.reduce(
                  (sum, item) => sum + (Number(item.issueQty) || 0),
                  0,
                );

                const sectorClosingTotal = g.items.reduce(
                  (sum, item) => sum + (Number(item.lastClosingBalance) || 0),
                  0,
                );

                const rows = g.items.map((stock, idx) => (
                  <tr key={`${g.sector}-${idx}`}>
                    {/* Sector only once using rowspan */}
                    {idx === 0 && (
                      <td
                        rowSpan={g.items.length}
                        className="border border-slate-300 p-2 text-center align-middle font-semibold"
                      >
                        {sectorLabel(
                          { name: g.sector, sectorCode: g.sectorCode },
                          g.sector,
                        )}
                      </td>
                    )}

                    <td className="border border-slate-300 p-2 text-center font-semibold">
                      {stock.productId || "-"}
                    </td>

                    <td className="border border-slate-300 p-2 text-center font-semibold">
                      {stock.product}
                    </td>

                    <td className="break-words border border-slate-300 p-2 text-center font-semibold">
                      {stock.serialText || "-"}
                    </td>

                    <td className="border border-slate-300 p-2 text-center font-semibold">
                      {Number(stock.issueQty || 0).toFixed(2)}
                    </td>

                    <td className="border border-slate-300 p-2 text-center font-semibold">
                      {Number(stock.lastClosingBalance || 0).toFixed(2)}
                    </td>
                  </tr>
                ));

                rows.push(
                  <tr
                    key={`${g.sector}-subtotal`}
                    className="bg-slate-100 font-bold"
                  >
                    <td
                      colSpan={4}
                      className="border border-slate-300 p-2 text-right text-slate-800"
                    >
                      {sectorLabel(
                        { name: g.sector, sectorCode: g.sectorCode },
                        g.sector,
                      )}{" "}
                      {t("total")}
                    </td>

                    <td className="border border-slate-300 p-2 text-center text-orange-600">
                      {sectorIssueTotal.toFixed(2)}
                    </td>

                    <td className="border border-slate-300 p-2 text-center text-green-600">
                      {sectorClosingTotal.toFixed(2)}
                    </td>
                  </tr>,
                );

                return rows;
              })
            ) : (
              <tr>
                <td
                  colSpan={6}
                  className="border border-slate-300 p-3 text-center text-sm"
                >
                  {loading ? t("loading") : t("no_data_found")}
                </td>
              </tr>
            )}
          </tbody>

          <tfoot>
            <tr>
              <td
                colSpan={4}
                className="border border-slate-300 p-2 text-right font-bold"
              >
                {t("grand_total")}
              </td>

              <td className="border border-slate-300 p-2 text-center font-bold text-orange-600">
                {totalIssueQty.toFixed(2)}
              </td>

              <td className="border border-slate-300 p-2 text-center font-bold text-green-600">
                {totalClosingBalance.toFixed(2)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Transport stocks page-wise */}
      <div className="mt-8">
        {detailPages.length > 0 ? (
          detailPages.map((pageRows, pageIdx) => (
            <div
              key={pageIdx}
              className={
                pageIdx < detailPages.length - 1 ? "print-page-break" : ""
              }
            >
              <h3 className="mb-2 text-lg font-bold">{t("transport_stocks")}</h3>

              <table className="mt-2 min-w-full table-fixed border-collapse border border-slate-600">
                <thead>
                  <tr>
                    {columns.map((column, i) => (
                      <th
                        key={i}
                        className="border border-slate-300 p-2 text-xs"
                      >
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((fds, i) => (
                    <tr key={`${pageIdx}-${i}`}>
                      <td className="border border-slate-300 p-2 text-center">
                        {fds.id}
                      </td>
                      <td className="border border-slate-300 p-2 text-center">
                        {sectorLabel(
                          {
                            name: fds.sectorName,
                            sectorCode: fds.sectorCode ?? fds.sector_code,
                          },
                          "-",
                        )}
                      </td>
                      <td className="border border-slate-300 p-2 text-center">
                        {fds.productId || "-"}
                      </td>
                      <td className="border border-slate-300 p-2 text-center">
                        {fds.productName}
                      </td>
                      <td className="border border-slate-300 p-2 text-center">
                        {fds.trDate
                          ? formatDate(fds.trDate)
                          : "-"}
                      </td>
                      <td className="border border-slate-300 p-2 text-center">
                        {fds.openingBalance ?? 0}
                      </td>
                      <td className="border border-slate-300 p-2 text-center">
                        {fds.closingBalance ?? 0}
                      </td>
                      <td className="border border-slate-300 p-2 text-center">
                        {t("lock")}: {fds.lockQty ?? 0}
                        <br />
                        {t("receive_short")}: {fds.receiveQty ?? 0}
                        <br />
                        {t("issue")}: {fds.issueQty ?? 0}
                      </td>
                      <td className="border border-slate-300 p-2 text-center">
                        {fds.unitCost ?? 0}
                      </td>
                      <td className="border border-slate-300 p-2 text-center">
                        {fds.batchNo || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))
        ) : (
          <table className="mt-2 min-w-full table-fixed border-collapse border border-slate-600">
            <thead>
              <tr>
                {columns.map((column, i) => (
                  <th key={i} className="border border-slate-300 p-2 text-xs">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  colSpan={columns.length}
                  className="border border-slate-300 p-3 text-center"
                >
                  {loading ? t("loading") : t("no_data_found")}
                </td>
              </tr>
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default PrintFeedStock;
