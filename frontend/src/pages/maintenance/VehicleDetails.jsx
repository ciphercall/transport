import React, { useEffect, useState } from "react";
import { DataNotFound } from "@/components/DataNotFound.jsx";
import TVMaintenanceJobService from "@/services/TVMaintenanceJobService.js";
import { useTranslation } from "react-i18next";

export default function VehicleDetails({
  data,
  // productList,
  // setProductList,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "createMaintenance",
  });
  const [formData, setFormData] = useState({
    date: "",
  });
  const [productList, setProductList] = useState([]);

  console.log("data 44444", data);

  const fetchData = async () => {
    try {
      const svc = new TVMaintenanceJobService();

      const result = await Promise.all(
        data.details.map(async (item) => {
          const res = await svc.lastTenPartHistory({
            sector_id: data.sector_id,
            vehicle_id: data.vehicle_id,
            part_id: item.part_id,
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

  console.log("productList 1234", productList);

  const handleClick = (id) => {
    if (!id) return;
    window.open(`/maintenance-types/${id}`, "_blank");
  };
  return (
    <div className="rounded-lg border border-gray-500 shadow-md shadow-gray-500 dark:border-green-500">
      <div>
        <div className="to-black items-center rounded-t-lg bg-gradient-to-r from-gray-300 to-gray-400 p-4 text-gray-100 dark:from-teal-900 dark:via-green-800">
          <h6 className="text-lg font-semibold">
            {t("maintenance_products_details")}
          </h6>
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
              {productList.map((item) =>
                item.apiData?.map((history, index) => (
                  <div
                    key={index}
                    onClick={() => handleClick(history?.job?.id)}
                    className="flex cursor-pointer items-center justify-between rounded-md border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800"
                  >
                    {/* Product */}
                    <div className="flex flex-col">
                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        {item.part_name}
                      </span>

                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {t("vehicle")}:{" "}
                        {history?.vehicle?.tVehicleNo || t("not_available")} /{" "}
                        {t("job")}: {history?.job?.job_title}
                      </span>
                    </div>

                    {/* Dates */}
                    <div className="text-right text-xs text-gray-500 dark:text-gray-400">
                      <div>
                        {t("created")}:{" "}
                        {history?.created_at
                          ? new Date(history.created_at).toLocaleString()
                          : t("not_available")}
                      </div>

                      <div>
                        {t("updated")}:{" "}
                        {history?.updated_at
                          ? new Date(history.updated_at).toLocaleString()
                          : t("not_available")}
                      </div>
                    </div>
                  </div>
                )),
              )}
            </div>
          ) : (
            <DataNotFound />
          )}
        </div>
      </div>
    </div>
  );
}
