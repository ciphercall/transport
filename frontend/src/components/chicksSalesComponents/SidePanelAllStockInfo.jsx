import React, { useEffect, useState, useCallback } from "react";
import SlideInSidePanel from "@/components/ui/SlideInSidePanel.jsx";

// Services
import ChicksStockService from "@/services/ChicksStockService.js";
import clsx from "clsx";
import { ArrowPathIcon } from "@heroicons/react/24/outline/index.js";
import ChicksBookingService from "@/services/ChicksBookingService.js";
import ChicksSalesService from "@/services/ChicksSaleService.js";
import { sectorLabel } from "@/services/SectorService.js";

// Service instances
const chicksStockService = new ChicksStockService();
const chicksBookingService = new ChicksBookingService();
const chicksSalesService = new ChicksSalesService();

export default function SidePanelAllStockInfo({ checkoutLoading }) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [groupedData, setGroupedData] = useState({});
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [hasLoaded, setHasLoaded] = useState(false); // Track if data has been loaded

  const fetchSalesData = useCallback(async () => {
    try {
      setLoading(true);
      const stockData = await chicksStockService.getAll();
      const bookingData =
        await chicksBookingService.getChicksBookingShortSummary();
      const salesData = await chicksSalesService.getChicksSaleShortSummary();

      // Group stock first
      const grouped = groupStockData(stockData || []);

      // 🔹 Merge bookings
      (bookingData?.sectorSummary?.data || []).forEach((sector) => {
        const sectorGroup = grouped[sector.sectorId];
        if (sectorGroup) {
          sectorGroup.sectorBooking = sector.totalQty;
          sectorGroup.sectorAvailable =
            (sectorGroup.sectorClosingBalance || 0) - (sector.totalQty || 0);

          (sector.productSummary?.data || []).forEach((prod) => {
            const product = sectorGroup.products[prod.productId];
            if (product) {
              product.productBooking = prod.totalQty;
              product.productAvailable =
                (product.productClosingBalance || 0) - (prod.totalQty || 0);
            }
          });
        }
      });

      // 🔹 Merge sales
      (Array.isArray(salesData?.sectorSummary?.data)
        ? salesData.sectorSummary.data
        : []
      ).forEach((sector) => {
        const sectorGroup = grouped[sector.sectorId];
        if (sectorGroup) {
          sectorGroup.sectorSales = sector.totalQty; // show sales
          // DO NOT recalc Available here (ignore sales)

          (sector.productSummary?.data || []).forEach((prod) => {
            const product = sectorGroup.products[prod.pId];
            if (product) {
              product.productSales = prod.totalQty; // show sales
              // DO NOT recalc Available
              product.productAvailable =
                (product.productClosingBalance || 0) -
                (product.productBooking || 0);
            }
          });
        }
      });

      setGroupedData(grouped);
      setHasLoaded(true); // Mark that data has been loaded
    } catch (error) {
      console.error("Failed to fetch sales data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Only fetch data when the panel is open and either:
    // 1. It hasn't been loaded before, or
    // 2. There's a refresh trigger or checkout loading change
    if (isOpen && (!hasLoaded || refreshTrigger > 0 || checkoutLoading)) {
      fetchSalesData();
    }
  }, [isOpen, hasLoaded, refreshTrigger, checkoutLoading, fetchSalesData]);

  // Group stock data by sector + product
  const groupStockData = (data) => {
    const grouped = {};
    (data || []).forEach((item) => {
      if (!grouped[item.sectorId]) {
        grouped[item.sectorId] = {
          sectorName: item.sectorName,
          sectorClosingBalance: item.sectorClosingBalance,
          products: {},
        };
      }
      if (!grouped[item.sectorId].products[item.productId]) {
        grouped[item.sectorId].products[item.productId] = {
          productName: item.productName,
          productClosingBalance: item.productClosingBalance,
          batches: [],
        };
      }
      grouped[item.sectorId].products[item.productId].batches.push({
        batchNo: item.batchNo,
        stockType: item.stockType,
        finalQty: item.finalQty,
        closingBalance: item.closingBalance,
        breedClosingBalance: item.breedClosingBalance,
      });
    });
    return grouped;
  };

  const handleRefresh = () => {
    setRefreshTrigger((prev) => prev + 1); // Trigger refresh
  };

  const handlePanelOpen = (open) => {
    setIsOpen(open);
    // If opening and data hasn't been loaded yet, set loading to true
    if (open && !hasLoaded) {
      setLoading(true);
    }
  };

  return (
    <SlideInSidePanel
      isOpen={isOpen}
      setIsOpen={handlePanelOpen} // Use our custom handler
      title="Stock Info"
      buttonClassName="top-3/4 -right-8"
    >
      <div className="bg-accent rounded-md p-4 pr-10 shadow">
        <div className="flex w-2/3 justify-between">
          <h1 className="mb-4 text-2xl font-bold">All Stock Info</h1>
          <ArrowPathIcon
            onClick={handleRefresh}
            className={clsx(
              loading ? "animate-spin text-green-500" : "",
              "h-10 w-10 p-1 text-amber-600 hover:cursor-pointer",
            )}
          />
        </div>

        {loading ? (
          <div role="status" className="flex items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-amber-500"></div>
            <span className="ml-2">Loading stock data...</span>
          </div>
        ) : (
          <>
            {Object.keys(groupedData).length === 0 ? (
              <p>No stock data available</p>
            ) : (
              Object.entries(groupedData).map(([sectorId, sectorData]) => (
                <div key={sectorId} className="mb-8">
                  {/* 🔹 Sector summary table */}
                  <div className="flex items-end gap-4">
                    <table className="w-full table-auto bg-neutral-100 text-xs font-bold text-gray-800 dark:bg-black-900 dark:text-gray-100">
                      <tbody>
                        <tr>
                          <td className="w-[30%] p-1.5">
                            {sectorLabel(
                              {
                                name: sectorData.sectorName,
                                sectorCode:
                                  sectorData.sectorCode ??
                                  sectorData.sector?.sectorCode,
                              },
                              sectorData.sectorName || "—",
                            )}
                          </td>
                          <td className="w-[15%] p-1.5 font-semibold text-orange-500">
                            Stock:{" "}
                            {parseFloat(
                              sectorData.sectorClosingBalance,
                            ).toLocaleString()}
                          </td>
                          <td className="w-[15%] p-1.5 font-semibold text-orange-500">
                            Booking: {sectorData.sectorBooking || 0}
                          </td>
                          <td className="w-[25%] p-1.5 font-semibold text-orange-500">
                            Available: {sectorData.sectorAvailable || 0}
                          </td>
                          <td className="w-[15%] p-1.5 font-semibold text-blue-500">
                            Sales: {sectorData.sectorSales || 0}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* 🔹 Products */}
                  {Object.entries(sectorData.products).map(
                    ([productId, productData], index) => (
                      <div key={productId}>
                        <div className="flex items-center justify-between gap-2 bg-neutral-200 px-2 py-2 text-xs font-semibold text-gray-800 dark:bg-violet-900 dark:text-gray-100">
                          <p>
                            {productData.productName} — Total:{" "}
                            {parseFloat(
                              productData.productClosingBalance,
                            ).toLocaleString()}
                          </p>
                          <p>Booking: {productData.productBooking || 0}</p>
                          <p>
                            Available:{" "}
                            {productData.productAvailable ??
                              productData.productClosingBalance}
                          </p>
                          <p>Sales: {productData.productSales || 0}</p>
                        </div>

                        {/* 🔹 Batches table */}
                        <table className="w-full table-auto border-collapse">
                          {index === 0 && (
                            <thead className="sticky top-0 z-10 bg-gray-400 text-xs dark:bg-gray-600">
                              <tr>
                                <th className="w-[40%] border border-gray-500 py-1 text-left">
                                  Batch ID
                                </th>
                                <th className="w-[30%] border border-gray-500 py-1 text-right">
                                  Final Qty
                                </th>
                                <th className="w-[30%] border border-gray-500 py-1 text-right">
                                  Closing Qty
                                </th>
                              </tr>
                            </thead>
                          )}
                          <tbody>
                            {productData.batches.map((batch, idx) => (
                              <tr
                                key={idx}
                                className={
                                  batch.stockType === "finalized"
                                    ? "bg-green-100 text-xs text-gray-600 dark:bg-green-900 dark:text-gray-100"
                                    : "text-xs"
                                }
                              >
                                <td className="w-[40%] border border-gray-500 px-2 py-1">
                                  {batch.batchNo}{" "}
                                  {batch.stockType === "finalized" && "(F)"}
                                  {batch.stockType === "approx" && "(A)"}
                                </td>
                                <td className="w-[30%] border border-gray-500 px-2 py-1 text-right">
                                  {parseFloat(batch.finalQty).toLocaleString()}
                                </td>
                                <td className="w-[30%] border border-gray-500 px-2 py-1 text-right">
                                  {parseFloat(
                                    batch.closingBalance,
                                  ).toLocaleString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ),
                  )}
                </div>
              ))
            )}
          </>
        )}
      </div>
    </SlideInSidePanel>
  );
}
