import permissions from "@/constant/permissions";

export const actions = [
  {
    name: "status",
    labelKey: "workshopPage.update_status",
    icon: "heroicons-outline:cog",
    value: "status",
    permission: permissions.maintenanceRequest.status,
  },
  {
    name: "edit",
    labelKey: "workshopPage.edit_action",
    icon: "heroicons:pencil-square",
    value: "edit",
    permission: permissions.maintenanceRequest.update,
  },
  {
    name: "view",
    labelKey: "workshopPage.view_action",
    icon: "heroicons-outline:eye",
    value: "view",
    permission: permissions.maintenanceRequest.read,
  },
  {
    name: "delete",
    labelKey: "workshopPage.delete_action",
    icon: "heroicons-outline:trash",
    value: "delete",
    permission: permissions.maintenanceRequest.delete,
  },
];
