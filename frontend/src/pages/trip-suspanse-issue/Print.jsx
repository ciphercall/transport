import React from "react";
import { formatDate } from "@/utils/date.js";

export default function Print({ data }) {
  if (!data) return null;

  return (
    <div className="p-6 text-sm text-gray-900">
      {/* Header */}
      <div className="mb-6 text-center">
        <h1 className="text-xl font-bold">Trip Suspense Voucher</h1>
        <p>Date: {formatDate(data.issue_date) || "-"}</p>
      </div>

      {/* Basic Info */}
      <div className="mb-4 grid grid-cols-2 gap-4">
        <p>
          <strong>Voucher No:</strong> {data?.voucher_number}
        </p>
        <p>
          <strong>Status:</strong>{" "}
          <span className="capitalize">{data?.status}</span>
        </p>
        <p>
          <strong>Created At:</strong>
          {formatDate(data.created_at) || "-"}
        </p>
        <p>
          <strong>Purpose:</strong> {data?.purpose}
        </p>
      </div>

      {/* Trip Info */}
      <div className="mb-4 grid grid-cols-2 gap-4 border-t pt-3">
        <p>
          <strong>Trip:</strong> {data?.trip?.tripTitle}
        </p>
        <p>
          <strong>Vehicle:</strong> {data?.vehicle?.tVehicleNo}
        </p>
      </div>

      {/* Employee Info */}
      <div className="mb-4 grid grid-cols-2 gap-4 border-t pt-3">
        <p>
          <strong>Employee:</strong> {data?.employee?.employeeName}
        </p>
        <p>
          <strong>Employee ID:</strong> {data?.employee?.employeeId}
        </p>
      </div>

      {/* Payment Info */}
      <div className="mb-4 border-t pt-3">
        <p>
          <strong>Payment Method:</strong> {data?.payment_method}
        </p>
        <p>
          <strong>Bank:</strong> {data?.bank?.name}
        </p>
        <p>
          <strong>Account No:</strong> {data?.bank?.accountNo}
        </p>
        <p>
          <strong>Ledger:</strong> {data?.accountLedgerName?.name || "—"}
        </p>
      </div>

      {/* Amount */}
      <div className="mb-4 border-t pt-3">
        <p className="text-lg font-semibold">
          <strong>Advance Amount:</strong>{" "}
          {Number(data?.advance_amount || 0).toLocaleString()} ৳
        </p>
      </div>

      {/* Footer */}
      <div className="mt-10 grid grid-cols-3 gap-8 text-center">
        <div>
          <p className="border-t pt-2">Prepared By</p>
          <p>{data?.cr_by}</p>
        </div>

        <div>
          <p className="border-t pt-2">Approved By</p>
          <p>{data?.app_by}</p>
        </div>

        <div>
          <p className="border-t pt-2">Signature</p>
        </div>
      </div>
    </div>
  );
}
