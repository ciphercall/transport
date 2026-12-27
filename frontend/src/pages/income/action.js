import permissions from "@/constant/permissions";

export const actions = [
  {
    name: "status",
    icon: "heroicons:pencil-square",
    value: "status",
    permission: permissions.incomeInfo.status,
  },
  {
    name: "edit",
    icon: "heroicons:pencil-square",
    value: "edit",
    permission: permissions.incomeInfo.update,
  },
  {
    name: "view",
    icon: "heroicons-outline:eye",
    value: "view",
    permission: permissions.incomeInfo.read,
  },
  {
    name: "delete",
    icon: "heroicons-outline:trash",
    value: "delete",
    permission: permissions.incomeInfo.delete,
  },
];
