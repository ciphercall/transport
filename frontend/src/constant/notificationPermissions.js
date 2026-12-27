// The server assigns numeric IDs when an admin creates a permission.
export const notificationPermissions = [
  ["trip.approval_requested", "Trip approval requested"],
  ["trip.approved", "Trip approved"],
  ["trip.cancelled", "Trip cancelled"],
  ["trip.settlement_pending", "Trip settlement pending"],
  ["trip.settlement_completed", "Trip settlement completed"],
  ["trip.settlement_overdue", "Trip settlement overdue"],
  ["vehicle.fitness_expiring", "Vehicle fitness expiring"],
  ["vehicle.insurance_expiring", "Vehicle insurance expiring"],
  ["maintenance.due", "Maintenance due"],
  ["fuel.anomaly_detected", "Fuel anomaly detected"],
].map(([event, label]) => ({
  name: event + ".notify",
  label,
  description: "Receive notifications for " + label.toLowerCase() + ".",
}));

export function notificationPermission(value) {
  const name = value?.trim().toLowerCase();
  if (!/^[a-z][a-z0-9_-]*(?:\.[a-z0-9_-]+)*\.notify$/.test(name)) return;
  return (
    notificationPermissions.find((p) => p.name === name) ?? {
      name,
      label: name
        .slice(0, -7)
        .replace(/[._-]+/g, " ")
        .replace(/^./, (c) => c.toUpperCase()),
      custom: true,
    }
  );
}
