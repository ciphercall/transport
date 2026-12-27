export const PrintColumns = [
  {
    key: "tVehicleNo",
    label: "Vehicle No",
    default: true,
  },
  {
    key: "company.nameEn",
    label: "Company",
    default: true,
  },
  {
    key: "driver.employeeName",
    label: "Driver",
    default: true,
  },
  {
    key: "helper.employeeName",
    label: "Helper",
    default: true,
  },
  {
    key: "vehicleType.name",
    label: "Vehicle Type",
    default: true,
  },
  {
    key: "rent",
    label: "Rent",
    default: true,
  },
  {
    key: "color",
    label: "Color",
    default: true,
  },
  {
    key: "ownership",
    label: "Ownership",
    default: true,
  },
  {
    key: "status",
    label: "Status",
    default: true,
  },
  {
    key: "vehicleSize",
    label: "Vehicle Size",
    default: false,
  },
  {
    key: "fuelType",
    label: "Fuel Types",
    default: true,
    render: (row) =>
      Array.isArray(row?.fuelType) ? row.fuelType.join(", ") : "-",
  },
  {
    key: "vehicleCc",
    label: "Vehicle CC",
    default: false,
  },
  {
    key: "purchaseDate",
    label: "Purchase Date",
    default: false,
  },
  {
    key: "regNo",
    label: "Reg No",
    default: true,
  },
  {
    key: "numberPlate",
    label: "Number Plate",
    default: true,
  },
  {
    key: "chassisNumber",
    label: "Chassis Number",
    default: false,
  },
  {
    key: "engineNo",
    label: "Engine No",
    default: true,
  },
  {
    key: "tyreSize",
    label: "Tyre Size",
    default: false,
  },
  {
    key: "bodyType",
    label: "Body Type",
    default: false,
  },
  {
    key: "capacity",
    label: "Capacity",
    default: true,
    render: (row) => `${row?.capacity || 0} ${row?.capacityUnit || ""}`,
  },
  {
    key: "fuelTankCapacity",
    label: "Fuel Tank Capacity",
    default: false,
  },
  {
    key: "odometerUnit",
    label: "Odometer Unit",
    default: false,
  },
  {
    key: "currentOdometer",
    label: "Current Odometer",
    default: true,
    render: (row) => `${row?.currentOdometer || 0} ${row?.odometerUnit || ""}`,
  },
  {
    key: "totalKm",
    label: "Total KM",
    default: true,
  },
  {
    key: "totalFuel",
    label: "Total Fuel",
    default: true,
  },
  {
    key: "totalExp",
    label: "Total Expense",
    default: true,
  },
  {
    key: "notes",
    label: "Notes",
    default: true,
  },
];
