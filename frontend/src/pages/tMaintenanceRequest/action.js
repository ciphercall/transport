import permissions from "@/constant/permissions";

export const actions = [
  {
    name: "status",
    labelKey: "maintenanceRequest.update_status",
    icon: "heroicons-outline:cog",
    value: "status",
    permission: permissions.maintenanceRequest.status,
  },
  {
    name: "edit",
    labelKey: "maintenanceRequest.edit",
    icon: "heroicons:pencil-square",
    value: "edit",
    permission: permissions.maintenanceRequest.update,
  },
  {
    name: "view",
    labelKey: "maintenanceRequest.view",
    icon: "heroicons-outline:eye",
    value: "view",
    permission: permissions.maintenanceRequest.read,
  },
  {
    name: "delete",
    labelKey: "maintenanceRequest.delete",
    icon: "heroicons-outline:trash",
    value: "delete",
    permission: permissions.maintenanceRequest.delete,
  },
];
