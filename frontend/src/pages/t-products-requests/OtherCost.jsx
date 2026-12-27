import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useGlobalStore } from "@/store/globalStore.js";
import TStoreRequestService from "@/services/TStoreRequestService.js";
import { useTranslation } from "react-i18next";

const tStoreRequestService = new TStoreRequestService();

export default function OtherCost({
  formData,
  setFormData,
  setProductType,
  setProductList,
  clickedJobIds,
}) {
  const { t } = useTranslation("translation", { keyPrefix: "productStoreRequestPage.create" });
  const clearReqIds = useGlobalStore((state) => state.clearReqIds);

  const [taxPercent, setTaxPercent] = useState(formData.tax || "");

  /* ---------------------------
     Calculate totals
  ----------------------------*/

  const totalRequestedQty =
    formData.details?.reduce(
      (sum, item) => sum + Number(item.requested_qty || 0),
      0,
    ) || 0;

  const estimatedValue =
    formData.details?.reduce(
      (sum, item) =>
        sum +
        Number(item.requested_qty || 0) * Number(item.estimated_unit_cost || 0),
      0,
    ) || 0;

  /* ---------------------------
     Sync calculated values
  ----------------------------*/

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      total_requested_qty: totalRequestedQty,
      estimated_value: estimatedValue,
    }));
  }, [formData.details]);

  /* ---------------------------
     Handle Submit
  ----------------------------*/

  const handleSubmit = async () => {
    try {
      if (clickedJobIds) {
        await tStoreRequestService.update(clickedJobIds, formData);
        toast.success(t("messages.updated"));
      } else {
        await tStoreRequestService.create(formData);
        toast.success(t("messages.created"));
      }

      handleReset();
    } catch (error) {
      console.error(error);
      toast.error(t("messages.saveError"));
    }
  };

  /* ---------------------------
     Reset
  ----------------------------*/

  const handleReset = () => {
    const newRow = {
      product_id: "",
      unit_id: "",
      request_for_type: "",
      store_request_id: "",
      requested_qty: "",
      approved_qty: "",
      issued_qty: "",
      received_qty: "",
      pending_qty: "",
      reserved_qty: "",
      estimated_unit_cost: "",
    };

    setFormData({
      maintenance_request_id: "",
      workshop_id: "",
      vehicle_id: "",
      job_date: "",
      product_type: "",
      job_title: "",
      job_description: "",
      job_type: "",
      labor_cost: "",
      parts_cost: "",
      other_cost: "",
      discount: "",
      tax: "",
      issue_type: "",
      mechanic_id: "",
      performed_by: "",
      grand_total: "",
      sector_id: "",
      rejection_reason: "",
      total_requested_qty: "",
      estimated_value: "",
      details: [newRow],
    });

    setTaxPercent("");
    setProductType("");
    setProductList([]);
    clearReqIds();
  };

  return (
    <div className="rounded-lg border border-emerald-600 p-5 shadow-sm dark:bg-emerald-950/30">
      <h3 className="mb-4 text-lg font-semibold text-emerald-400">
        {t("summary")}
      </h3>

      <div className="grid grid-cols-2 gap-4">
        {/* Total Qty */}
        <div>
          <label className="text-sm capitalize text-gray-700 dark:text-gray-300">
            {t("fields.totalQty")}
          </label>

          <input
            type="number"
            className="w-full rounded border border-emerald-700/50 bg-emerald-400/50 px-2 py-1 text-gray-900 dark:text-gray-100"
            value={totalRequestedQty}
            disabled
          />
        </div>

        {/* Estimated Value */}
        <div>
          <label className="text-sm capitalize text-gray-700 dark:text-gray-300">
            {t("fields.estimatedValue")}
          </label>

          <input
            type="number"
            className="w-full rounded border border-emerald-700/50 bg-emerald-400/50 px-2 py-1 text-gray-900 dark:text-gray-100"
            value={estimatedValue}
            disabled
          />
        </div>

        {/* Rejection Reason */}
        <div className="col-span-2">
          <label className="text-sm capitalize text-gray-700 dark:text-gray-300">
            {t("fields.rejectionReason")}
          </label>

          <textarea
            className="w-full rounded border border-emerald-700/50 bg-emerald-400/50 px-2 py-1 text-gray-900 dark:text-gray-100"
            value={formData.rejection_reason || ""}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                rejection_reason: e.target.value,
              }))
            }
            placeholder={t("placeholders.rejectionReason")}
          />
        </div>
      </div>

      {/* Buttons */}

      <div className="mt-6 flex justify-end gap-2">
        <button
          onClick={handleReset}
          className="rounded bg-red-500 px-4 py-1.5 text-white hover:bg-red-600"
        >
          {t("buttons.reset")}
        </button>

        <button
          onClick={handleSubmit}
          className="rounded bg-emerald-500 px-4 py-1.5 text-white hover:bg-emerald-600"
        >
          {t("buttons.submit")}
        </button>
      </div>
    </div>
  );
}
