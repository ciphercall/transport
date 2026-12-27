import {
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
import Card from "@/pages/Trips/Card.jsx";
import { useEffect } from "react";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useTranslation } from "react-i18next";

export default function VehicleInfoFrom({
  vehicleInfo,
  setVehicleInfo,
  companies,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "vehicleCreatePage",
  });
  const { vTypesData, employeesData, fetchData } = useGlobalData();

  useEffect(() => {
    if (vTypesData.length === 0) fetchData("v-types");
    if (employeesData.length === 0) fetchData("employees");
  }, []);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    // Auto-convert numbers to integers/floats as needed
    const newValue = type === "number" && value !== "" ? Number(value) : value;

    setVehicleInfo({
      ...vehicleInfo,
      [name]: newValue,
    });
  };

  return (
    <div>
      <Card className="shadow-lg" title={t("vehicle_information")}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {/* Company */}
          <div>
            <LabelField htmlFor="company_id">{t("company")}</LabelField>
            <SelectField
              id="company_id"
              name="company_id"
              options={companies}
              value={vehicleInfo.company_id || ""}
              onChange={handleChange}
            />
          </div>

          {/* Vehicle Type */}
          <div>
            <LabelField htmlFor="vehicle_type_id">
              {t("vehicle_type")}
            </LabelField>
            <SelectField
              name="vehicle_type_id"
              options={vTypesData}
              value={vehicleInfo.vehicle_type_id || ""}
              onChange={handleChange}
            />
          </div>

          {/* Vehicle No */}
          <div>
            <LabelField htmlFor="vehicle_no">{t("vehicle_no")}</LabelField>
            <InputField
              // type="number"
              type="text"
              id="vehicle_no"
              name="vehicle_no"
              value={vehicleInfo.vehicle_no || ""}
              onChange={handleChange}
              placeholder={t("vehicle_no_placeholder")}
              required
            />
          </div>

          {/* GPS Device ID */}
          <div>
            <LabelField htmlFor="gps_device_id">
              {t("gps_device_id")}
            </LabelField>
            <InputField
              type="number"
              id="gps_device_id"
              name="gps_device_id"
              value={vehicleInfo.gps_device_id || ""}
              onChange={handleChange}
              placeholder={t("gps_device_id")}
            />
          </div>

          {/* Vehicle Model */}
          <div>
            <LabelField htmlFor="vehicle_model_id">
              {t("vehicle_model_id")}
            </LabelField>
            <SelectField
              name="vehicle_model_id"
              options={vehicleModels}
              value={vehicleInfo.vehicle_model_id || ""}
              onChange={handleChange}
            />
          </div>

          {/* Vehicle Size */}
          <div>
            <LabelField htmlFor="vehicle_size_id">
              {t("vehicle_size")}
            </LabelField>
            <SelectField
              name="vehicle_size_id"
              options={vehicleSizes}
              value={vehicleInfo.vehicle_size_id || ""}
              onChange={handleChange}
            />
          </div>

          {/* Vehicle CC ok*/}
          <div>
            <LabelField htmlFor="vehicle_cc_id">{t("vehicle_cc")}</LabelField>
            <SelectField
              name="vehicle_cc_id"
              options={vehicleCC}
              value={vehicleInfo.vehicle_cc_id || ""}
              onChange={handleChange}
            />
          </div>

          {/* Purchase Date */}
          <div>
            <LabelField htmlFor="purchase_date">
              {t("purchase_date")}
            </LabelField>
            <InputField
              type="date"
              id="purchase_date"
              name="purchase_date"
              value={vehicleInfo.purchase_date || ""}
              onChange={handleChange}
            />
          </div>

          {/* Registration No */}
          <div>
            <LabelField htmlFor="reg_no">{t("registration_number")}</LabelField>
            <InputField
              type="text"
              id="reg_no"
              name="reg_no"
              value={vehicleInfo.reg_no || ""}
              onChange={handleChange}
              placeholder="DHAKA-TA-1234..."
            />
          </div>

          {/* Number Plate */}
          <div>
            <LabelField htmlFor="number_plate">{t("number_plate")}</LabelField>
            <InputField
              type="text"
              id="number_plate"
              name="number_plate"
              value={vehicleInfo.number_plate || ""}
              onChange={handleChange}
              placeholder="BD-1234"
            />
          </div>

          {/* Chassis Number */}
          <div>
            <LabelField htmlFor="chassis_number">
              {t("chassis_number")}
            </LabelField>
            <InputField
              type="text"
              id="chassis_number"
              name="chassis_number"
              value={vehicleInfo.chassis_number || ""}
              onChange={handleChange}
              placeholder="CHS123456789..."
            />
          </div>

          {/* Engine Number */}
          <div>
            <LabelField htmlFor="engine_no">{t("engine_number")}</LabelField>
            <InputField
              type="text"
              id="engine_no"
              name="engine_no"
              value={vehicleInfo.engine_no || ""}
              onChange={handleChange}
              placeholder="ENG987654321..."
            />
          </div>

          {/* Color */}
          <div>
            <LabelField htmlFor="color">{t("color")}</LabelField>
            <SelectField
              name="color"
              options={color}
              value={vehicleInfo.color || ""}
              onChange={handleChange}
            />
          </div>

          {/* Tyre Size */}
          <div>
            <LabelField htmlFor="tyre_size">{t("tyre_size")}</LabelField>
            <SelectField
              name="tyre_size"
              options={tireSizes}
              value={vehicleInfo.tyre_size || ""}
              onChange={handleChange}
            />
          </div>

          {/* Ownership */}
          <div>
            <LabelField htmlFor="ownership">{t("ownership")}</LabelField>
            <SelectField
              name="ownership"
              options={ownershipTypes}
              value={vehicleInfo.ownership || ""}
              onChange={handleChange}
            />
          </div>

          {/* SIM Number */}
          <div>
            <LabelField htmlFor="sim_number">{t("sim_number")}</LabelField>
            <InputField
              type="text"
              id="sim_number"
              name="sim_number"
              value={vehicleInfo.sim_number || ""}
              onChange={handleChange}
              placeholder="019XXXXXXX"
            />
          </div>

          {/* Body Type */}
          <div>
            <LabelField htmlFor="body_type">{t("body_type")}</LabelField>
            <SelectField
              name="body_type"
              options={bodyTypes}
              value={vehicleInfo.body_type || ""}
              onChange={handleChange}
            />
          </div>

          {/* Capacity */}
          <div>
            <LabelField htmlFor="capacity">{t("capacity")}</LabelField>
            <InputField
              type="number"
              id="capacity"
              name="capacity"
              value={vehicleInfo.capacity || ""}
              onChange={handleChange}
              placeholder={t("capacity")}
            />
          </div>

          {/* Capacity Unit */}
          <div>
            <LabelField htmlFor="capacity_unit">
              {t("capacity_unit")}
            </LabelField>
            <SelectField
              name="capacity_unit"
              options={capacityUnits}
              value={vehicleInfo.capacity_unit || ""}
              onChange={handleChange}
            />
          </div>

          {/* Fuel Type */}
          <div>
            <LabelField htmlFor="fuelType">{t("fuel_type")}</LabelField>
            <SelectField
              name="fuelType"
              options={fuelTypes}
              value={vehicleInfo.fuelType || ""}
              onChange={handleChange}
              isMultiple={true}
            />
          </div>

          {/* Fuel Tank Capacity */}
          <div>
            <LabelField htmlFor="fuel_tank_capacity">
              {t("fuel_tank_capacity")}
            </LabelField>
            <InputField
              type="number"
              id="fuel_tank_capacity"
              name="fuel_tank_capacity"
              value={vehicleInfo.fuel_tank_capacity || ""}
              onChange={handleChange}
              placeholder={t("fuel_tank_capacity")}
            />
          </div>

          {/* Odometer Unit */}
          <div>
            <LabelField htmlFor="odometer_unit">
              {t("odometer_unit")}
            </LabelField>
            <SelectField
              name="odometer_unit"
              options={odometerUnits}
              value={vehicleInfo.odometer_unit || ""}
              onChange={handleChange}
            />
          </div>

          {/* current Odometer */}
          <div>
            <LabelField htmlFor="current_odometer">{t("odometer")}</LabelField>
            <InputField
              type="number"
              id="current_odometer"
              name="current_odometer"
              value={vehicleInfo.current_odometer || ""}
              onChange={handleChange}
              placeholder={t("current_odometer")}
            />
          </div>

          {/* Driver */}
          <div>
            <LabelField htmlFor="driverId">{t("driver")}</LabelField>
            <SelectField
              name="driverId"
              options={employeesData}
              value={vehicleInfo.driverId || ""}
              onChange={handleChange}
            />
          </div>

          {/* helperId */}
          <div>
            <LabelField htmlFor="helperId">{t("helper")}</LabelField>
            <SelectField
              name="helperId"
              options={employeesData}
              value={vehicleInfo.helperId || ""}
              onChange={handleChange}
            />
          </div>

          {/* Rent */}
          <div>
            <LabelField htmlFor="rent">{t("rent")}</LabelField>
            <InputField
              type="number"
              id="rent"
              name="rent"
              value={vehicleInfo.rent || ""}
              onChange={handleChange}
              placeholder={`${t("rent")}...`}
            />
          </div>

          {/* Notes */}
          <div>
            <LabelField htmlFor="notes">{t("notes")}</LabelField>
            <TextareaField
              id="notes"
              name="notes"
              value={vehicleInfo.notes || ""}
              onChange={handleChange}
              placeholder={t("notes_placeholder")}
            />
          </div>
        </div>
      </Card>
    </div>
  );
}
