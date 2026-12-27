import permissions from "@/constant/permissions";

export const actions = [
  {
    name: "status",
    labelKey: "tripSettlements.status_action",
    icon: "heroicons:pencil-square",
    value: "status",
    permission: permissions.maintenance.status,
  },
  {
    name: "view",
    labelKey: "tripSettlements.view",
    icon: "heroicons-outline:eye",
    value: "view",
    permission: permissions.maintenance.read,
  },
  {
    name: "delete",
    labelKey: "tripSettlements.delete",
    icon: "heroicons-outline:trash",
    value: "delete",
    permission: permissions.maintenance.delete,
  },
];
