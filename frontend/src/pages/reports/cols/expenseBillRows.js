export function expenseBillRows(trips = []) {
  return trips.flatMap((trip) => {
    const details = Array.isArray(trip.data) && trip.data.length ? trip.data : [null];
    return details.map((expense) => {
      const row = { ...trip, ...(expense || {}) };
      return {
        ...row,
        tripDisplay: `[${row.tripCode || ""}] ${row.tripTitle || ""}`,
        vehicleTypeLabel: ({ ownVehicle: "Own Vehicle", outsideVehicle: "Outside Vehicle" })[row.vehicleArrangement] || row.vehicleArrangement,
        voucherNo: expense?.voucherNo ?? trip.tripVoucherNo,
        totalAmount: expense ? expense.amount : trip.totalAmount,
      };
    });
  });
}
