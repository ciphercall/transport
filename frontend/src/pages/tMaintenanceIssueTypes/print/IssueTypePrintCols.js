export const IssueTypePrintCols = [
  { key: "id", label: "ID", labelKey: "issueTypePage.id", default: false },

  { key: "code", label: "Code", labelKey: "issueTypePage.code", default: true },

  { key: "name", label: "Name", labelKey: "issueTypePage.name", default: true },

  {
    key: "company.nameEn",
    label: "Company",
    labelKey: "issueTypePage.company",
    default: true,
  },

  { key: "category", label: "Category", labelKey: "issueTypePage.category", default: true },

  {
    key: "severity_default",
    label: "Severity",
    labelKey: "issueTypePage.severity",
    default: false,
  },

  {
    key: "sort_order",
    label: "Sort Order",
    labelKey: "issueTypePage.sort_order",
    default: false,
  },

  {
    key: "is_active",
    label: "Status",
    labelKey: "issueTypePage.status",
    default: true,
    format: (value) => (value ? "Active" : "Inactive"),
  },

  {
    key: "description",
    label: "Description",
    labelKey: "issueTypePage.description",
    default: false,
  },

  {
    key: "created_at",
    label: "Created At",
    labelKey: "issueTypePage.created_at",
    default: false,
    format: (value) => (value ? new Date(value).toLocaleDateString() : "-"),
  },
];
