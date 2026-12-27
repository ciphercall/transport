import React from "react";

export const VehiclePrint = React.forwardRef(function Receipt(
  { data, badge },
  ref,
) {
  if (!data) return null;
  return (
    <div
      ref={ref}
      className="mx-auto w-full border border-gray-300 bg-white p-6 text-gray-800"
    >
      <div className="mb-2 flex justify-between">
        <h2 className="text-lg font-bold">Vehicle ID: {data.id}</h2>
        <span className="text-sm text-gray-500">{badge}</span>
      </div>
      <p>Status: {data.status}</p>
      <p>Vehicle No: {data.tVehicleNo}</p>
      <p>Color: {data.color}</p>
      <p>Vehicle Size: {data.vehicleSize}</p>
      <p>Ownership: {data.ownership}</p>
      <p>
        Fuel Types:{" "}
        {Array.isArray(data.fuelType) ? data.fuelType.join(", ") : "N/A"}
      </p>
      <p>Created: {new Date(data.created_at).toLocaleString()}</p>
    </div>
  );
});
