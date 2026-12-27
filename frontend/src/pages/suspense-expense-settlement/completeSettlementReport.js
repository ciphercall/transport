// Keep the selected settlement intact while filling trip-only bill/fuel rows.
export async function completeSettlementReport(record, getTrip) {
  if (!record) return record;
  const nested = Boolean(record.settlement);
  const trip = nested ? record : record.trip;
  const tripId = trip?.id;
  if (
    !tripId ||
    ["clients", "suppliers", "expenses", "fuels", "tripFuelDetails"].every(
      (key) => Array.isArray(trip[key]),
    )
  )
    return record;
  try {
    const details = await getTrip(tripId);
    if (!details || String(details.id) !== String(tripId))
      throw new Error("Trip details unavailable");
    return {
      ...trip,
      ...details,
      totals: { ...trip?.totals, ...details.totals },
      settlement: nested ? record.settlement : record,
    };
  } catch {
    // A failure to enrich the trip must not discard a valid settlement.
    return { ...record, _tripDetailsUnavailable: true };
  }
}
