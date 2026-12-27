import { useState, useEffect } from "react";
import OtherCost from "@/pages/tFuel/OtherCost.jsx";
import FuelFrom from "@/pages/tFuel/from/FuelFrom.jsx";
import BackButton from "@/components/ui/BackButton.jsx";
import FuelDetails from "@/pages/tFuel/FuelDetails.jsx";
import { useTranslation } from "react-i18next";

export default function CreateFuel({ FuelData, type }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    station_id: "",
    vehicle_id: "",
    trip_id: "",
    driver_id: "",
    issue_date: new Date().toISOString().slice(0, 10),
    issue_type: "trip_return_full",
    tank_capacity: "",
    odometer: "",
    remarks: "",
    fuel_name: "",
    quantity: "",
    unit_price: "",
    total_cost: "",
  });

  const [lastOdometer, setLastOdometer] = useState({
    start: 0,
    end: 0,
  });

  // =========================================================================
  // Auto-fill for update mode
  // =========================================================================
  useEffect(() => {
    if (type === "update" && FuelData) {
      setFormData({
        id: FuelData.id || "",
        station_id: FuelData.sector?.id || "",
        vehicle_id: FuelData.vehicle?.id || "",
        trip_id: FuelData.trip?.id || "",
        driver_id: FuelData.employee?.employeeId || "",
        issue_date: FuelData.issue_date?.slice(0, 10) || "",
        issue_type: FuelData.issue_type || "",
        odometer: FuelData.odometer || "",
        remarks: FuelData.remarks || "",
        fuel_name: FuelData.product?.id || "",
        quantity: FuelData.quantity || "",
        unit_price: FuelData.unit_price || "",
        total_cost: FuelData.total_cost || "",
      });
    }
  }, [FuelData, type]);

  return (
    <>
      <div className="flex justify-between pb-4">
        <p className="text-2xl font-semibold">
          {t(
            type === "update"
              ? "fuelIssuePage.update_fuel"
              : "fuelIssuePage.create_fuel",
          )}
        </p>
        <BackButton link="/fuel-info" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="col-span-2 space-y-4">
          {/* Fuel form inputs */}
          <FuelFrom
            setLastOdometer={setLastOdometer}
            lastOdometer={lastOdometer}
            type={type}
            formData={formData}
            setFormData={setFormData}
          />
          <div className="block md:hidden">
            <FuelDetails data={formData} />
          </div>

          {/* Other cost actions (submit/reset) */}
          <OtherCost
            formData={formData}
            setFormData={setFormData}
            type={type}
            lastOdometer={lastOdometer}
          />
        </div>

        <div className="col-span-1 hidden md:block">
          {/* Vehicle details */}
          <FuelDetails data={formData} />
        </div>
      </div>
    </>
  );
}
