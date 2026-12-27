import permissions from "@/constant/permissions";
export const actions = [
  {
    name: "status",
    labelKey: "tripSupplierBills.status_action",
    icon: "heroicons-outline:cog",
    value: "status",
    permission: permissions.tripSupplierBill.status,
  },
  {
    name: "edit",
    labelKey: "tripSupplierBills.edit",
    icon: "heroicons:pencil-square",
    value: "edit",
    permission: permissions.tripSupplierBill.update,
  },
  {
    name: "view",
    labelKey: "tripSupplierBills.view",
    icon: "heroicons-outline:eye",
    value: "view",
    permission: permissions.tripSupplierBill.read,
  },
  {
    name: "delete",
    labelKey: "tripSupplierBills.delete",
    icon: "heroicons-outline:trash",
    value: "delete",
    permission: permissions.tripSupplierBill.delete,
  },
];
