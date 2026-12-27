import React, { useEffect, useState } from "react";
import VTypesService from "@/services/VTypesService.js";
import clsx from "clsx";
import ProductCard from "@/pages/vehicle-product/ProductCard.jsx";

export default function VehicleProducts({ searchFromData }) {
  const [productList, setProductList] = useState([]);
  const [loading, setLoading] = useState(false);

  console.log("s", searchFromData);

  const fetchData = async (page = 1, limit = 25, filters = searchFromData) => {
    setLoading(true);
    const response = await new VTypesService().getAll(
      filters.vehicle_type_id,
      page,
      limit,
    );

    const formatted = response.data
      .filter((item) => item.vehicleType?.id === filters.vehicle_type_id)
      .map((item) => ({
        id: item.id,
        name: item.name,
        vehicleTypeId: item.vehicleType?.id,
        company_id: item.company.id,
        product_id: item.product.id,
        productName: item.product.productName,
        qty: Number(item.qty),
        batch_no: item.batch_no,
        isNew: false,
      }));

    setProductList(formatted);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [searchFromData.vehicle_type_id]);

  const getGridCols = () => {
    if (productList.length <= 10) return "md:grid-cols-3";
    if (productList.length <= 15) return "md:grid-cols-5";
    if (productList.length >= 15) return "md:grid-cols-5";
    return "md:grid-cols-6";
  };

  return (
    <>
      <div className={clsx("grid grid-cols-1 gap-4 p-6", getGridCols())}>
        {productList
          .filter(
            (item) => item.vehicleTypeId === searchFromData.vehicle_type_id,
          )
          .map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              setProductList={setProductList}
              fetchData={fetchData}
              simple={true}
            />
          ))}
      </div>
    </>
  );
}
