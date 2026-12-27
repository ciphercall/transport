export const itemMovementsPrintCols = [
  { key: "reqNo", label: "Request No", labelKey: "productStoreRequestPage.view.requestNo", default: true },

  { key: "company.nameEn", label: "Company", labelKey: "productStoreRequestPage.table.company", default: true },
  { key: "sector.name", label: "Sector", labelKey: "productStoreRequestPage.table.sector", default: true },
  { key: "department.name", label: "Department", labelKey: "productStoreRequestPage.table.department", default: false },

  { key: "vehicle.tVehicleNo", label: "Vehicle", labelKey: "productStoreRequestPage.table.vehicle", default: true },

  { key: "maintenanceJob.job_title", label: "Maintenance Job", labelKey: "productStoreRequestPage.filters.maintenanceJob", default: true },

  { key: "srcWarehouse.name", label: "Source Warehouse", labelKey: "productStoreRequestPage.view.sourceWarehouse", default: true },
  { key: "desWarehouse.name", label: "Destination Warehouse", labelKey: "productStoreRequestPage.view.destinationWarehouse", default: true },

  { key: "requestType", label: "Request Type", labelKey: "productStoreRequestPage.table.requestType", default: true },
  { key: "destinationType", label: "Destination Type", labelKey: "productStoreRequestPage.view.destinationType", default: true },

  { key: "priority", label: "Priority", labelKey: "productStoreRequestPage.table.priority", default: true },

  { key: "requestDate", label: "Request Date", labelKey: "productStoreRequestPage.table.requestDate", default: true },
  { key: "neededByDate", label: "Needed By", labelKey: "productStoreRequestPage.table.neededBy", default: true },

  { key: "totalItems", label: "Total Items", labelKey: "productStoreRequestPage.view.totalItems", default: true },
  { key: "totalRequestedQty", label: "Total Requested Qty", labelKey: "productStoreRequestPage.view.totalRequestedQty", default: true },
  { key: "estimatedValue", label: "Estimated Value", labelKey: "productStoreRequestPage.view.estimatedValue", default: true },

  { key: "requested_by", label: "Requested By", labelKey: "productStoreRequestPage.table.requestedBy", default: false },

  { key: "status", label: "Status", labelKey: "productStoreRequestPage.table.status", default: true },

  // custom rendering
  { key: "details", label: "Requested Parts", labelKey: "productStoreRequestPage.view.requestedParts", default: true },
];
