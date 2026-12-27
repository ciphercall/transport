import React from "react";
import VehicleTripPieChart from "@/pages/tp-vehicle/VehicleTripPieChart.jsx";

export default function VehicleView({ data, trips }) {
  const vehicle = trips?.data?.[0];
  const summary = trips?.summary;
  console.log("vehicle", summary);

  const kmpl = vehicle?.totalOdometer / summary?.totalFuelQty;
  const kmplInfo = vehicle?.kmplInfo?.[0]?.fuelInfo || [];

  return (
    <div className="grid grid-cols-1 gap-6 rounded-lg border border-green-500 bg-green-800/20 p-4 sm:p-6 md:grid-cols-2 xl:grid-cols-3">
      {/* Chart */}
      <div className="flex w-full justify-center xl:col-span-1">
        <div className="w-full max-w-[300px] sm:max-w-[400px]">
          <VehicleTripPieChart
            chartData={data?.vehicleTripFinancialSummary}
            className="w-full"
            title={true}
          />
        </div>
      </div>

      {/* Basic Info */}
      <div className="space-y-3 text-sm">
        <p>
          <strong>ID:</strong> {data?.id}
        </p>
        <p>
          <strong>Vehicle No:</strong> {data?.tVehicleNo}
        </p>
        <p>
          <strong>Vehicle Type:</strong> {data?.vehicleType?.name}
        </p>
        <p>
          <strong>Model ID:</strong> {data?.vehicleModelId}
        </p>
        <p>
          <strong>Vehicle Size:</strong> {data?.vehicleSize}
        </p>
        <p>
          <strong>Vehicle CC:</strong> {data?.vehicleCc}
        </p>
        <p>
          <strong>Registration No:</strong> {data?.regNo}
        </p>
        <p>
          <strong>Number Plate:</strong> {data?.numberPlate}
        </p>
        <p>
          <strong>Chassis Number:</strong> {data?.chassisNumber}
        </p>
        <p>
          <strong>Engine No:</strong> {data?.engineNo}
        </p>
      </div>

      {/* Extra Info */}
      <div className="space-y-3 text-sm">
        <p>
          <strong>Company:</strong> {data?.company?.nameEn}
        </p>
        <p>
          <strong>Driver:</strong> {data?.driver?.employeeName}
        </p>
        <p>
          <strong>Helper:</strong> {data?.helper?.employeeName}
        </p>
        <p>
          <strong>Rent:</strong> {data?.rent}
        </p>
        <p>
          <strong>Color:</strong> {data?.color}
        </p>
        <p>
          <strong>Tyre Size:</strong> {data?.tyreSize}
        </p>
        <p>
          <strong>Ownership:</strong> {data?.ownership}
        </p>
        <p>
          <strong>SIM Number:</strong> {data?.simNumber}
        </p>
        <p>
          <strong>Body Type:</strong> {data?.bodyType}
        </p>
      </div>

      {/* More Info */}
      <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-5 xl:col-span-3">
        <p>
          <strong>Capacity:</strong> {data?.capacity} {data?.capacityUnit}
        </p>
        <p>
          <strong>Fuel Type:</strong> {data?.fuelType?.join(", ")}
        </p>
        <p>
          <strong>KMPL: </strong>
          {Number(kmpl || 0).toFixed(2)} km
        </p>
        <p>
          <strong>S.KMPL:</strong>{" "}
          {(kmplInfo || [])
            .map((item) => `${item.fuel_type}-${item.standard_kmpl}`)
            .join(", ") || "0"}
        </p>
        <p>
          <strong>T-Fuel:</strong> {data?.totalFuel || 0}
        </p>
        <p>
          <strong>T-Exp:</strong> {data?.totalExp || 0}
        </p>
        <p>
          <strong>T-KM:</strong> {data?.totalKm || 0}
        </p>
        <p>
          <strong>Fuel Tank Capacity:</strong> {data?.fuelTankCapacity}
        </p>
        <p>
          <strong>Status:</strong> {data?.status}
        </p>
        <p>
          <strong>Notes:</strong> {data?.notes}
        </p>
        <p>
          <strong>Created At:</strong>{" "}
          {new Date(data?.created_at).toLocaleString()}
        </p>
        <p>
          <strong>Updated At:</strong>{" "}
          {new Date(data?.updated_at).toLocaleString()}
        </p>
      </div>
    </div>
  );
}
