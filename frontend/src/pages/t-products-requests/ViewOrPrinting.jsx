import React from "react";
import BackButton from "@/components/ui/BackButton.jsx";
import PrintFooter from "@/components/printing/PrintFooter.jsx";
import { useTranslation } from "react-i18next";
import { sectorLabel } from "@/services/SectorService.js";

export const View = ({ data }) => {
  const { t, i18n } = useTranslation("translation", { keyPrefix: "productStoreRequestPage" });
  const safe = (v) => (v !== null && v !== undefined && v !== "" ? v : "-");

  return (
    <div className="space-y-6 p-6">
      <div className="mb-4 flex justify-between">
        <h1 className="text-xl font-semibold">{t("view.title")}</h1>
        <BackButton link="/product-store-request" />
      </div>

      {/* Request Info */}
      <div className="rounded-lg bg-green-600/10 p-6 shadow">
        <h2 className="mb-4 text-2xl font-bold text-green-800">
          Request No: {safe(data?.reqNo)}
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <p>
            <strong>{t("table.company")}:</strong> {safe((i18n.resolvedLanguage === "bn" ? data?.company?.nameBn : data?.company?.nameEn) || data?.company?.nameEn)}
          </p>

          <p>
            <strong>{t("table.sector")}:</strong>{" "}
            {/* `Name (code)` — sectorCode is read-only (HRM sync). */}
            {sectorLabel(data?.sector, "-")}
          </p>

          <p>
            <strong>{t("table.department")}:</strong> {safe(data?.department?.name)}
          </p>

          <p>
            <strong>{t("table.vehicle")}:</strong> {safe(data?.vehicle?.tVehicleNo)}
          </p>

          <p>
            <strong>{t("table.requestDate")}:</strong> {safe(data?.requestDate)}
          </p>

          <p>
            <strong>{t("table.neededBy")}:</strong> {safe(data?.neededByDate)}
          </p>

          <p>
            <strong>{t("view.sourceWarehouse")}:</strong> {safe(data?.srcWarehouse?.name)}
          </p>

          <p>
            <strong>{t("view.destinationWarehouse")}:</strong>{" "}
            {safe(data?.desWarehouse?.name)}
          </p>

          <p>
            <strong>{t("table.requestType")}:</strong> {safe(data?.requestType)}
          </p>

          <p>
            <strong>{t("table.priority")}:</strong> {safe(data?.priority)}
          </p>

          <p>
            <strong>{t("table.status")}:</strong>
            <span className="ml-2 rounded bg-yellow-100 px-2 py-1 capitalize text-yellow-800">
              {t(`statuses.${data?.status}`, { defaultValue: safe(data?.status) })}
            </span>
          </p>

          <p>
            <strong>{t("table.requestedBy")}:</strong> {safe(data?.requested_by)}
          </p>
        </div>

        <div className="mt-4">
          <strong>{t("view.purpose")}:</strong> {safe(data?.purpose)}
        </div>

        <div>
          <strong>{t("view.remarks")}:</strong> {safe(data?.remarks)}
        </div>
      </div>

      {/* Items Table */}
      {data?.details?.length > 0 && (
        <div className="rounded-lg bg-green-600/10 p-6 shadow">
          <h3 className="mb-4 text-lg font-semibold text-green-800">
            Request Items
          </h3>

          <div className="overflow-x-auto">
            <table className="min-w-full border text-sm">
              <thead className="bg-green-600/20">
                <tr>
                  <th className="border px-3 py-2">{t("details.product")}</th>
                  <th className="border px-3 py-2">{t("view.requestFor")}</th>
                  <th className="border px-3 py-2">{t("details.unit")}</th>
                  <th className="border px-3 py-2">{t("view.requestedQty")}</th>
                  <th className="border px-3 py-2">{t("view.approvedQty")}</th>
                  <th className="border px-3 py-2">{t("view.issuedQty")}</th>
                  <th className="border px-3 py-2">{t("details.unitCost")}</th>
                  <th className="border px-3 py-2">{t("view.totalCost")}</th>
                </tr>
              </thead>

              <tbody>
                {data.details.map((item) => {
                  const total =
                    (item.requestedQty || 0) * (item.estimatedUnitCost || 0);

                  return (
                    <tr key={item.id}>
                      <td className="border px-3 py-2">
                        {safe(item.product?.shortName)}
                      </td>

                      <td className="border px-3 py-2 capitalize">
                        {safe(item.requestForType)}
                      </td>

                      <td className="border px-3 py-2">
                        {safe(item.unit?.name)}
                      </td>

                      <td className="border px-3 py-2 text-right">
                        {safe(item.requestedQty)}
                      </td>

                      <td className="border px-3 py-2 text-right">
                        {safe(item.approvedQty)}
                      </td>

                      <td className="border px-3 py-2 text-right">
                        {safe(item.issuedQty)}
                      </td>

                      <td className="border px-3 py-2 text-right">
                        {safe(item.estimatedUnitCost)}
                      </td>

                      <td className="border px-3 py-2 text-right">{total}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export const Printing = ({ data }) => {
  const { t, i18n } = useTranslation("translation", { keyPrefix: "productStoreRequestPage" });
  const safe = (v) => v ?? "N/A";

  const totalQty = data.details?.reduce(
    (sum, item) => sum + Number(item.requestedQty || 0),
    0,
  );

  const totalValue = data.details?.reduce(
    (sum, item) =>
      sum +
      Number(item.requestedQty || 0) * Number(item.estimatedUnitCost || 0),
    0,
  );

  return (
    <div className="text-black p-6 text-sm print:p-0">
      <h2 className="mb-6 text-center text-lg font-bold uppercase">
        Store Request
      </h2>

      {/* Top Info */}

      <div className="mb-6 grid grid-cols-2 gap-y-2 border-b pb-4">
        <p>
          <strong>{t("view.requestNo")}:</strong> {safe(data.reqNo)}
        </p>

        <p>
          <strong>{t("table.status")}:</strong> {t(`statuses.${data.status}`, { defaultValue: safe(data.status) })}
        </p>

        <p>
          <strong>{t("table.company")}:</strong> {safe((i18n.resolvedLanguage === "bn" ? data.company?.nameBn : data.company?.nameEn) || data.company?.nameEn)}
        </p>

        <p>
          <strong>{t("table.sector")}:</strong>{" "}
          {/* `Name (code)` — sectorCode is read-only (HRM sync). */}
          {sectorLabel(data.sector, "N/A")}
        </p>

        <p>
          <strong>{t("table.department")}:</strong> {safe(data.department?.name)}
        </p>

        <p>
          <strong>{t("table.vehicle")}:</strong> {safe(data.vehicle?.tVehicleNo)}
        </p>

        <p>
          <strong>{t("table.requestDate")}:</strong> {safe(data.requestDate)}
        </p>

        <p>
          <strong>{t("table.neededBy")}:</strong> {safe(data.neededByDate)}
        </p>
      </div>

      {/* Items Table */}

      <table className="w-full border border-gray-400">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2">#</th>
            <th className="border p-2">{t("details.product")}</th>
            <th className="border p-2">{t("details.unit")}</th>
            <th className="border p-2 text-right">{t("view.qty")}</th>
            <th className="border p-2 text-right">{t("details.unitCost")}</th>
            <th className="border p-2 text-right">{t("details.total")}</th>
          </tr>
        </thead>

        <tbody>
          {data.details?.map((item, i) => {
            const total =
              (item.requestedQty || 0) * (item.estimatedUnitCost || 0);

            return (
              <tr key={item.id}>
                <td className="border p-2">{i + 1}</td>

                <td className="border p-2">{safe(item.product?.shortName)}</td>

                <td className="border p-2">{safe(item.unit?.name)}</td>

                <td className="border p-2 text-right">
                  {safe(item.requestedQty)}
                </td>

                <td className="border p-2 text-right">
                  {safe(item.estimatedUnitCost)}
                </td>

                <td className="border p-2 text-right">{total}</td>
              </tr>
            );
          })}

          {/* TOTAL */}

          <tr className="font-bold">
            <td colSpan="3" className="border p-2 text-right">
              Total
            </td>

            <td className="border p-2 text-right">{totalQty}</td>

            <td></td>

            <td className="border p-2 text-right">{totalValue}</td>
          </tr>
        </tbody>
      </table>

      <PrintFooter
        title={[t("view.preparedBy"), t("view.approvedBy"), t("view.deliveredBy"), t("view.receivedBy")]}
        className="grid-cols-4"
      />
    </div>
  );
};
