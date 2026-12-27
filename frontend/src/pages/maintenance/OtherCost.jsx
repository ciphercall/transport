import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import TVMaintenanceJobService from "@/services/TVMaintenanceJobService";
import { useGlobalStore } from "@/store/globalStore.js";
import { LabelField } from "@/components/ui/FromField.jsx";

const tvMaintenanceJobService = new TVMaintenanceJobService();

export default function OtherCost({
  formData,
  setFormData,
  setProductType,
  setProductList,
  clickedJobIds,
  activeAuthor,
  setActiveAuthor,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "createMaintenance",
  });
  // Local state for cost fields (not saved in formData)
  const [costs, setCosts] = useState({
    labor_cost: "",
    parts_cost: "",
    other_cost: "",
    discount: "",
  });

  console.log("authorValid", activeAuthor);

  const clearClickedJobIds = useGlobalStore(
    (state) => state.clearClickedJobIds,
  );

  useEffect(() => {
    setCosts({
      labor_cost: formData.labor_cost || "",
      parts_cost: formData.parts_cost || "",
      other_cost: formData.other_cost || "",
      discount: formData.discount || "",
    });

    setTaxPercent(formData.tax || "");
  }, [formData]);

  const [taxPercent, setTaxPercent] = useState("");

  // Calculate total price of selected products
  const totalPrice =
    formData.details?.reduce(
      (sum, p) => sum + Number(p.quantity ?? 0) * Number(p.unit_price ?? 0),
      0,
    ) || 0;

  // Compute subtotal and gross total
  const labor = Number(costs.labor_cost) || 0;
  const other = Number(costs.other_cost) || 0;
  const discount = Number(costs.discount) || 0;
  const taxNum = Number(taxPercent) || 0;

  const subtotal = totalPrice + labor + other - discount;
  const grossTotal = subtotal + (taxNum > 0 ? subtotal * (taxNum / 100) : 0);

  // Sync tax from formData only on mount
  useEffect(() => {
    if (formData.tax) setTaxPercent(String(formData.tax));
  }, []);

  // Submit handler updates ONLY tax and grand_total in formData
  const handleSubmit = async () => {
    // Construct the payload
    const payload = {
      maintenance_request_id: formData.maintenance_request_id,
      workshop_id: formData.workshop_id,
      vehicle_id: formData.vehicle_id,
      job_date: formData.job_date,
      job_no: formData.job_no,
      job_title: formData.job_title,
      maintenanceOdometer: formData.maintenanceOdometer,
      job_description: formData.job_description,
      job_type: formData.job_type,
      labor_cost: Number(labor) || 0,
      parts_cost: totalPrice || 0,
      other_cost: Number(other) || 0,
      discount: Number(discount) || 0,
      tax: Number(taxPercent) || 0,
      grand_total: grossTotal.toFixed(2),
      issue_type: formData.issue_type,
      mechanic_id: formData.mechanic_id,
      driver_id: formData.driver_id,
      performed_by: formData.performed_by,
      status: formData.status || "open",
      sector_id: formData.sector_id,
      childCategoryId:
        Array.isArray(formData.request_produt_type) &&
        formData.request_produt_type.length
          ? formData.request_produt_type
          : Array.isArray(formData.product_type)
            ? formData.product_type
            : formData.product_type
              ? [formData.product_type]
              : [],
      isAuthorBy: activeAuthor,
      details: formData.details.map((d) => ({
        id: d.id,
        part_id: d.part_id,
        part_name: d.part_name,
        part_type: d.part_type || "reconditon",
        unit: d.unit,
        quantity: Number(d.quantity) || 0,
        batch_no: d.batch_no,
        serial_no: d.serial_no,
        unit_price: Number(d.unit_price) || 0,
        total_price: Number(d.total_price) || 0,
        source: d.source || "stock",
        is_warranty: d.is_warranty || false,
        remarks: d.remarks || "",
        childCategoryId: Array.isArray(d?.subCategoryId)
          ? d.subCategoryId[0]
          : d?.subCategoryId,
        isAuthorBy: activeAuthor,
      })),
    };

    console.log("Payload:", payload);

    try {
      if (clickedJobIds) {
        await tvMaintenanceJobService.update(clickedJobIds, payload);
        toast.success(t("maintenance_updated"));
      } else {
        await tvMaintenanceJobService.create(payload);
        toast.success(t("maintenance_created"));
      }

      handleReset();
    } catch (error) {
      console.error(error);

      const response = error?.response?.data;

      if (response?.errors) {
        const firstError = Object.values(response.errors)[0]?.[0];
        toast.error(firstError);
      } else {
        toast.error(response?.message || t("maintenance_save_failed"));
      }
    }

    console.log("Payload:", payload);
  };

  // Reset local costs & tax, reset grand_total in formData
  const handleReset = () => {
    setCosts({
      labor_cost: "",
      parts_cost: "",
      other_cost: "",
      discount: "",
    });
    setTaxPercent("");
    setFormData((prev) => ({
      ...prev,
      tax: 0,
      grand_total: totalPrice.toFixed(2),
    }));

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
      details: [], // selected products
    });
    setProductType("");
    clearClickedJobIds();
    setProductList([]);
    setActiveAuthor(false);
  };

  const grandTotal = formData.details?.reduce(
    (sum, item) => sum + Number(item.total_price),
    0,
  );

  console.log("grandTotal", grandTotal);

  return (
    <div className="rounded-lg border border-emerald-600 p-5 shadow-sm dark:bg-emerald-950/30">
      <h3 className="mb-4 text-lg font-semibold text-emerald-400">
        {t("other_costs")}
      </h3>

      <div className="grid grid-cols-2 gap-4">
        {/* total const  */}
        <div>
          <LabelField htmlFor="total_cost">{t("parts_cost")}</LabelField>
          <input
            type="number"
            className="w-full rounded border border-emerald-700/50 bg-emerald-400/50 px-2 py-1 text-gray-900 dark:text-gray-100"
            value={grandTotal}
            readOnly
            placeholder="0"
          />
        </div>

        {["labor_cost", "other_cost", "discount"].map((field) => (
          <div key={field}>
            <label className="text-sm capitalize text-gray-700 dark:text-gray-300">
              {field === "labor_cost"
                ? t("service_cost")
                : field === "other_cost"
                  ? t("other_cost")
                  : t("discount")}
            </label>
            <input
              type="number"
              className="w-full rounded border border-emerald-700/50 bg-emerald-400/50 px-2 py-1 text-gray-900 dark:text-gray-100"
              value={costs[field]}
              onChange={(e) =>
                setCosts((c) => ({ ...c, [field]: e.target.value }))
              }
              placeholder="0"
            />
          </div>
        ))}

        <div>
          <label className="text-sm text-gray-300">{t("tax")} (%)</label>
          <input
            type="number"
            className="w-24 rounded border border-emerald-700/50 bg-emerald-400/50 px-2 py-1 text-gray-900 dark:text-gray-100"
            value={taxPercent}
            onChange={(e) =>
              setTaxPercent(e.target.value === "" ? "" : e.target.value)
            }
            placeholder="0"
          />
        </div>
      </div>

      {/* Gross Total */}
      <div className="mt-6 text-right text-lg font-semibold text-emerald-300">
        {t("gross_total")}: {grossTotal.toFixed(2)}
      </div>

      {/* Buttons */}
      <div className="mt-6 flex justify-end gap-2">
        <button
          onClick={handleReset}
          className="rounded bg-red-500 px-4 py-1.5 text-white hover:bg-red-600"
        >
          {t("reset")}
        </button>
        <button
          onClick={handleSubmit}
          className="rounded bg-emerald-500 px-4 py-1.5 text-white hover:bg-emerald-600"
        >
          {t("submit")}
        </button>
      </div>
    </div>
  );
}
