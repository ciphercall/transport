import { useEffect, useState } from "react";
import { ArrowPathIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { CheckIcon } from "@heroicons/react/16/solid";
import ChicksStockService from "@/services/ChicksStockService";
import SalesOrderService from "@/services/SalesOrderService.js";

// Service instances
const chicksStockService = new ChicksStockService();
const salesOrderService = new SalesOrderService();
const headName = ["Batch No", "Product Name", "Quantity", ""];

export default function StockDetails({
  selectedUnit,
  selectedDealer,
  selectedZone,
  dealerConfirm,
  setDealerConfirm,
  zoneConfirm,
  setZoneConfirm,
  addProducts,
  setAddProducts,
  allEdit,
}) {
  const [stockDetailsData, setStockDetailsData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Function to fetch stock details
  const fetchStockDetails = async () => {
    setIsLoading(true);
    try {
      const data = await chicksStockService.getSectorWiseStock(
        selectedUnit || allEdit.sector.id,
      );
      setStockDetailsData(data);
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Please select a sales unit.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedUnit || allEdit) fetchStockDetails();
    else setStockDetailsData([]);
  }, [selectedUnit || allEdit]);

  // Auto-select products when editing
  useEffect(() => {
    const autoSelectMatchingProducts = async () => {
      if (!allEdit?.chicks_details?.length) return;

      const updatedProducts = [];

      for (const editItem of allEdit.chicks_details) {
        try {
          // Find matching stock item
          const matchingStock = stockDetailsData.find(
            (stock) =>
              stock.batchNo === editItem.batchNo &&
              stock.productId === editItem.product.id,
          );

          if (matchingStock) {
            const priceData = selectedZone
              ? await salesOrderService.getProductChicksDailyPrice(
                  matchingStock.productId,
                  selectedZone,
                )
              : {
                  basePrice: editItem.salePrice,
                  mrp: editItem.salePrice,
                  zoneName: editItem.zoneName,
                };

            updatedProducts.push({
              ...matchingStock,
              trPrice: priceData.basePrice,
              sPrice: priceData.mrp,
              zoneName: priceData.zoneName,
              quantity: editItem.saleQty,
              productName: editItem.invoiceName,
              productId: matchingStock.productId,
            });
          }
        } catch (err) {
          console.error("Error enriching stock item:", err);
        }
      }

      // Replace products instead of appending
      setAddProducts(updatedProducts);
    };

    autoSelectMatchingProducts();
  }, [allEdit, stockDetailsData, selectedZone]);

  // Toggle select/deselect stock
  const handleProductSelect = async (stockItem) => {
    if (!selectedDealer) return setDealerConfirm(true);
    if (!selectedZone) return setZoneConfirm(true);

    const exists = addProducts.some(
      (p) =>
        p.batchNo === stockItem.batchNo &&
        p.productname === stockItem.productname,
    );

    // If already selected, remove it
    if (exists) {
      setAddProducts((prevProducts) =>
        prevProducts.filter(
          (p) =>
            !(
              p.batchNo === stockItem.batchNo &&
              p.productname === stockItem.productname
            ),
        ),
      );
      return;
    }

    // If not selected, fetch price and add it
    setIsLoading(true);
    try {
      const priceData = await salesOrderService.getProductChicksDailyPrice(
        stockItem.productId,
        selectedZone,
      );

      const enrichedStock = {
        ...stockItem,
        trPrice: priceData.basePrice,
        sPrice: priceData.mrp,
        zoneName: priceData.zoneName,
        quantity: "", // Use available quantity by default
        productName: stockItem.productname,
        productId: stockItem.productId,
      };

      setAddProducts((prevProducts) => [...prevProducts, enrichedStock]);
    } catch (err) {
      console.error("Failed to fetch price:", err);
      setError("Failed to fetch product price.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="rounded-md p-4 shadow dark:bg-gray-800">
      {/* Dealer & Zone Warnings */}
      {dealerConfirm && (
        <p className="rounded bg-red-100 text-center text-base text-red-500">
          Please select a dealer
        </p>
      )}
      {zoneConfirm && (
        <p className="rounded bg-red-100 text-center text-base text-red-500">
          Please select a zone
        </p>
      )}

      {/* Header */}
      <div className="flex justify-between">
        <h1 className="mb-4 text-lg font-bold">Stock Details</h1>
        <button onClick={fetchStockDetails} disabled={isLoading}>
          <ArrowPathIcon
            className={clsx("h-6 w-6 text-gray-400", {
              "animate-spin": isLoading,
            })}
          />
        </button>
      </div>

      {/* Stock Table */}
      <div className="scrollbar-thin max-h-[38rem] overflow-y-auto">
        {error ? (
          <div className="p-4 text-center text-red-500">{error}</div>
        ) : stockDetailsData.length === 0 ? (
          <div className="p-4 text-center">No stock data available</div>
        ) : (
          <table className="w-full table-auto">
            <thead className="sticky top-0">
              <tr className="bg-gray-200 dark:bg-gray-500/60">
                {headName.map((head, i) => (
                  <th key={i} className="p-2 text-left text-sm font-semibold">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-300 dark:divide-gray-600">
              {stockDetailsData.map((stock, index) => {
                const isSelected = addProducts.some(
                  (p) =>
                    p.batchNo === stock.batchNo &&
                    p.productname === stock.productname,
                );

                return (
                  <tr
                    key={`${stock.batchNo}-${stock.productId}`}
                    onClick={() => handleProductSelect(stock)}
                    className={clsx(
                      "cursor-pointer hover:bg-green-100 dark:hover:bg-green-500/30",
                      isSelected
                        ? "bg-green-100 dark:bg-green-500/30"
                        : stock.finalQty >= 1
                          ? "bg-white dark:bg-fuchsia-600/50"
                          : "bg-gray-50 dark:bg-neutral-700/70",
                    )}
                  >
                    <td className="p-2 text-xs">{stock.batchNo}</td>
                    <td className="p-2 text-xs">{stock.productname}</td>
                    <td className="p-2 text-xs text-amber-600">
                      {stock.closing}
                    </td>
                    <td className="p-2 text-xs">
                      {isSelected && (
                        <CheckIcon className="h-4 w-4 text-green-600" />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
