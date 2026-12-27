
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import FuelIssueService from "@/services/FuelIssueService.js";
import { InputField, SelectField } from "@/components/ui/FromField.jsx";
import { useNavigate } from "react-router-dom";
import ProductService from "@/services/ProductService.js";
import clsx from "clsx";
import { useTranslation } from "react-i18next";

const fuelIssueService = new FuelIssueService();
const productService = new ProductService();

export default function OtherCost({
  formData,
  setFormData,
  type,
  lastOdometer,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [fuelTypes, setFuelTypes] = useState([]);
  const [fuelLoading, setFuelLoading] = useState(false);

  // Keep track of which station the fetched fuel list belongs to
  const [loadedStationId, setLoadedStationId] = useState("");

  // =========================================================================
  // Fetch TFuel - Existing API and stock logic
  // =========================================================================
  useEffect(() => {
    let cancelled = false;

    setFuelTypes([]);
    setLoadedStationId("");

    if (!formData.station_id) {
      setFuelLoading(false);
      return;
    }

    const stationId = formData.station_id;

    const fetchTFuel = async () => {
      setFuelLoading(true);

      try {
        const response =
          await productService.getApprovedFuelProducts(stationId);

        if (cancelled) return;

        setFuelTypes(
          Array.isArray(response)
            ? response.map((c) => ({
                value: c.id,
                label: `${c.productName} - ${c?.stock?.closing ?? 0}`,
                price: c?.stock?.unitCost ?? 0,
                availableQty: Number(c?.stock?.closing ?? 0),
                productName: c.productName,
              }))
            : [],
        );

        setLoadedStationId(String(stationId));
      } catch (err) {
        if (cancelled) return;

        console.error(err);
        setFuelTypes([]);
        setLoadedStationId(String(stationId));
      } finally {
        if (!cancelled) {
          setFuelLoading(false);
        }
      }
    };

    fetchTFuel();

    return () => {
      cancelled = true;
    };
  }, [formData.station_id]);

  // =========================================================================
  // SCM stock for the selected station's matched fuel.
  // Unmatched fuels retain their existing local stock.closing value.
  // =========================================================================
  const stationStockReady =
    String(formData.scm_stock_station_id) === String(formData.station_id) &&
    formData.scm_stock_status === "success";

  const scmStockPending =
    formData.station_id &&
    (!stationStockReady || formData.scm_stock_status === "loading");

  const isCurrentStationLoaded =
    String(loadedStationId) === String(formData.station_id);

  const fuelOptions = (isCurrentStationLoaded ? fuelTypes : []).map((item) => {
    const isScmMatchedFuel =
      stationStockReady &&
      Boolean(formData.scm_product_id) &&
      String(item.value) === String(formData.scm_product_id);

    const availableQty = isScmMatchedFuel
      ? formData.scm_available_qty
      : item.availableQty;

    return {
      ...item,
      availableQty,
      label: isScmMatchedFuel
        ? `${item.productName} - ${availableQty ?? "Unavailable"}`
        : item.label,
    };
  });

  const selectedFuel = fuelOptions.find(
    (item) =>
      String(item.value) === String(formData.fuel_name),
  );

  const availableStock = selectedFuel?.availableQty;

  // =========================================================================
  // Stock Validation
  // =========================================================================
  const isOutOfStock =
    Boolean(selectedFuel) &&
    (
      availableStock == null ||
      !Number.isFinite(Number(availableStock)) ||
      Number(availableStock) <= 0
    );

  const isQuantityExceedingStock =
    Boolean(selectedFuel) &&
    availableStock != null &&
    Number(formData.quantity) > Number(availableStock);

  const isStockBlocked =
    fuelLoading ||
    !isCurrentStationLoaded ||
    !selectedFuel ||
    isOutOfStock ||
    isQuantityExceedingStock ||
    scmStockPending;

  // =========================================================================
  // Auto-calculate total_cost - Existing Logic
  // =========================================================================
  useEffect(() => {
    if (formData.quantity && formData.unit_price) {
      const total = (
        Number(formData.quantity) * Number(formData.unit_price)
      ).toFixed(2);

      setFormData((prev) => ({
        ...prev,
        total_cost: total,
      }));
    }
  }, [formData.quantity, formData.unit_price, setFormData]);

  // =========================================================================
  // Handle Change - Existing Logic
  // =========================================================================
  const handleChange = (field, value) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };

      if (field === "quantity" || field === "unit_price") {
        const qty =
          Number(field === "quantity" ? value : prev.quantity) || 0;

        const price =
          Number(field === "unit_price" ? value : prev.unit_price) || 0;

        updated.total_cost = (qty * price).toFixed(2);
      }

      return updated;
    });
  };

  // =========================================================================
  // Handle Reset - Existing Logic
  // =========================================================================
  const handleReset = () => {
    setFuelTypes([]);
    setLoadedStationId("");

    setFormData((prev) => ({
      ...prev,
      fuel_name: "",
      quantity: "",
      unit_price: "",
      total_cost: "",
      station_id: "",
      vehicle_id: "",
      trip_id: "",
      driver_id: "",
      issue_date: new Date().toISOString().slice(0, 10),
      issue_type: "trip_return_full",
      odometer: "",
      remarks: "",

      // Clear SCM stock
      scm_available_qty: null,
      scm_product_id: "",
      is_scm_station: false,
      scm_stock_status: "",
      scm_stock_station_id: "",
    }));
  };

  // =========================================================================
  // Handle Submit - Existing Logic + Stock Validation
  // =========================================================================
  const handleSubmit = async () => {
    if (!formData.vehicle_id) {
      toast.error(t("fuelIssuePage.vehicle_required"));
      return;
    }

    if (!formData.station_id) {
      toast.error(t("fuelIssuePage.station_required"));
      return;
    }

    if (!formData.driver_id) {
      toast.error(t("fuelIssuePage.driver_required"));
      return;
    }

    if (
      formData.issue_type === "trip_return_full" &&
      !formData.trip_id
    ) {
      toast.error(t("fuelIssuePage.trip_required"));
      return;
    }

    if (!formData.fuel_name) {
      toast.error(t("fuelIssuePage.fuel_name_required"));
      return;
    }

    // ============================================================
    // New: Fuel Stock Validation
    // ============================================================
    if (fuelLoading || !isCurrentStationLoaded || scmStockPending) {
      toast.error("Fuel stock is loading. Please try again.");
      return;
    }

    if (!selectedFuel) {
      toast.error(
        "Please select a valid fuel for the selected station.",
      );
      return;
    }

    if (isOutOfStock) {
      toast.error(
        "Fuel stock is zero or unavailable. Fuel issue cannot be submitted.",
      );
      return;
    }

    if (!formData.quantity || Number(formData.quantity) <= 0) {
      toast.error(t("fuelIssuePage.quantity_required"));
      return;
    }

    if (isQuantityExceedingStock) {
      toast.error(
        `Insufficient fuel stock. Available: ${availableStock}, Requested: ${formData.quantity}`,
      );
      return;
    }

    // ============================================================
    // Existing API Submit - Unchanged
    // ============================================================
    try {
      const payload = {
        company_id: formData.company_id || 3,
        trip_id: formData.trip_id,
        station_id: formData.station_id,
        vehicle_id: formData.vehicle_id,
        driver_id: formData.driver_id,
        ledger_id: formData.ledger_id || 11,
        issue_date: formData.issue_date,
        issue_type: formData.issue_type || "regular",
        odometer: formData.odometer,
        remarks: formData.remarks,
        product_id: formData.fuel_name,
        quantity: formData.quantity,
        unit_price: formData.unit_price,
        total_cost: formData.total_cost,
      };

      console.log("payload", payload);

      if (type === "update") {
        console.log("update");
        console.log("id", formData.id);

        await fuelIssueService.update(formData.id, payload);

        toast.success(t("fuelIssuePage.record_updated"));
      } else {
        await fuelIssueService.create(payload);

        toast.success(t("fuelIssuePage.record_created"));

        handleReset();
      }

      navigate("/fuel-info");
    } catch (error) {
      console.error(error);
      toast.error(t("fuelIssuePage.record_save_failed"));
    }
  };

  // =========================================================================
  // Submit Button Disabled State
  // =========================================================================
  const isSubmitDisabled =
    lastOdometer?.end === 0 ||
    isStockBlocked;

  // =========================================================================
  // UI - Existing Design
  // =========================================================================
  return (
    <div className="rounded-lg border border-emerald-600 p-5 shadow-sm dark:bg-emerald-950/30">
      <h3 className="mb-4 text-lg font-semibold text-emerald-400">
        {t("fuelIssuePage.fuel_information")}
      </h3>

      <div className="grid grid-cols-2 gap-4">
        {/* Fuel Name as Select */}
        <div>
          <label className="text-sm capitalize">
            {t("fuelIssuePage.fuel_name")}
          </label>

          <SelectField
            options={fuelOptions}
            value={
              fuelOptions.find(
                (f) =>
                  String(f.value) === String(formData.fuel_name),
              ) || null
            }
            onChange={(e, selected) =>
              setFormData((prev) => ({
                ...prev,
                fuel_name: selected?.value || "",
              }))
            }
            placeholder={t("fuelIssuePage.select_fuel")}
          />

          {/* Stock warning */}
          {selectedFuel && isOutOfStock && (
            <p className="mt-1 text-xs text-red-500">
              Fuel stock is zero or unavailable.
            </p>
          )}
        </div>

        {/* Quantity */}
        <div>
          <label className="text-sm capitalize">
            {t("fuelIssuePage.quantity")}
          </label>

          <InputField
            type="number"
            value={formData.quantity || ""}
            onChange={(e) => {
              const value = Number(e.target.value);

              // Existing tank capacity validation
              if (
                formData.tank_capacity &&
                value > formData.tank_capacity
              )
                return;

              handleChange("quantity", e.target.value);
            }}
            placeholder="0"
            className="w-full rounded border px-2 py-1"
            max={formData.tank_capacity}
          />

          {formData.tank_capacity && (
            <span className="text-sm text-gray-400">
              ({t("fuelIssuePage.max")}: {formData.tank_capacity})
            </span>
          )}

          {isQuantityExceedingStock && (
            <p className="mt-1 text-xs text-red-500">
              Insufficient stock. Available: {availableStock}
            </p>
          )}
        </div>

        {/* Unit Price */}
        <div>
          <label className="text-sm capitalize">
            {t("fuelIssuePage.unit_price")}
          </label>

          <InputField
            type="number"
            value={formData.unit_price || ""}
            onChange={(e) =>
              handleChange("unit_price", e.target.value)
            }
            placeholder="0"
            className="w-full rounded border px-2 py-1"
          />
        </div>

        {/* Total Cost */}
        <div>
          <label className="text-sm capitalize">
            {t("fuelIssuePage.total_cost")}
          </label>

          <InputField
            type="number"
            value={formData.total_cost || ""}
            readOnly
            placeholder="0"
            className="w-full rounded border bg-gray-100 px-2 py-1"
          />
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <button
          onClick={handleReset}
          className="rounded bg-red-500 px-4 py-1.5 text-white hover:bg-red-600"
        >
          {t("fuelIssuePage.reset")}
        </button>

        <button
          onClick={handleSubmit}
          disabled={isSubmitDisabled}
          className={clsx(
            "rounded px-4 py-1.5 text-white transition",
            isSubmitDisabled
              ? "cursor-not-allowed bg-gray-400"
              : "bg-emerald-500 hover:bg-emerald-600",
          )}
        >
          {t(
            type === "update"
              ? "fuelIssuePage.update"
              : "fuelIssuePage.submit",
          )}
        </button>
      </div>
    </div>
  );
}
