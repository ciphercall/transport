import React, { useEffect, useState, useCallback, useMemo } from "react";
import SlideInSidePanel from "@/components/ui/SlideInSidePanel.jsx";
import {
  ArrowPathIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import clsx from "clsx";
import { PencilSquareIcon } from "@heroicons/react/16/solid";

// Services
import ChicksSalesService from "@/services/ChicksSaleService.js";
import ChicksDeliveryService from "@/services/ChicksDeliveryService.js";
import { getCacheState } from "@/helpers/cacheState";
import { sectorLabel } from "@/services/SectorService.js";

// Service instances
const chicksSalesService = new ChicksSalesService();
const chicksDeliveryService = new ChicksDeliveryService();

const headData = [
  { label: "Sales Point", key: "salesPoint" },
  { label: "Dealer Name", key: "name" },
  { label: "Product Details", key: "product" },
  { label: "Status", key: "status" },
  { label: "Total Amount", key: "price" },
  { label: "", key: "action" },
];

// Cache for sales data
let salesDataCache = null;
let lastFetchTime = 0;
let cachedRevision = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export default function SidePanelSalesInfo({
  setAllEdit,
  setSelectedBookingDetails,
  checkoutLoading,
  resetForm,
  setAddProducts,
  allEdit,
  setSubDeliveries,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [salesData, setSalesData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dataFetched, setDataFetched] = useState(false);

  // Memoized filtered sales data
  const filteredSales = useMemo(() => {
    if (!searchTerm) return salesData;

    const search = searchTerm.toLowerCase();
    return salesData.filter((sale) => {
      return (
        sale.sector?.name?.toLowerCase().includes(search) ||
        sale.dealer?.tradeName?.toLowerCase().includes(search) ||
        sale.status?.toLowerCase().includes(search) ||
        sale.totalAmount?.toString().includes(search) ||
        sale.chicks_details?.some((chick) =>
          `${chick.invoiceName} ${chick.saleQty} ${chick.salePrice}`
            .toLowerCase()
            .includes(search),
        )
      );
    });
  }, [salesData, searchTerm]);

  // Fetch sales data only when panel opens
  const fetchSalesData = useCallback(async () => {
    const revision = getCacheState().revision;
    if (cachedRevision !== revision) {
      salesDataCache = null;
      lastFetchTime = 0;
      cachedRevision = revision;
    }
    // Use cache if available and not expired
    const now = Date.now();
    if (salesDataCache && now - lastFetchTime < CACHE_DURATION) {
      setSalesData(salesDataCache);
      setDataFetched(true);
      return;
    }

    setLoading(true);
    try {
      const data = await chicksSalesService.getAll();
      if (getCacheState().revision !== revision) return;
      salesDataCache = data.mergedData || [];
      lastFetchTime = Date.now();
      setSalesData(salesDataCache);
      setDataFetched(true);
    } catch (error) {
      console.error("Failed to fetch sales data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch data only when panel opens
  useEffect(() => {
    if (isOpen && !dataFetched) {
      fetchSalesData();
    }
  }, [isOpen, dataFetched, fetchSalesData]);

  // Handle checkout loading refresh
  useEffect(() => {
    if (checkoutLoading && isOpen) {
      // Invalidate cache and refetch when checkout completes
      salesDataCache = null;
      setDataFetched(false);
    }
  }, [checkoutLoading, isOpen]);

  useEffect(() => {
    const fetchSaleData = async () => {
      if (allEdit) {
        try {
          const saleData = await chicksDeliveryService.getSaleAccroding(
            allEdit.id,
          );

          let subDeliveriesToSet = [];
          if (Array.isArray(saleData)) {
            subDeliveriesToSet = saleData
              .filter((delivery) => delivery.receiverType === "sub")
              .map((delivery) => ({
                id: delivery.id,
                name: delivery.recName,
                phone: delivery.recPhone,
                address: delivery.dAddress,
                route: delivery.road?.id || "",
                receiverType: delivery.receiverType,
                products: (delivery.delivery_details || []).map((detail) => ({
                  productId: detail.product?.id,
                  productname:
                    detail.product?.productName || detail.invoiceName,
                  quantity: detail.sQty,
                  batchNo: detail.batchNo,
                })),
              }));
          }
          setSubDeliveries(subDeliveriesToSet);
        } catch (error) {
          console.error("Failed to fetch sale data:", error);
          setSubDeliveries([]);
        }
      } else {
        setSubDeliveries([]);
      }
    };

    if (allEdit) {
      fetchSaleData();
    }
  }, [allEdit, setSubDeliveries]);

  const handleSelect = (data) => {
    resetForm();
    setAddProducts([]);
    setSelectedBookingDetails(null);
    setAllEdit(data);
    setIsOpen(false);
  };

  const handleRefresh = () => {
    salesDataCache = null;
    setDataFetched(false);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  return (
    <SlideInSidePanel
      title="Sales Info"
      buttonClassName="top-1/3 -right-5"
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    >
      <div className="bg-accent top-1/4 mt-4 rounded-md shadow">
        <div className="flex items-center justify-between gap-2 p-4 text-amber-500 hover:cursor-pointer hover:text-amber-600">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">Sales Info</h1>
            <ArrowPathIcon
              onClick={handleRefresh}
              className={clsx(
                "h-10 w-10 cursor-pointer p-2",
                loading && "animate-spin",
              )}
            />
          </div>
          <div className="relative flex-1">
            <input
              className="w-full rounded-md border border-slate-300 px-2 py-1.5 pl-8 text-sm dark:border-slate-400 dark:bg-slate-800 dark:text-gray-200"
              placeholder="Search sales..."
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
            />
            <MagnifyingGlassIcon className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
          </div>
        </div>

        <div className="max-h-[calc(100vh-200px)] overflow-auto">
          <table className="w-full table-auto">
            <thead className="sticky top-0 z-10 bg-gray-400 dark:bg-gray-600">
              <tr>
                {headData.map((head, index) => (
                  <th
                    key={index}
                    className="p-2 text-left text-xs font-semibold"
                  >
                    {head.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-xs">
              {loading ? (
                <tr>
                  <td colSpan={headData.length} className="p-4 text-center">
                    <div className="flex items-center justify-center">
                      <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-amber-500"></div>
                      <span className="ml-2">Loading sales data...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={headData.length} className="p-4 text-center">
                    {searchTerm
                      ? "No matching sales found."
                      : "No sales data available."}
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale, index) => (
                  <tr
                    key={index}
                    className="border-b hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <td className="p-2">{sectorLabel(sale.sector, sale.sector?.name || "N/A")}</td>
                    <td className="p-2">{sale.dealer?.tradeName || "N/A"}</td>
                    <td className="p-2">
                      {sale.chicks_details?.map((chick, chickIndex) => (
                        <div className="flex gap-2" key={chickIndex}>
                          <p>
                            {chick.invoiceName} = ({chick.saleQty} x{" "}
                            {chick.salePrice})
                          </p>
                        </div>
                      )) || "No products"}
                    </td>
                    <td className="p-2">
                      <span
                        className={clsx(
                          "inline-flex items-center rounded-full px-2 py-1 text-xs font-medium",
                          sale.status === "pending"
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
                            : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
                        )}
                      >
                        {sale.status === "pending" ? "Pending" : "Completed"}
                      </span>
                    </td>
                    <td className="p-2 font-medium">
                      {sale.totalAmount || 0} /-
                    </td>
                    <td className="py-2 pr-4">
                      <PencilSquareIcon
                        onClick={() => handleSelect(sale)}
                        className="h-5 w-5 cursor-pointer hover:text-amber-600"
                        title="Edit sale"
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && filteredSales.length > 0 && (
          <div className="border-t p-2 text-xs text-gray-500 dark:text-gray-400">
            Showing {filteredSales.length} of {salesData.length} sales
            {searchTerm && ` matching "${searchTerm}"`}
          </div>
        )}
      </div>
    </SlideInSidePanel>
  );
}
