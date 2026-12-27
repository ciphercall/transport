import permissions from "@/constant/permissions";

export const actions = [
  {
    name: "edit",
    labelKey: "fuelPage.edit_action",
    icon: "heroicons:pencil-square",
    value: "edit",
    permission: permissions.fuelInfo.update,
  },
  {
    name: "view",
    labelKey: "fuelPage.view_action",
    icon: "heroicons-outline:eye",
    value: "view",
    permission: permissions.fuelInfo.read,
  },
  {
    name: "delete",
    labelKey: "fuelPage.delete_action",
    icon: "heroicons-outline:trash",
    value: "delete",
    permission: permissions.fuelInfo.delete,
  },
];
