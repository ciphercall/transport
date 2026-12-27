import React, { useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { PrinterIcon } from "@heroicons/react/24/solid";
import HeaderCom from "@/components/printing/HeaderCom.jsx";
import PrintFooter from "@/components/printing/PrintFooter.jsx";
import { formatDateTime } from "@/utils/date.js";

export default function ViewPrint({
  data,
  poweredBy = "PPHL Transport",
  trips,
  checkData,
}) {
  const componentRef = useRef();

  const printFn = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `Vehicle-${data?.vehicle?.tVehicleNo || "Details"}`,
  });
  const tripData = trips?.data[0]?.details?.trips;

  const vehicle = data?.vehicle;

  const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString() : "-";
  const format = (num) => `৳${Number(num).toLocaleString()}`;

  // ✅ CALCULATE TOTALS
  const totals = tripData?.reduce(
    (acc, trip) => {
      const f = trip.financials || {};

      acc.qty += Number(trip?.qty || 0);
      acc.tSup += Number(f?.expense?.supplierBillExpense || 0);
      acc.tCus += Number(f?.income?.customerBillIncome || 0);
      acc.tFuel += Number(f?.fuel?.totalFuelCost || 0);
      acc.tExp += Number(f?.expense?.tripExpense || 0);
      acc.tInc += Number(f?.income?.totalIncome || 0);
      acc.profit += Number(f?.profitLoss || 0);

      return acc;
    },
    {
      qty: 0,
      tSup: 0,
      tCus: 0,
      tFuel: 0,
      tExp: 0,
      tInc: 0,
      profit: 0,
    },
  );

  return (
    <>
      {/* Print Button */}
      <div className="mb-4 flex justify-end p-6">
        <PrinterIcon
          onClick={printFn}
          className="h-7 w-7 cursor-pointer text-blue-600 hover:text-green-600"
        />
      </div>

      {/* Printable Content */}
      <div className="hidden print:block">
        <div ref={componentRef} className="text-sm text-gray-800">
          <style>{`
            @page { size: A4 portrait; margin: 6mm; }
            @media print {
              table { width: 100%; border-collapse: collapse; }
              th, td { border: 1px solid #ccc; padding: 6px; font-size: 12px; }
              th { background: #f2f2f2; }
            }
          `}</style>

          <HeaderCom />

          {/* Title */}
          <div className="border-b pb-3 text-center">
            <h1 className="text-lg font-bold uppercase">Vehicle Information</h1>
          </div>

          {/* Vehicle Header Info */}
          <div className="mt-4 rounded border p-3">
            <h2 className="mb-2 border-b pb-1 text-sm font-semibold uppercase">
              Vehicle Details
            </h2>

            <div className="grid grid-cols-3 gap-x-4 gap-y-1 text-xs">
              <div>
                <strong>Vehicle No:</strong> {vehicle?.tVehicleNo}
              </div>
              <div>
                <strong>V Type:</strong> {vehicle?.vehicleType?.name}
              </div>
              <div>
                <strong>Number Plate:</strong> {vehicle?.numberPlate}
              </div>
              <div>
                <strong>Company:</strong> {vehicle?.company?.nameEn}
              </div>
              <div>
                <strong>Driver:</strong> {vehicle?.driver?.employeeName}
              </div>
              <div>
                <strong>Helper:</strong> {vehicle?.helper?.employeeName}
              </div>
              <div>
                <strong>Vehicle Size:</strong> {vehicle?.vehicleSize}
              </div>
              <div>
                <strong>Body Type:</strong> {vehicle?.bodyType}
              </div>
              <div>
                <strong>Ownership:</strong> {vehicle?.ownership}
              </div>

              <div>
                <strong>Capacity:</strong> {vehicle?.capacity}{" "}
                {vehicle?.capacityUnit}
              </div>
              <div>
                <strong>Vehicle CC:</strong> {vehicle?.vehicleCc}
              </div>
              <div>
                <strong>Odometer:</strong> {vehicle?.currentOdometer}{" "}
                {vehicle?.odometerUnit}
              </div>
              <div>
                <strong>Fuel Type:</strong> {vehicle?.fuelType?.join(", ")}
              </div>

              <div>
                <strong>Fuel Tank:</strong> {vehicle?.fuelTankCapacity} L
              </div>
              <div>
                <strong>Purchase Date:</strong>{" "}
                {formatDate(vehicle?.purchaseDate)}
              </div>

              <div>
                <strong>Reg No:</strong> {vehicle?.regNo}
              </div>
              <div>
                <strong>Chassis No:</strong> {vehicle?.chassisNumber}
              </div>
              <div>
                <strong>Engine No:</strong> {vehicle?.engineNo}
              </div>

              <div>
                <strong>Tyre Size:</strong> {vehicle?.tyreSize}
              </div>
              <div>
                <strong>Rent:</strong> {vehicle?.rent}
              </div>
              <div>
                <strong>Color:</strong> {vehicle?.color}
              </div>

              <div>
                <strong>GPS Device:</strong> {vehicle?.gpsDeviceId || "-"}
              </div>

              <div>
                <strong>SIM Number:</strong> {vehicle?.simNumber || "-"}
              </div>

              <div>
                <strong>Model ID:</strong> {vehicle?.vehicleModelId}
              </div>
              <div>
                <strong>Status:</strong> {vehicle?.status}
              </div>
              <div className="col-span-2">
                <strong>Notes:</strong> {vehicle?.notes || "-"}
              </div>
            </div>
          </div>

          {/* Documents Table */}
          {checkData?.document && (
            <div className="mt-6">
              <h2 className="mb-2 text-sm font-semibold uppercase">
                Vehicle Documents
              </h2>

              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Type</th>
                    <th>Doc No</th>
                    <th>Issue Date</th>
                    <th>Expiry Date</th>
                    <th>Reminder</th>
                    <th>Status</th>
                    <th>Reference</th>
                  </tr>
                </thead>

                <tbody>
                  {data?.documents?.length ? (
                    data.documents.map((doc, index) => (
                      <tr key={doc.id}>
                        <td>{index + 1}</td>
                        <td className="capitalize">{doc.type}</td>
                        <td>{doc.docNo}</td>
                        <td>{formatDate(doc.issueDate)}</td>
                        <td>{formatDate(doc.expiryDate)}</td>
                        <td>{doc.reminderDaysBefore}</td>
                        <td className="capitalize">{doc.status}</td>
                        <td>{doc.reference || "-"}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" className="text-center">
                        No documents found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {checkData?.tripSummary && (
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Trip Summary</h2>

                <div className="flex gap-4">
                  {trips.data[0].draft && (
                    <p className="bg-gray-400 px-2 py-1 text-sm text-gray-50">
                      Draft: {trips.data[0].draft}
                    </p>
                  )}
                  {trips.data[0].inTransit && (
                    <p className="bg-gray-400 px-2 py-1 text-sm text-gray-50">
                      In Transit: {trips.data[0].inTransit}
                    </p>
                  )}
                </div>
              </div>
              <table className="min-w-full border text-xs">
                <thead className="bg-green-600/20 text-left">
                  <tr>
                    <th className="p-2">Trip</th>
                    <th className="p-2">Load Date</th>
                    <th className="p-2">Unload Date</th>
                    <th className="p-2">Driver</th>
                    <th className="p-2">Helper</th>
                    <th className="p-2">Customer</th>
                    <th className="p-2">Supplier</th>
                    <th className="p-2">Qty</th>
                    <th className="p-2">T-Sup</th>
                    <th className="p-2">T-Cus</th>
                    <th className="p-2">T-Fuel</th>
                    <th className="p-2">T-Exp</th>
                    <th className="p-2">T-Inc</th>
                    <th className="p-2">Pro/Loss</th>
                  </tr>
                </thead>

                <tbody>
                  {tripData?.map((trip) => {
                    const f = trip.financials;

                    return (
                      <tr key={trip.id} className="border-t">
                        <td className="p-2 font-medium">
                          {trip.tripTitle} | {trip.tripCode}
                        </td>
                        <td className="p-2">
                          {formatDateTime(trip.startDateTime)}
                        </td>
                        <td className="p-2">
                          {formatDateTime(trip.unloadDateTime)}
                        </td>
                        <td className="p-2">{trip.driverName}</td>
                        <td className="p-2">{trip.helperName}</td>
                        <td className="p-2">{trip.customerName}</td>
                        <td className="p-2">{trip.supplierName}</td>

                        <td className="p-2">{trip.qty}</td>
                        <td className="p-2">
                          {format(f?.expense?.supplierBillExpense)}
                        </td>
                        <td className="p-2">
                          {format(f?.income?.customerBillIncome)}
                        </td>
                        <td className="p-2">
                          {format(f?.fuel?.totalFuelCost)}
                        </td>
                        <td className="p-2">
                          {format(f?.expense?.tripExpense)}
                        </td>
                        <td className="p-2">
                          {format(f?.income?.totalIncome)}
                        </td>

                        <td
                          className={`p-2 font-semibold ${
                            f?.profitLoss >= 0
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {format(f?.profitLoss)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>

                {/* ✅ FOOTER TOTAL */}
                <tfoot className="bg-green-600/10 font-semibold">
                  <tr>
                    <td colSpan="7" className="p-2 text-right">
                      Total
                    </td>

                    <td className="p-2">{totals?.qty}</td>
                    <td className="p-2">{format(totals?.tSup)}</td>
                    <td className="p-2">{format(totals?.tCus)}</td>
                    <td className="p-2">{format(totals?.tFuel)}</td>
                    <td className="p-2">{format(totals?.tExp)}</td>
                    <td className="p-2">{format(totals?.tInc)}</td>

                    <td
                      className={`p-2 ${
                        totals?.profit >= 0 ? "text-green-700" : "text-red-700"
                      }`}
                    >
                      {format(totals?.profit)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}

          {/* Footer */}
          <PrintFooter
            title={[
              "Prepared By",
              "Approved By",
              "Delivered By",
              "Received By",
            ]}
            className="grid-cols-4"
          />

          <div className="mt-6 flex justify-between pt-3 text-xs">
            <span>Created By: {data?.crBy || "-"}</span>
            <span>Powered by {poweredBy}</span>
          </div>
        </div>
      </div>
    </>
  );
}
