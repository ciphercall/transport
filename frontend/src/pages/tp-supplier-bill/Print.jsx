import React from "react";
import { useTranslation } from "react-i18next";

export default function Print({ data }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage?.startsWith("bn") ? "bn-BD" : "en-US";
  if (!data) return null;

  const trip = data?.trip;

  return (
    <div className="p-6 text-sm text-gray-900 print:p-2">
      {/* Header */}
      <div className="mb-6 text-center">
        <h1 className="text-xl font-bold">{t("tripSupplierBills.expense_voucher")}</h1>
        <p>
          {t("tripSupplierBills.date")}: {data.date
            ? new Date(String(data.date).replace(" ", "T")).toLocaleDateString(locale)
            : "-"}
        </p>
      </div>

      {/* Trip Info */}
      <div className="mb-4 grid grid-cols-2 gap-4">
        <p>
          <strong>{t("tripSupplierBills.trip")}:</strong> {trip?.tripTitle}
        </p>
        <p>
          <strong>{t("tripSupplierBills.challan")}:</strong> {trip?.challanNumber}
        </p>
        <p>
          <strong>{t("tripSupplierBills.vehicle")}:</strong> {trip?.vehicleNo}
        </p>
        <p>
          <strong>{t("tripSupplierBills.arrangement")}:</strong> {trip?.vehicleArrangement}
        </p>
      </div>

      {/* Driver Info */}
      <div className="mb-4 grid grid-cols-2 gap-4">
        <p>
          <strong>{t("tripSupplierBills.driver")}:</strong> {trip?.driver?.employeeName}
        </p>
        <p>
          <strong>{t("tripSupplierBills.phone")}:</strong> {trip?.driver?.phone}
        </p>
        <p>
          <strong>{t("tripSupplierBills.helper")}:</strong> {trip?.helper?.employeeName}
        </p>
        <p>
          <strong>{t("tripSupplierBills.phone")}:</strong> {trip?.helper?.phone}
        </p>
      </div>

      {/* Supplier Info */}
      <div className="mb-4 grid grid-cols-2 gap-4">
        <p>
          <strong>{t("tripSupplierBills.supplier")}:</strong> {data?.supplier?.tradeName}
        </p>
        <p>
          <strong>{t("tripSupplierBills.ledger")}:</strong> {data?.accountLedgerName?.name}
        </p>
      </div>

      {/* Expense Info */}
      <div className="mb-4 border-t pt-3">
        <p>
          <strong>{t("tripSupplierBills.voucher_no")}:</strong> {data?.voucher_number}
        </p>
        <p>
          <strong>{t("tripSupplierBills.amount")}:</strong> {Number(data?.amount || 0).toLocaleString(locale)}{" "}
          ৳
        </p>
        <p>
          <strong>{t("tripSupplierBills.status")}:</strong>{" "}
          <span className="capitalize">{t(`tripSupplierBills.${data?.status?.toLowerCase()}`, { defaultValue: data?.status })}</span>
        </p>
      </div>

      {/* Note */}
      {data?.note && (
        <div className="mb-4">
          <strong>{t("tripSupplierBills.note")}:</strong>
          <p>{data.note}</p>
        </div>
      )}

      {/* Footer */}
      <div className="mt-12 grid grid-cols-3 gap-10 text-center">
        <div>
          <p className="border-t pt-2">{t("tripSupplierBills.prepared_by")}</p>
        </div>

        <div>
          <p className="border-t pt-2">{t("tripSupplierBills.approved_by")}</p>
        </div>

        <div>
          <p className="border-t pt-2">{t("tripSupplierBills.signature")}</p>
        </div>
      </div>
    </div>
  );
}
