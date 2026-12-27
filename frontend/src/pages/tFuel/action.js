import permissions from "@/constant/permissions";

export const actions = [
  {
    name: "status",
    labelKey: "fuelIssuePage.status_action",
    icon: "heroicons:pencil-square",
    value: "status",
    permission: permissions.fuel.status,
  },
  {
    name: "edit",
    labelKey: "fuelIssuePage.edit_action",
    icon: "heroicons:pencil-square",
    value: "edit",
    permission: permissions.fuel.update,
  },
  {
    name: "view",
    labelKey: "fuelIssuePage.view_action",
    icon: "heroicons-outline:eye",
    value: "view",
    permission: permissions.fuel.read,
  },
  {
    name: "delete",
    labelKey: "fuelIssuePage.delete_action",
    icon: "heroicons-outline:trash",
    value: "delete",
    permission: permissions.fuel.delete,
  },
];
