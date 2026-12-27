import permissions from "@/constant/permissions";

export const actions = [
  {
    name: "status",
    icon: "heroicons:pencil-square",
    value: "status",
    permission: permissions.maintenance.status,
  },
  {
    name: "view",
    icon: "heroicons-outline:eye",
    value: "view",
    permission: permissions.maintenance.read,
  },
  {
    name: "delete",
    icon: "heroicons-outline:trash",
    value: "delete",
    permission: permissions.maintenance.delete,
  },
];
