import React from "react";
import BackButton from "@/components/ui/BackButton.jsx";
import PrintFooter from "@/components/printing/PrintFooter.jsx";
import { useTranslation } from "react-i18next";

const useMaintenanceTranslation = () =>
  useTranslation("translation", { keyPrefix: "maintenanceList" });

const translatedStatus = (t, value) =>
  t(
    `status_${String(value || "")
      .toLowerCase()
      .replaceAll(" ", "_")}`,
    {
      defaultValue: value || "-",
    },
  );

const formatDate = (value, language) => {
  if (!value) return "-";
  const date = new Date(String(value).replace(" ", "T"));
  return Number.isNaN(date.getTime())
    ? "-"
    : date.toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB");
};

export const View = ({ data }) => {
  const { t, i18n } = useMaintenanceTranslation();
  const safe = (value) =>
    value !== null && value !== undefined && value !== "" ? value : "-";

  console.log(data);

  return (
    <div className="space-y-6 p-6">
      <div className="mb-4 flex justify-between">
        <h1 className="text-xl font-semibold">{t("job_details")}</h1>
        <BackButton link="/maintenance-types" />
      </div>
      {/* Job Summary */}
      <div className="rounded-lg bg-green-600/10 p-6 shadow">
        <h2 className="mb-4 text-2xl font-bold text-green-800">
          {safe(data?.job_no)} - {safe(data?.job_title)}
        </h2>

        <div className="grid grid-cols-1 gap-4 text-gray-700 dark:text-gray-100 md:grid-cols-2">
          <div>
            <p>
              <strong>{t("date")}:</strong>{" "}
              {formatDate(data.job_date, i18n.language)}
            </p>
            <p>
              <strong>{t("vehicle")}:</strong> {safe(data?.vehicle?.tVehicleNo)}
            </p>

            <p>
              <strong>{t("workshop")}:</strong>{" "}
              {safe(data?.workshop?.workshop_name)}
            </p>
            <p>
              {/* <strong>Issue Type:</strong> {safe(data?.issue_type)} */}
              <strong>{t("issue_type")}:</strong>{" "}
              {safe(
                data?.issueType?.map((e) => `${e.name} [${e.code}]`).join(", "),
              )}
            </p>
            <p>
              <strong>{t("created_by")}:</strong> {safe(data?.cr_by)}
            </p>
          </div>

          <div>
            <p>
              <strong>{t("performed_by")}:</strong> {safe(data?.performed_by)}
            </p>
            <p>
              <strong>{t("odometer")}:</strong> {safe(data.maintenanceOdometer)}
            </p>
            <p>
              <strong>{t("job_type")}:</strong> {safe(data?.job_type)}
            </p>
            <p>
              <strong>{t("status")}:</strong>{" "}
              <span
                className={`rounded-full px-3 py-1 font-semibold ${
                  data?.status === "open"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-green-100 text-green-800"
                }`}
              >
                {translatedStatus(t, data?.status)}
              </span>
            </p>
            <p>
              <strong>{t("description")}:</strong> {safe(data?.job_description)}
            </p>
            <p>
              <strong>{t("approved_by")}:</strong> {safe(data?.app_by)}
            </p>
          </div>
        </div>
      </div>

      {/* Costs Summary */}
      <div className="rounded-lg bg-green-600/10 p-6 shadow">
        <h3 className="mb-3 text-lg font-semibold text-green-800">
          {t("costs")}
        </h3>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          <p>
            <strong>{t("service_cost")}:</strong> {safe(data?.labor_cost)}
          </p>
          <p>
            <strong>{t("parts_cost")}:</strong> {safe(data?.parts_cost)}
          </p>
          <p>
            <strong>{t("other_cost")}:</strong> {safe(data?.other_cost)}
          </p>
          <p>
            <strong>{t("discount")}:</strong> {safe(data?.discount)}
          </p>
          <p>
            <strong>{t("tax")}:</strong> {safe(data?.tax)}
          </p>

          <p className="col-span-2 md:col-span-5">
            <strong>{t("grand_total")}:</strong> {safe(data?.grand_total)}
          </p>
        </div>
      </div>

      {/* Parts Details */}
      {data?.details?.length > 0 && (
        <div className="rounded-lg bg-green-600/10 p-6 shadow">
          <h3 className="mb-4 text-lg font-semibold text-green-800">
            {t("parts_details")}
          </h3>

          <div className="overflow-x-auto">
            <table className="min-w-full border text-sm">
              <thead className="bg-green-600/20 text-green-800">
                <tr>
                  <th className="border px-3 py-2">{t("part_name")}</th>
                  <th className="border px-3 py-2">{t("type")}</th>
                  <th className="border px-3 py-2">{t("unit")}</th>
                  <th className="border px-3 py-2">{t("quantity")}</th>
                  <th className="border px-3 py-2">{t("batch_no")}</th>
                  <th className="border px-3 py-2">{t("unit_price")}</th>
                  <th className="border px-3 py-2">{t("total_price")}</th>
                  <th className="border px-3 py-2">{t("source")}</th>
                  <th className="border px-3 py-2">{t("warranty")}</th>
                  <th className="border px-3 py-2">{t("remarks")}</th>
                </tr>
              </thead>

              <tbody>
                {data.details.map((part) => (
                  <tr key={part.id} className="hover:bg-green-600/10">
                    <td className="px-3 py-2">
                      {part?.part_name}
                      {!!part?.serial_no?.length && (
                        <span className="dark:text-slate-300">
                          {" "}
                          [
                          {Array.isArray(part?.serial_no)
                            ? part?.serial_no.join(", ")
                            : part?.serial_no}
                          ]
                        </span>
                      )}
                    </td>
                    <td className="border px-3 py-2">{safe(part.part_type)}</td>
                    <td className="border px-3 py-2">{safe(part.unit)}</td>
                    <td className="border px-3 py-2">{safe(part.quantity)}</td>
                    <td className="border px-3 py-2">{safe(part.batch_no)}</td>
                    <td className="border px-3 py-2">
                      {safe(part.unit_price)}
                    </td>
                    <td className="border px-3 py-2">
                      {safe(part.total_price)}
                    </td>
                    <td className="border px-3 py-2">{safe(part.source)}</td>
                    <td className="border px-3 py-2">
                      {part.is_warranty ? t("yes") : t("no_value")}
                    </td>
                    <td className="border px-3 py-2">{safe(part.remarks)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export const Printing = ({ data }) => {
  const { t, i18n } = useMaintenanceTranslation();
  const safe = (value) =>
    value !== null && value !== undefined && value !== "" ? value : "N/A";

  const partsTotal = Array.isArray(data.details)
    ? data.details.reduce((sum, item) => sum + Number(item.total_price || 0), 0)
    : 0;

  const grandTotal =
    Number(data?.labor_cost || 0) +
    partsTotal +
    Number(data?.other_cost || 0) -
    Number(data?.discount || 0) +
    Number(data?.tax || 0);

  return (
    <div className="text-black p-6 text-sm print:p-0">
      {/* TITLE */}
      <h2 className="mb-6 text-center text-lg font-bold uppercase">
        {t("maintenance_details")}
      </h2>

      {/* ========================= */}
      {/* JOB INFO (TOP – NO TABLE) */}
      {/* ========================= */}
      <div className="mb-6 grid grid-cols-2 gap-x-8 gap-y-2 border-b pb-4">
        <p>
          <strong>{t("date")}:</strong>{" "}
          {formatDate(data.job_date, i18n.language)}
        </p>
        <p>
          <span className="font-semibold">{t("job_no")}:</span>{" "}
          {safe(data.job_no)}
        </p>
        <p>
          <span className="font-semibold">{t("job_title")}:</span>{" "}
          {safe(data.job_title)}
        </p>

        <p>
          <span className="font-semibold">{t("vehicle")}:</span>{" "}
          {safe(data.vehicle?.tVehicleNo)}
        </p>
        <p>
          {/* <span className="font-semibold">Odometer: </span>{" "}
          {safe(data.maintenanceOdometer)} */}
          <span className="font-semibold">
            {t("odometer")}:
            {safe(
              data?.maintenanceOdometer
                ? Number(data.maintenanceOdometer).toLocaleString()
                : null,
            )}
          </span>{" "}
        </p>
        <p>
          <span className="font-semibold">{t("workshop")}:</span>{" "}
          {safe(data.workshop?.workshop_name)}
        </p>

        <p>
          <span className="font-semibold">{t("issue_type")}:</span>{" "}
          {safe(
            data?.issueType?.map((e) => `${e.name} [${e.code}]`).join(", "),
          )}
        </p>
        <p>
          <span className="font-semibold">{t("created_by")}:</span>{" "}
          {safe(data?.cr_by)}
        </p>
        <p>
          <span className="font-semibold">{t("approved_by")}:</span>{" "}
          {safe(data?.app_by)}
        </p>
        <p>
          <span className="font-semibold">{t("status")}:</span>{" "}
          <span className="capitalize">{translatedStatus(t, data.status)}</span>
        </p>
      </div>

      {/* ========================= */}
      {/* PARTS DETAILS (ONE TABLE) */}
      {/* ========================= */}
      <div className="mb-6">
        <p className="mb-2 font-bold">{t("parts_details")}</p>

        <table className="w-full border-collapse border border-gray-400">
          <thead>
            <tr className="bg-gray-100 print:bg-transparent">
              <th className="border p-2 text-left">#</th>
              <th className="border p-2 text-left">{t("part_name")}</th>
              <th className="border p-2 text-left">{t("unit")}</th>
              <th className="border p-2 text-right">{t("quantity_short")}</th>
              <th className="border p-2 text-left">{t("batch_no")}</th>
              <th className="border p-2 text-right">{t("unit_price")}</th>
              <th className="border p-2 text-right">{t("total")}</th>
              <th className="border p-2 text-left">{t("remarks")}</th>
            </tr>
          </thead>

          <tbody>
            {data.details?.map((item, index) => (
              <tr key={index}>
                <td className="border p-2">{index + 1}</td>
                <td className="px-2 py-2">
                  {item.part_name}
                  {!!item.serial_no?.length && (
                    <p className="text-xs">
                      {" "}
                      [
                      {Array.isArray(item.serial_no)
                        ? item.serial_no.join(", ")
                        : item.serial_no}
                      ]
                    </p>
                  )}
                </td>
                <td className="border p-2">{safe(item.unit)}</td>
                <td className="border p-2 text-right">{safe(item.quantity)}</td>
                <td className="border p-2">
                  {Array.isArray(item.batch_no)
                    ? item.batch_no.join(", ")
                    : safe(item.batch_no)}
                </td>
                <td className="border p-2 text-right">
                  {safe(item.unit_price)}
                </td>
                <td className="border p-2 text-right">
                  {safe(item.total_price)}
                </td>
                <td className="border p-2">{safe(item.remarks)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ========================= */}
      {/* COST SUMMARY (BOTTOM) */}
      {/* ========================= */}
      <div className="mt-6 flex justify-end">
        <div className="w-full max-w-sm space-y-2 border-t pt-4">
          <div className="flex justify-between">
            <span>{t("parts_cost")}</span>
            <span>{partsTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>{t("service_cost")}</span>
            <span>{safe(data?.labor_cost)}</span>
          </div>
          <div className="flex justify-between">
            <span>{t("other_cost")}</span>
            <span>{safe(data?.other_cost)}</span>
          </div>
          <div className="flex justify-between">
            <span>{t("discount")}</span>
            <span>{safe(data?.discount)}</span>
          </div>
          <div className="flex justify-between">
            <span>{t("tax")}</span>
            <span>{safe(data?.tax)}</span>
          </div>

          <div className="flex justify-between border-t pt-2 font-bold">
            <span>{t("grand_total")}</span>
            <span>{grandTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <PrintFooter
        className="grid-cols-4"
        title={[
          t("prepared_by"),
          t("approved_by"),
          t("delivered_by"),
          t("received_by"),
        ]}
      />
    </div>
  );
};
