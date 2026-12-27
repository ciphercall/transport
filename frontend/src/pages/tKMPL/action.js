import permissions from "@/constant/permissions";

export const actions = [
  {
    name: "status",
    labelKey: "kmplPage.updateStatus",
    icon: "heroicons:pencil-square",
    value: "status",
    permission: permissions.kmpl.status,
  },
  {
    name: "view",
    labelKey: "kmplPage.viewAction",
    icon: "heroicons-outline:eye",
    value: "view",
    permission: permissions.kmpl.read,
  },
  {
    name: "edit",
    labelKey: "kmplPage.editAction",
    icon: "heroicons:pencil-square",
    value: "edit",
    permission: permissions.kmpl.update,
  },
  {
    name: "delete",
    labelKey: "kmplPage.deleteAction",
    icon: "heroicons-outline:trash",
    value: "delete",
    permission: permissions.kmpl.delete,
  },
];
