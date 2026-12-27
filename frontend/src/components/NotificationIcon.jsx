import React from "react";
import {
  BellIcon,
  ClipboardDocumentCheckIcon,
  CalendarDaysIcon,
  TruckIcon,
  ShieldCheckIcon,
  BanknotesIcon,
  ClockIcon,
  WrenchScrewdriverIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";

const types = {
  "trip.approval_requested": [ClipboardDocumentCheckIcon, "blue"],
  "trip.approved": [TruckIcon, "green"],
  "trip.cancelled": [XCircleIcon, "rose"],
  "trip.settlement_pending": [BanknotesIcon, "gold"],
  "trip.settlement_completed": [CheckCircleIcon, "green"],
  "trip.settlement_overdue": [ClockIcon, "rose"],
  "vehicle.fitness_expiring": [CalendarDaysIcon, "gold"],
  "vehicle.insurance_expiring": [ShieldCheckIcon, "purple"],
  "maintenance.due": [WrenchScrewdriverIcon, "rose"],
  "fuel.anomaly_detected": [ExclamationTriangleIcon, "gold"],
};

export default function NotificationIcon({ item }) {
  const key = item?.event?.replace(/^transport\./, "");
  const [Icon, tone] = types[key] ?? [BellIcon, "green"];
  return (
    <span className="pcns-icon" data-tone={tone}>
      <Icon />
    </span>
  );
}
