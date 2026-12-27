import permissions from "@/constant/permissions";

export const actions = [
  {
    name: "status",
    icon: "heroicons-outline:cog",
    value: "status",
    permission: permissions.maintenanceRequest.status,
  },
  // {
  //   name: "edit",
  //   icon: "heroicons:pencil-square",
  //   value: "edit",
  //   permission: permissions.maintenanceRequest.update,
  // },
  {
    name: "view",
    icon: "heroicons-outline:eye",
    value: "view",
    permission: permissions.maintenanceRequest.read,
  },
  // {
  //   name: "delete",
  //   icon: "heroicons-outline:trash",
  //   value: "delete",
  //   permission: permissions.maintenanceRequest.delete,
  // },
];
