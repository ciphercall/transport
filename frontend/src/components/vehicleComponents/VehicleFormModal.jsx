import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import VehicleService from "@/services/VehicleService";

const vehicleService = new VehicleService();

const VEHICLE_TYPES = ["Truck", "Van", "Car", "Pickup", "Mini Truck", "Others"];
const FUEL_TYPES = ["Diesel", "Octane", "Petrol", "CNG", "Hybrid", "Others"];

export default function VehicleFormModal({ vehicle, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    vehicleNo: "",
    vehicleType: "",
    brand: "",
    model: "",
    engineNo: "",
    chassisNo: "",
    registrationNo: "",
    registrationDate: "",
    purchaseDate: "",
    capacityKg: "",
    boxQty: "",
    fuelType: "",
    currentMeterReading: 1,
    remarks: "",
  });
  const [saving, setSaving] = useState(false);
  const isEdit = !!vehicle;

  const scrollerRef = useRef(null);
  const firstInputRef = useRef(null);

  useEffect(() => {
    if (vehicle) {
      const { status, ...rest } = vehicle;
      const clean = Object.fromEntries(
        Object.entries({
          vehicleNo: "",
          vehicleType: "",
          brand: "",
          model: "",
          engineNo: "",
          chassisNo: "",
          registrationNo: "",
          registrationDate: "",
          purchaseDate: "",
          capacityKg: "",
          boxQty: "",
          fuelType: "",
          currentMeterReading: 1,
          remarks: "",
          ...rest,
        }).map(([k, v]) => [k, v ?? ""]),
      );
      setFormData(clean);
    } else {
      setFormData({
        vehicleNo: "",
        vehicleType: "",
        brand: "",
        model: "",
        engineNo: "",
        chassisNo: "",
        registrationNo: "",
        registrationDate: "",
        purchaseDate: "",
        capacityKg: "",
        boxQty: "",
        fuelType: "",
        currentMeterReading: 1,
        remarks: "",
      });
    }
  }, [vehicle]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  useLayoutEffect(() => {
    let raf = requestAnimationFrame(() => {
      if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
      firstInputRef.current?.focus?.({ preventScroll: true });
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const onChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  const buildFormData = () => {
    const fd = new FormData();
    Object.entries(formData).forEach(([k, v]) => fd.append(k, v ?? ""));
    if (isEdit) fd.append("_method", "PUT");
    return fd;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = buildFormData();
      if (isEdit) await vehicleService.update(vehicle.id, payload);
      else await vehicleService.create(payload);
      onSuccess?.();
      onClose?.();
    } catch (err) {
      console.error(err);
      alert("Failed to save vehicle.");
    } finally {
      setSaving(false);
    }
  };

  const modal = (
    <div
      className="fixed inset-0 z-[9999] flex items-start justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      onWheelCapture={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
    >
      {/* Backdrop */}
      <div
        className="bg-black/40 absolute inset-0 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Card */}
      <div className="ring-black/10 relative z-10 mt-6 w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 dark:bg-gray-900 dark:ring-white/10">
        {/* Header — background */}
        <div
          className={`sticky top-0 z-10 flex items-center justify-between px-5 py-3 text-white ${
            isEdit ? "bg-indigo-600" : "bg-emerald-600"
          }`}
        >
          <h2 className="text-lg font-semibold">
            {isEdit ? "Edit Vehicle" : "Add Vehicle"}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-full/ inline-flex h-8 w-8 items-center justify-center bg-white/20 text-white hover:bg-white/30 focus:outline-none focus:ring-2 focus:ring-white/60"
          >
            ✕
          </button>
        </div>

        <form onSubmit={onSubmit}>
          {/* Body */}
          <div
            ref={scrollerRef}
            className="max-h-[68vh] overflow-y-auto overscroll-contain px-5 py-4"
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
              <Field
                label="Vehicle No"
                name="vehicleNo"
                value={formData.vehicleNo}
                onChange={onChange}
                required
                inputRef={firstInputRef}
              />

              <SelectField
                label="Vehicle Type"
                name="vehicleType"
                value={formData.vehicleType}
                onChange={onChange}
                options={VEHICLE_TYPES}
                placeholder="Select vehicle type"
                required
              />

              <Field
                label="Brand"
                name="brand"
                value={formData.brand}
                onChange={onChange}
              />
              <Field
                label="Model"
                name="model"
                value={formData.model}
                onChange={onChange}
              />
              <Field
                label="Engine No"
                name="engineNo"
                value={formData.engineNo}
                onChange={onChange}
              />
              <Field
                label="Chassis No"
                name="chassisNo"
                value={formData.chassisNo}
                onChange={onChange}
              />
              <Field
                label="Registration No"
                name="registrationNo"
                value={formData.registrationNo}
                onChange={onChange}
              />
              <Field
                label="Registration Date"
                name="registrationDate"
                type="date"
                value={formData.registrationDate || ""}
                onChange={onChange}
              />
              <Field
                label="Purchase Date"
                name="purchaseDate"
                type="date"
                value={formData.purchaseDate || ""}
                onChange={onChange}
              />
              <Field
                label="Capacity (kg)"
                name="capacityKg"
                type="number"
                value={formData.capacityKg}
                onChange={onChange}
              />
              <Field
                label="Box Qty"
                name="boxQty"
                type="number"
                value={formData.boxQty}
                onChange={onChange}
              />

              <SelectField
                label="Fuel Type"
                name="fuelType"
                value={formData.fuelType}
                onChange={onChange}
                options={FUEL_TYPES}
                placeholder="Select fuel type"
              />

              <Field
                label="Current Meter Reading"
                name="currentMeterReading"
                type="number"
                min="0"
                value={formData.currentMeterReading}
                onChange={onChange}
              />

              <div className="md:col-span-3">
                <label className="mb-1 block text-sm font-medium">
                  Remarks
                </label>
                <textarea
                  name="remarks"
                  rows={3}
                  value={formData.remarks}
                  onChange={onChange}
                  className="w-full resize-y rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500/60 focus:ring-2 dark:border-gray-700 dark:bg-gray-900"
                  placeholder="Notes…"
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 z-10 flex items-center justify-end gap-2 border-t border-gray-200 bg-white/90 px-5 py-3 backdrop-blur dark:border-gray-700 dark:bg-gray-900/90">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className={`inline-flex items-center rounded-lg px-4 py-2 text-sm font-semibold text-white shadow-sm transition disabled:cursor-not-allowed disabled:opacity-60 ${
                isEdit
                  ? "bg-blue-600 hover:bg-blue-700"
                  : "bg-green-600 hover:bg-green-700"
              }`}
            >
              {saving
                ? isEdit
                  ? "Updating…"
                  : "Saving…"
                : isEdit
                  ? "Update"
                  : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}

/* Text input */
function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder = "",
  required = false,
  inputRef,
  min,
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input
        ref={inputRef}
        id={name}
        name={name}
        type={type}
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        min={min}
        className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500/60 focus:ring-2 dark:border-gray-700 dark:bg-gray-900"
      />
    </div>
  );
}

/* Select input */
function SelectField({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder = "Select…",
  required = false,
}) {
  const showCustom = value && !options.includes(value);
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <select
        id={name}
        name={name}
        value={value ?? ""}
        onChange={onChange}
        required={required}
        className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none ring-blue-500/60 focus:ring-2 dark:border-gray-700 dark:bg-gray-900"
      >
        <option value="">{placeholder}</option>
        {showCustom && <option value={value}>{value}</option>}
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}
