import permissions from "@/constant/permissions";

export const actions = [
  {
    name: "status",
    labelKey: "tripCustomerBills.status_action",
    icon: "heroicons-outline:cog",
    value: "status",
    permission: permissions.tripCustomerBill.status,
  },
  {
    name: "edit",
    labelKey: "tripCustomerBills.edit",
    icon: "heroicons:pencil-square",
    value: "edit",
    permission: permissions.tripCustomerBill.update,
  },
  {
    name: "view",
    labelKey: "tripCustomerBills.view",
    icon: "heroicons-outline:eye",
    value: "view",
    permission: permissions.tripCustomerBill.read,
  },
  {
    name: "delete",
    labelKey: "tripCustomerBills.delete",
    icon: "heroicons-outline:trash",
    value: "delete",
    permission: permissions.tripCustomerBill.delete,
  },
];
