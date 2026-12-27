import React from "react";

export default function View({ data }) {
  if (!data) {
    return <div className="p-6 text-gray-500">No data found</div>;
  }

  const Item = ({ label, value }) => (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-gray-600 dark:text-gray-400">{label}</span>
      <span className="text-sm font-medium text-gray-800 dark:text-gray-200 ">{value || "-"}</span>
    </div>
  );

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 gap-6 rounded-xl shadow md:grid-cols-2 lg:grid-cols-3">
        <Item label="ID" value={data.id} />
        <Item label="Company" value={data.company?.nameEn} />
        <Item label="Vehicle No" value={data.vehicle?.tVehicleNo} />

        <Item label="Category" value={data.category?.name} />
        <Item label="Sub Category" value={data.subCategory?.subCategoryName} />
        <Item
          label="Child Category"
          value={data.childCategory?.childCategoryName}
        />

        <Item label="Product Name" value={data.product?.productName} />
        <Item label="Product Code" value={data.product?.productId} />

        <Item label="Usage Type" value={data.usageType} />
        <Item label="Quantity" value={data.qty} />
        <Item label="Status" value={data.status} />

        <Item label="Created At" value={data.createdAt} />
        <Item label="Updated At" value={data.updatedAt} />
      </div>
    </div>
  );
}
