import React, { useEffect, useState } from "react";
import FuelIssueService from "@/services/FuelIssueService.js";
import { DataNotFound } from "@/components/DataNotFound.jsx";
import { useTranslation } from "react-i18next";
import { sectorLabel } from "@/services/SectorService.js";

export default function FuelDetails({ data }) {
  const { t, i18n } = useTranslation();
  const [fuelData, setFuelData] = useState([]);

  // =========================================================================
  // Fetch Data
  // =========================================================================
  const fetchData = async () => {
    try {
      const svc = new FuelIssueService();
      const res = await svc.lastFiveByVehicle(data.vehicle_id);

      setFuelData(res);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [data.vehicle_id]);

  return (
    <div className="rounded-lg border border-gray-500 shadow-md shadow-gray-500 dark:border-green-500">
      <div>
        <div className="to-black grid grid-cols-2 items-center rounded-t-lg bg-gradient-to-r from-gray-300 to-gray-400 p-4 text-gray-100 dark:from-teal-900 dark:via-green-800">
          <h6 className="text-lg font-semibold">
            {t("fuelIssuePage.vehicle_fuel_details")}
          </h6>
        </div>

        <div>
          <div className="grid gap-2 p-2">
            {fuelData && fuelData.length > 0 ? (
              fuelData.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-md border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm dark:border-gray-700 dark:bg-gray-900"
                >
                  {/* Left */}
                  <div className="flex flex-col">
                    <span className="font-semibold text-gray-800 dark:text-gray-200">
                      {item.vehicle?.tVehicleNo}-{sectorLabel(item.sector, "-")}
                    </span>

                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {item.product?.productName || item.fuel?.fuel_name} •{" "}
                      {t("fuelIssuePage.qty")} {item.quantity}
                    </span>
                  </div>

                  {/* Middle */}
                  <div className="text-right text-xs text-gray-500 dark:text-gray-400">
                    <div>
                      {new Date(item.issue_date).toLocaleDateString(
                        i18n.resolvedLanguage === "bn" ? "bn-BD" : "en-GB",
                      )}
                    </div>
                    <div>
                      {new Date(item.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>

                  {/* Right */}
                  <div className="text-right">
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      ৳ {item.unit_price}
                    </div>
                    <div className="font-semibold text-green-600">
                      ৳ {item.total_cost}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <DataNotFound />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
