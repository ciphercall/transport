import React from "react";
import { useTranslation } from "react-i18next";

export default function Print({ data }) {
  const { t, i18n } = useTranslation();
  const isBangla = i18n.resolvedLanguage?.startsWith("bn");
  const locale = isBangla ? "bn-BD" : "en-US";
  if (!data) return null;

  const trip = data?.trip;

  return (
    <div className="text-sm text-gray-900">
      {/* Header */}
      <div className="mb-6 text-center">
        <h1 className="text-xl font-bold">{t("tripCustomerBills.expense_voucher")}</h1>
        <p>{t("tripCustomerBills.date")}: {data.date ? new Date(String(data.date).replace(" ", "T")).toLocaleDateString(locale) : "-"}</p>
      </div>

      {/* Trip Info */}
      <div className="mb-4 grid grid-cols-2 gap-4">
        <p>
          <strong>{t("tripCustomerBills.trip")}:</strong> {trip?.tripTitle}
        </p>
        <p>
          <strong>{t("tripCustomerBills.challan")}:</strong> {trip?.challanNumber}
        </p>
        <p>
          <strong>{t("tripCustomerBills.vehicle")}:</strong> {trip?.vehicleNo}
        </p>
        <p>
          <strong>{t("tripCustomerBills.trip_type")}:</strong> {data?.tripType}
        </p>
      </div>

      {/* Driver Info */}
      <div className="mb-4 grid grid-cols-2 gap-4">
        <p>
          <strong>{t("tripCustomerBills.driver")}:</strong> {trip?.driver?.employeeName}
        </p>
        <p>
          <strong>{t("tripCustomerBills.phone")}:</strong> {trip?.driver?.phone}
        </p>
        <p>
          <strong>{t("tripCustomerBills.helper")}:</strong> {trip?.helper?.employeeName}
        </p>
        <p>
          <strong>{t("tripCustomerBills.phone")}:</strong> {trip?.helper?.phone}
        </p>
      </div>

      {/* Customer Info */}
      <div className="mb-4 grid grid-cols-2 gap-4">
        <p>
          <strong>{t("tripCustomerBills.customer")}:</strong> {data?.customer?.tradeName}
        </p>
        <p>
          <strong>{t("tripCustomerBills.reference")}:</strong> {data?.referenceName}
        </p>
      </div>

      {/* Route */}
      <div className="mb-4">
        <p>
          <strong>{t("tripCustomerBills.route")}:</strong>{" "}
          {data?.loadPoints?.map((p) => isBangla ? p.area_name_bn || p.area_name_en : p.area_name_en || p.area_name_bn).join(", ")} →{" "}
          {data?.unloadPoints?.map((p) => isBangla ? p.area_name_bn || p.area_name_en : p.area_name_en || p.area_name_bn).join(", ")}
        </p>
      </div>

      {/* Expense Info */}
      <div className="mb-4 border-t pt-3">
        <p>
          <strong>{t("tripCustomerBills.ledger")}:</strong> {data?.accountLedgerName?.name}
        </p>
        <p>
          <strong>{t("tripCustomerBills.voucher_no")}:</strong> {data?.voucher_number}
        </p>
        <p>
          <strong>{t("tripCustomerBills.amount")}:</strong> {Number(data?.amount).toLocaleString(locale)} ৳
        </p>
        <p>
          <strong>{t("tripCustomerBills.status")}:</strong>{" "}
          <span className="capitalize">{t(`tripCustomerBills.${data?.status?.toLowerCase()}`, { defaultValue: data?.status })}</span>
        </p>
      </div>

      {/* Note */}
      {data?.note && (
        <div className="mb-4">
          <strong>{t("tripCustomerBills.note")}:</strong>
          <p>{data.note}</p>
        </div>
      )}

      {/* Footer */}
      <div className="my-10 grid grid-cols-3 gap-8 text-center">
        <div>
          <p className="border-t pt-2">{t("tripCustomerBills.prepared_by")}</p>
        </div>

        <div>
          <p className="border-t pt-2">{t("tripCustomerBills.approved_by")}</p>
        </div>

        <div>
          <p className="border-t pt-2">{t("tripCustomerBills.signature")}</p>
        </div>
      </div>
    </div>
  );
}
