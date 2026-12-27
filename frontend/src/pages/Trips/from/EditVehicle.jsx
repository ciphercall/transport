import React, { useState, useEffect } from "react";
import {
  InputField,
  LabelField,
  SelectField,
  TextareaField,
} from "@/components/ui/FromField.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import TripServices from "@/services/TripServices";
import { useTranslation } from "react-i18next";

const tripServices = new TripServices();

export default function EditVehicle({ data = {}, handleReload, onClose }) {
  const { t } = useTranslation();
  const { areasData, vehiclesData, employeesData, fetchData } = useGlobalData();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    vehicleId: "",
    vehicleArrangement: "",
    odometerStart: "",
    odometerEnd: "",
    driverId: "",
    helperId: "",
    tripSusAmount: "",
    outsideVehicleType: "",
    outsideVehicleSize: "",
    outsideDriverInfo: "",
    outsideHelperInfo: "",
  });

  console.log("v-data", data);

  /* fetch global data */
  useEffect(() => {
    if (!areasData?.length) fetchData("areas");
    if (!vehiclesData?.length) fetchData("vehicles");
    if (!employeesData?.length) fetchData("employees");
  }, []);

  /* set edit data */
  useEffect(() => {
    if (!data || Object.keys(data).length === 0) return;

    setFormData({
      vehicleArrangement: data.vehicle.vehicleArrangement ?? "",
      vehicleId: data.vehicle?.vehicle.id ?? "",
      odometerStart: data.vehicle.odometerStart ?? "",
      odometerEnd: data.vehicle.odometerEnd ?? "",
      driverId: data.vehicle.driver?.employeeId ?? "",
      helperId: data.vehicle.helper?.employeeId ?? "",
      tripSusAmount: data?.tripSuspensAmount ?? "",
      outsideVehicleType: data.vehicle.outsideVehicleType ?? "",
      outsideVehicleSize: data.vehicle.outsideVehicleSize ?? "",
      outsideDriverInfo: data.vehicle.outsideHelperInfo ?? "",
      outsideHelperInfo: data.vehicle.outsideDriverInfo ?? "",
    });
  }, [data]);

  /* change handler */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  /* submit */
  const handleSubmit = async () => {
    const payload = {
      tripId: data.id,
      vehicleId: formData.vehicleId,
      ...formData,
    };

    try {
      setLoading(true);
      const res = await tripServices.SingleVehicleUpdate(data.id, payload);
      handleReload?.(); // refresh list
      onClose?.(); // close modal
      console.log("res", res);
      setLoading(false);
    } catch (err) {
      console.log("err", err);
    }
    console.log("UPDATE PAYLOAD", payload);
  };

  console.log(formData);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Vehicle Arrangement */}
        <div>
          <LabelField htmlFor="vehicleArrangement">
            {t("tripInformationPage.vehicle_arrangement")}
          </LabelField>
          <SelectField
            name="vehicleArrangement"
            value={formData.vehicleArrangement}
            onChange={handleChange}
            options={[
              {
                label: t("tripInformationPage.own_vehicle"),
                value: "ownVehicle",
              },
              {
                label: t("tripInformationPage.market_vehicle"),
                value: "fromMarket",
              },
            ]}
          />
        </div>

        {formData.vehicleArrangement !== "fromMarket" && (
          <>
            {/* Vehicle */}
            <div>
              <LabelField htmlFor="vehicleId">
                {t("tripInformationPage.vehicle")}
              </LabelField>
              <SelectField
                name="vehicleId"
                value={formData.vehicleId}
                onChange={handleChange}
                options={vehiclesData}
              />
            </div>
          </>
        )}

        {formData.vehicleArrangement === "fromMarket" && (
          <>
            {/* Outside Vehicle Type */}
            <div>
              <LabelField htmlFor="outsideVehicleType">
                {t("tripInformationPage.outside_vehicle_type")}
              </LabelField>
              <InputField
                name="outsideVehicleType"
                value={formData.outsideVehicleType}
                onChange={handleChange}
              />
            </div>
          </>
        )}

        {/* Odometer Start */}
        <div>
          <LabelField htmlFor="odometerStart">
            {t("tripInformationPage.odometer_start")}
          </LabelField>
          <InputField
            name="odometerStart"
            value={formData.odometerStart}
            onChange={handleChange}
            type="number"
          />
        </div>

        {/* Odometer End */}
        <div>
          <LabelField htmlFor="odometerEnd">
            {t("tripInformationPage.odometer_end")} [
            {Number(formData.odometerEnd || 0) -
              Number(formData.odometerStart || 0)}{" "}
            km]
          </LabelField>
          <InputField
            name="odometerEnd"
            value={formData.odometerEnd}
            onChange={handleChange}
            type="number"
          />
        </div>

        {/*  QTY*/}
        <div>
          <LabelField htmlFor={"tripSusAmount"}>
            {t("tripInformationPage.suspense_amount")}
          </LabelField>
          <InputField
            id="tripSusAmount"
            name="tripSusAmount"
            value={formData.tripSusAmount || ""}
            onChange={handleChange}
            placeholder="00.00"
          />
        </div>

        {/* ================= OWN VEHICLE ================= */}
        {formData.vehicleArrangement === "ownVehicle" && (
          <>
            {/* Driver */}
            <div>
              <LabelField htmlFor="driverId">
                {t("tripInformationPage.driver")}
              </LabelField>
              <SelectField
                name="driverId"
                value={formData.driverId}
                onChange={handleChange}
                options={employeesData}
              />
            </div>

            {/* Helper */}
            <div>
              <LabelField htmlFor="helperId">
                {t("tripInformationPage.helper")}
              </LabelField>
              <SelectField
                name="helperId"
                value={formData.helperId}
                onChange={handleChange}
                options={employeesData}
              />
            </div>
          </>
        )}

        {/* ================= OUTSIDE VEHICLE ================= */}
        {formData.vehicleArrangement === "fromMarket" && (
          <>
            {/* Outside Vehicle Size */}
            <div>
              <LabelField htmlFor="outsideVehicleSize">
                {t("tripInformationPage.outside_vehicle_size")}
              </LabelField>
              <InputField
                name="outsideVehicleSize"
                value={formData.outsideVehicleSize}
                onChange={handleChange}
              />
            </div>

            {/* Outside Driver Info */}
            <div>
              <LabelField htmlFor="outsideDriverInfo">
                {t("tripInformationPage.outside_driver_info")}
              </LabelField>
              <InputField
                name="outsideDriverInfo"
                value={formData.outsideDriverInfo}
                onChange={handleChange}
              />
            </div>

            {/* Outside Helper Info / Note */}
            <div className="md:col-span-2">
              <LabelField htmlFor="outsideHelperInfo">
                {t("tripInformationPage.note_helper_info")}
              </LabelField>
              <TextareaField
                name="outsideHelperInfo"
                value={formData.outsideHelperInfo}
                onChange={handleChange}
                rows={3}
              />
            </div>
          </>
        )}
      </div>

      {/*/!* Submit *!/*/}
      <button
        className="mx-auto mt-6 flex items-center justify-center gap-2 rounded bg-blue-500 px-4 py-2 text-white disabled:opacity-70"
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
        )}
        {loading
          ? t("tripInformationPage.updating")
          : t("tripInformationPage.update")}
      </button>
    </div>
  );
}
