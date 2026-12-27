import permissions from "@/constant/permissions";

export const actions = [
  {
    name: "status",
    icon: "heroicons-outline:cog",
    value: "status",
    permission: permissions.vehicleInfo.status,
  },
  {
    name: "edit",
    icon: "heroicons:pencil-square",
    value: "edit",
    permission: permissions.vehicleInfo.update,
  },
  {
    name: "view",
    icon: "heroicons-outline:eye",
    value: "view",
    permission: permissions.vehicleInfo.read,
  },
  {
    name: "delete",
    icon: "heroicons-outline:trash",
    value: "delete",
    permission: permissions.vehicleInfo.delete,
  },
];
