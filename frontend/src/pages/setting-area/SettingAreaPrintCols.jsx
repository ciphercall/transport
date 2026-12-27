export const getSettingAreaPrintCols = (t, isBangla) => [
  { key: "id", label: t("id"), default: true },

  {
    key: "area_name_en",
    label: `${t("areaName")} (${t("englishShort")})`,
    default: !isBangla,
    render: (item) => item.area_name_en || item.area_name_bn || "—",
  },
  {
    key: "area_name_bn",
    label: `${t("areaName")} (${t("banglaShort")})`,
    default: isBangla,
    render: (item) => item.area_name_bn || item.area_name_en || "—",
  },

  {
    key: "type",
    label: t("areaType"),
    default: false,
    render: (item) => t(item.type, { defaultValue: item.type || "—" }),
  },

  { key: "division.name", label: t("division"), default: true },
  { key: "district.name", label: t("district"), default: true },
  { key: "upazila.name", label: t("upazila"), default: false },

  { key: "address", label: t("address"), default: true },

  {
    key: "company.nameEn",
    label: t("company"),
    default: false,
    render: (item) =>
      (isBangla ? item.company?.nameBn : item.company?.nameEn) ||
      item.company?.nameEn ||
      "—",
  },

  { key: "sector.name", label: t("sector"), default: false },

  { key: "latitude", label: t("latitude"), default: false },
  { key: "longitude", label: t("longitude"), default: false },

  { key: "cr_by", label: t("created"), default: false },
  { key: "app_by", label: t("approved"), default: false },

  {
    key: "status",
    label: t("status"),
    default: true,
    render: (item) =>
      t(item.status?.toLowerCase(), { defaultValue: item.status || "—" }),
  },

  { key: "created_at", label: t("createdAt"), default: false },
];
