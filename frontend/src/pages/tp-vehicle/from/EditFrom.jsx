import {
  DatePickerField,
  InputField,
  LabelField,
  SelectField,
  TextareaField,
} from "@/components/ui/FromField.jsx";
import {
  bodyTypes,
  vehicleCC,
  vehicleSizes,
  vehicleTypes,
  vehicleModels,
  fuelTypes,
  fuelTankCapacities,
  capacityUnits,
  odometerUnits,
  color,
  tireSizes,
  ownershipTypes,
} from "@/data/selectDemoData.js";
import { useEffect } from "react";

export default function EditFrom({ data, formData, setFormData }) {
  // Auto set form data when prop changes
  useEffect(() => {
    if (data) setFormData(data);
  }, [data]);

  // Handle text and number input changes
  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? e.target.checked : value,
    }));
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {/* Row 1 */}
      <div>
        <LabelField htmlFor="tVehicleNo">Vehicle No</LabelField>
        <InputField
          id="tVehicleNo"
          name="tVehicleNo"
          value={formData.tVehicleNo || ""}
          onChange={handleChange}
          placeholder="Enter vehicle number"
        />
      </div>

      <div>
        <LabelField htmlFor="companyId">Company</LabelField>
        <InputField
          id="companyId"
          name="companyId"
          value={formData.companyId || ""}
          onChange={handleChange}
          placeholder="Enter company id"
        />
      </div>

      <div>
        <LabelField htmlFor="vehicleTypeId">Vehicle Type</LabelField>
        <SelectField
          id="vehicleTypeId"
          name="vehicleTypeId"
          value={formData.vehicleTypeId || ""}
          options={vehicleTypes}
          onChange={handleChange}
        />
      </div>

      {/* GPS Device */}
      <div>
        <LabelField htmlFor="gpsDeviceId">GPS Device ID</LabelField>
        <InputField
          id="gpsDeviceId"
          name="gpsDeviceId"
          value={formData.gpsDeviceId || ""}
          onChange={handleChange}
          placeholder="Enter GPS device id"
        />
      </div>

      {/* Model, Size, CC */}
      <div>
        <LabelField htmlFor="vehicleModelId">Vehicle Model</LabelField>
        <SelectField
          id="vehicleModelId"
          name="vehicleModelId"
          value={formData.vehicleModelId || ""}
          options={vehicleModels}
          onChange={handleChange}
        />
      </div>

      <div>
        <LabelField htmlFor="vehicleSize">Vehicle Size</LabelField>
        <SelectField
          id="vehicleSize"
          name="vehicleSize"
          value={formData.vehicleSize?.toLowerCase() || ""}
          options={vehicleSizes}
          onChange={handleChange}
        />
      </div>

      <div>
        <LabelField htmlFor="vehicleCc">Vehicle CC</LabelField>
        <SelectField
          id="vehicleCc"
          name="vehicleCc"
          value={formData.vehicleCc || ""}
          options={vehicleCC}
          onChange={handleChange}
        />
      </div>

      {/* Registration / Number Plate */}
      <div>
        <LabelField htmlFor="regNo">Registration No</LabelField>
        <InputField
          id="regNo"
          name="regNo"
          value={formData.regNo || ""}
          onChange={handleChange}
          placeholder="Enter registration number"
        />
      </div>

      <div>
        <LabelField htmlFor="numberPlate">Number Plate</LabelField>
        <InputField
          id="numberPlate"
          name="numberPlate"
          value={formData.numberPlate || ""}
          onChange={handleChange}
          placeholder="Enter number plate"
        />
      </div>

      {/* Chassis / Engine */}
      <div>
        <LabelField htmlFor="chassisNumber">Chassis Number</LabelField>
        <InputField
          id="chassisNumber"
          name="chassisNumber"
          value={formData.chassisNumber || ""}
          onChange={handleChange}
          placeholder="Enter chassis number"
        />
      </div>

      <div>
        <LabelField htmlFor="engineNo">Engine Number</LabelField>
        <InputField
          id="engineNo"
          name="engineNo"
          value={formData.engineNo || ""}
          onChange={handleChange}
          placeholder="Enter engine number"
        />
      </div>

      {/* Color and Tyre */}
      <div>
        <LabelField htmlFor="color">Color</LabelField>
        <SelectField
          id="color"
          name="color"
          value={formData.color || ""}
          options={color}
          onChange={handleChange}
        />
      </div>

      <div>
        <LabelField htmlFor="tyreSize">Tyre Size</LabelField>
        <SelectField
          id="tyreSize"
          name="tyreSize"
          value={formData.tyreSize || ""}
          options={tireSizes}
          onChange={handleChange}
        />
      </div>

      <div>
        <LabelField htmlFor="purchaseDate">Purchase Date</LabelField>
        <DatePickerField
          id="purchaseDate"
          name="purchaseDate"
          value={formData.purchaseDate || ""}
          onChange={(date) =>
            setFormData((prev) => ({ ...prev, purchaseDate: date }))
          }
        />
      </div>

      {/* Ownership / SIM */}
      <div>
        <LabelField htmlFor="ownership">Ownership</LabelField>
        <SelectField
          id="ownership"
          name="ownership"
          value={formData.ownership || ""}
          options={ownershipTypes}
          onChange={handleChange}
        />
      </div>

      <div>
        <LabelField htmlFor="simNumber">SIM Number</LabelField>
        <InputField
          id="simNumber"
          name="simNumber"
          value={formData.simNumber || ""}
          onChange={handleChange}
          placeholder="Enter SIM number"
        />
      </div>

      {/* Body Type / Capacity / Units */}
      <div>
        <LabelField htmlFor="bodyType">Body Type</LabelField>
        <SelectField
          id="bodyType"
          name="bodyType"
          value={formData.bodyType || ""}
          options={bodyTypes}
          onChange={handleChange}
        />
      </div>

      <div>
        <LabelField htmlFor="capacity">Capacity</LabelField>
        <InputField
          id="capacity"
          name="capacity"
          value={formData.capacity || ""}
          onChange={handleChange}
          placeholder="Enter capacity"
        />
      </div>

      <div>
        <LabelField htmlFor="capacityUnit">Capacity Unit</LabelField>
        <SelectField
          id="capacityUnit"
          name="capacityUnit"
          value={formData.capacityUnit || ""}
          options={capacityUnits}
          onChange={handleChange}
        />
      </div>

      {/* Fuel types (multi), tank capacity, details */}
      <div>
        <LabelField htmlFor="fuelType">Fuel Type</LabelField>
        <SelectField
          id="fuelType"
          name="fuelType"
          multiple
          isMultiple={true}
          value={formData.fuelType || []}
          options={fuelTypes}
          onChange={handleChange}
        />
      </div>

      <div>
        <LabelField htmlFor="fuelTankCapacity">Fuel Tank Capacity</LabelField>
        <SelectField
          id="fuelTankCapacity"
          name="fuelTankCapacity"
          value={formData.fuelTankCapacity || ""}
          options={fuelTankCapacities}
          onChange={handleChange}
        />
      </div>

      <div>
        <LabelField htmlFor="fuelTypeDetails">Fuel Type Details</LabelField>
        <TextareaField
          id="fuelTypeDetails"
          name="fuelTypeDetails"
          value={formData.fuelTypeDetails || ""}
          onChange={handleChange}
          placeholder="Extra fuel info (e.g., octane, additives)"
        />
      </div>

      {/* Odometer */}
      <div>
        <LabelField htmlFor="odometerUnit">Odometer Unit</LabelField>
        <SelectField
          id="odometerUnit"
          name="odometerUnit"
          value={formData.odometerUnit || ""}
          options={odometerUnits}
          onChange={handleChange}
        />
      </div>

      <div>
        <LabelField htmlFor="currentOdometer">Current Odometer</LabelField>
        <InputField
          id="currentOdometer"
          name="currentOdometer"
          value={formData.currentOdometer || ""}
          onChange={handleChange}
          placeholder="Enter current odometer reading"
        />
      </div>

      {/* Status */}
      <div>
        <LabelField htmlFor="status">Status</LabelField>
        <SelectField
          id="status"
          name="status"
          value={formData.status || ""}
          options={[
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" },
            { value: "maintenance", label: "Maintenance" },
          ]}
          onChange={handleChange}
        />
      </div>

      {/* Notes and Purchase Date */}
      <div className="col-span-2">
        <LabelField htmlFor="notes">Notes</LabelField>
        <TextareaField
          id="notes"
          name="notes"
          value={formData.notes || ""}
          onChange={handleChange}
          placeholder="Enter notes"
        />
      </div>
    </div>
  );
}
