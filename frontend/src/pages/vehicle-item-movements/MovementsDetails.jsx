import React, { useEffect, useState } from "react";
import { DataNotFound } from "@/components/DataNotFound.jsx";
import VehicleItemMovementsService from "@/services/VehicleItemMovementsService.js";
import { useTranslation } from "react-i18next";

export default function MovementsDetails({
  data,
  productList,
  setProductList,
}) {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "createMovementsPage",
  });
  const [formData, setFormData] = useState({
    date: "",
  });
  // const [productList, setProductList] = useState([]);

  const fetchData = async () => {
    try {
      const svc = new VehicleItemMovementsService();

      const result = await Promise.all(
        data.details.map(async (item) => {
          const res = await svc.lastTenHistory({
            vehicle_id: data.from_vehicle_id,
            product_id: item.part_id,
          });

          return {
            ...item,
            apiData: res,
          };
        }),
      );

      setProductList(result);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (data?.details?.length) {
      fetchData();
    }
  }, [data?.details]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  return (
    <div className="rounded-lg border border-gray-500 shadow-md shadow-gray-500 dark:border-green-500">
      <div className="">
        <div className="to-black items-center rounded-t-lg bg-gradient-to-r from-gray-300 to-gray-400 p-4 text-gray-100 dark:from-teal-900 dark:via-green-800">
          <h6 className="text-lg font-semibold">{t("movement_details")}</h6>
          {/*<DatePickerField*/}
          {/*  id="date"*/}
          {/*  name="date"*/}
          {/*  value={formData.date}*/}
          {/*  onChange={handleChange}*/}
          {/*  placeholder="Select Date"*/}
          {/*/>*/}
        </div>

        <div className="p-2">
          {productList?.length > 0 ? (
            <div className="grid gap-2">
              {productList?.map((item, index) => {
                const stock = item.stockList?.[0];

                return (
                  <div
                    key={index}
                    className="flex items-center justify-between rounded-md border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm dark:border-gray-700 dark:bg-gray-900"
                  >
                    {/* Product */}
                    <div className="flex flex-col">
                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        {item.part_name}
                      </span>

                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {t("vehicle")}: {stock?.vehicle?.tVehicleNo || "N/A"}
                      </span>
                    </div>

                    {/* Dates */}
                    <div className="text-right text-xs text-gray-500 dark:text-gray-400">
                      <div>
                        {t("created")}:{" "}
                        {stock?.created_at
                          ? new Date(stock.created_at).toLocaleString(
                              i18n.language === "bn" ? "bn-BD" : "en-US",
                            )
                          : "N/A"}
                      </div>

                      <div>
                        {t("updated")}:{" "}
                        {stock?.updated_at
                          ? new Date(stock.updated_at).toLocaleString(
                              i18n.language === "bn" ? "bn-BD" : "en-US",
                            )
                          : "N/A"}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <DataNotFound />
          )}
        </div>
      </div>
    </div>
  );
}
