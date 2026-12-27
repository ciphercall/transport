export const ItemStockPrintCols = [
  { key: "status", label: "Status", default: true },
  { key: "id", label: "ID", default: false },
  { key: "usageType", label: "Usage Type", default: true },
  { key: "qty", label: "Quantity", default: true },

  { key: "company.nameEn", label: "Company", default: true },
  { key: "vehicle.tVehicleNo", label: "Vehicle", default: true },

  { key: "product.productName", label: "Product", default: true },
  { key: "category.name", label: "Category", default: false },
  { key: "subCategory.subCategoryName", label: "Sub Category", default: false },
  {
    key: "childCategory.childCategoryName",
    label: "Child Category",
    default: false,
  },

  { key: "cr_by", label: "Created By", default: false },
  { key: "app_by", label: "Approved By", default: false },
  { key: "created_at", label: "Created At", default: false },
];
