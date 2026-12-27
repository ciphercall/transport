import BackButton from "@/components/ui/BackButton.jsx";
import { formatDate } from "@/utils/date.js";
import { useTranslation } from "react-i18next";

export const View = ({ data }) => {
  const { t } = useTranslation();
  const safe = (value) =>
    value !== null && value !== undefined && value !== ""
      ? value
      : t("kmplPage.notAvailable");

  return (
    <div className="p-6">
      <div className="mb-4 flex justify-between">
        <h1 className="text-xl font-semibold">{t("kmplPage.detailsTitle")}</h1>
        <BackButton link="/kmpl-info" />
      </div>

      <div className="space-y-6 rounded-lg bg-green-500/20 p-5 shadow">
        {/* Basic Information */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">{t("kmplPage.company")}</p>
            <p className="text-lg font-medium">{safe(data?.company?.nameEn)}</p>
          </div>

          <div>
            <p className="text-sm text-gray-200">{t("kmplPage.vehicle")}</p>
            <p className="text-lg font-medium">
              {safe(data?.vehicle?.tVehicleNo)}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">{t("kmplPage.employee")}</p>
            <p className="text-lg font-medium">
              {safe(data?.employee?.employeeName)}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">{t("kmplPage.recordDate")}</p>
            <p className="text-lg font-medium">
              {/* {data?.record_date
                ? new Date(data.record_date).toLocaleDateString()
                : "N/A"} */}
              {formatDate(data.record_date) || "-"}
            </p>
          </div>
        </div>

        {/* Remarks */}
        <div>
          <p className="text-sm text-gray-500">{t("kmplPage.remarks")}</p>
          <p className="text-gray-700">{safe(data?.remarks)}</p>
        </div>

        {/* Status */}
        <div>
          <p className="text-sm text-gray-500">{t("kmplPage.status")}</p>
          <p className="font-medium capitalize">
            {t("kmplPage." + data?.status, {
              defaultValue: safe(data?.status),
            })}
          </p>
        </div>

        {/* Created By */}
        <div>
          <p className="text-sm text-gray-500">{t("kmplPage.createdBy")}</p>
          <p className="font-medium">{safe(data?.cr_by)}</p>
        </div>

        {/* Details Table */}
        <div>
          <p className="mb-2 text-sm font-semibold text-gray-700">
            {t("kmplPage.fuelTypeDetails")}
          </p>

          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-200 text-sm">
              <thead className="bg-green-500/50 text-gray-700 dark:bg-gray-100">
                <tr>
                  <th className="border p-2 text-left">
                    {t("kmplPage.fuelType")}
                  </th>
                  <th className="border p-2 text-left">
                    {t("kmplPage.standardKmpl")}
                  </th>
                  <th className="border p-2 text-left">
                    {t("kmplPage.active")}
                  </th>
                  <th className="border p-2 text-left">
                    {t("kmplPage.createdAt")}
                  </th>
                </tr>
              </thead>

              <tbody>
                {data?.details?.length > 0 ? (
                  data.details.map((item) => (
                    <tr key={item.id}>
                      <td className="border p-2">
                        {t("kmplPage." + item.fuel_type, {
                          defaultValue: safe(item.fuel_type),
                        })}
                      </td>
                      <td className="border p-2">{safe(item.standard_kmpl)}</td>
                      <td className="border p-2">
                        {item.is_active ? (
                          <span className="font-semibold text-green-600">
                            {t("kmplPage.yes")}
                          </span>
                        ) : (
                          <span className="font-semibold text-red-600">
                            {t("kmplPage.no")}
                          </span>
                        )}
                      </td>
                      <td className="border p-2">
                        {item.created_at
                          ? new Date(item.created_at).toLocaleString()
                          : "N/A"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      className="border p-2 text-center text-gray-500"
                      colSpan="4"
                    >
                      {t("kmplPage.noFuelDetails")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Printing = ({ data }) => {
  const { t } = useTranslation();
  const safe = (value) =>
    value !== null && value !== undefined && value !== ""
      ? value
      : t("kmplPage.notAvailable");

  return (
    <div>
      <h2 className="mb-3 text-center text-xl font-bold">
        {t("kmplPage.fuelInfo")}
      </h2>

      {data.details?.map((item, index) => (
        <table
          key={index}
          className="mb-4 w-full border-collapse border border-gray-400"
        >
          <tbody>
            <tr>
              <th className="border p-2 text-left">{t("kmplPage.fuelType")}</th>
              <td className="border p-2">
                {t("kmplPage." + item.fuel_type, {
                  defaultValue: safe(item.fuel_type),
                })}
              </td>
            </tr>
            <tr>
              <th className="border p-2 text-left">
                {t("kmplPage.standardKmpl")}
              </th>
              <td className="border p-2">{safe(item.standard_kmpl)}</td>
            </tr>
            <tr>
              <th className="border p-2 text-left">{t("kmplPage.remarks")}</th>
              <td className="border p-2">{safe(item.kmplSet?.remarks)}</td>
            </tr>
          </tbody>
        </table>
      ))}

      <p className="font-bold">{t("kmplPage.relatedInformation")}</p>
      <table className="mb-4 w-full border-collapse border border-gray-400">
        <tbody>
          <tr>
            <th className="border p-2 text-left">{t("kmplPage.company")}</th>
            <td className="border p-2">{safe(data.company?.nameEn)}</td>
          </tr>
          <tr>
            <th className="border p-2 text-left">{t("kmplPage.vehicle")}</th>
            <td className="border p-2">{safe(data.vehicle?.tVehicleNo)}</td>
          </tr>
          <tr>
            <th className="border p-2 text-left">{t("kmplPage.employee")}</th>
            <td className="border p-2">{safe(data.employee?.employeeName)}</td>
          </tr>
          <tr>
            <th className="border p-2 text-left">{t("kmplPage.remarks")}</th>
            <td className="border p-2">{safe(data.remarks)}</td>
          </tr>
          <tr>
            <th className="border p-2 text-left">{t("kmplPage.status")}</th>
            <td className="border p-2">
              {t("kmplPage." + data.status, {
                defaultValue: safe(data.status),
              })}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};
