import React, { useState, useEffect } from "react";
import SearchFrom from "@/pages/vehicle-product/SearchFrom.jsx";
import ProductCard from "@/pages/vehicle-product/ProductCard.jsx";
import VTypesService from "@/services/VTypesService.js";
import clsx from "clsx";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import { gradients } from "@/pages/vehicle-product/GradientsColor.js";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";

export default function Index() {
  const { t } = useTranslation("translation", {
    keyPrefix: "vehicleProductPage",
  });
  const [productList, setProductList] = useState([]);
  const [originalList, setOriginalList] = useState([]);
  const [loading, setLoading] = useState(false);

  const [searchFromData, setSearchFromData] = useState({
    vehicleType: 1,
    categoryId: "",
    subCategoryId: "",
    childCategoryId: "",
  });

  const fetchData = async (page = 1, limit = 25, filters = searchFromData) => {
    setLoading(true);
    const response = await new VTypesService().getAll(
      filters.vehicleType,
      page,
      limit,
    );

    const formatted = response.data
      .filter((item) => item.vehicleType.id === filters.vehicleType)
      .map((item) => ({
        id: item.id,
        name: item.vehicleType?.name,
        vehicleTypeId: item.vehicleType?.id,
        company_id: item.company.id,
        product_id: item.product.id,
        productName: item.product.productName,
        qty: Number(item.qty),
        batch_no: item.batch_no,
        isNew: false,
      }));

    setProductList(formatted);
    setOriginalList(formatted);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [searchFromData.vehicleType]);

  const handleSubmit = async () => {
    setLoading(true);
    const newProducts = productList.filter((product) => product.isNew);

    const updatedProducts = productList.filter((product) => {
      if (product.isNew) return false;

      const original = originalList.find(
        (p) => p.product_id === product.product_id,
      );

      return original && original.qty !== product.qty;
    });

    try {
      // ✅ Create new products
      if (newProducts.length > 0) {
        const newData = {
          name: searchFromData.vehicleType,
          vehicleTypeId: searchFromData.vehicleType,
          company_id: 3,
          products: newProducts.map((product) => ({
            product_id: product.product_id,
            qty: product.qty,
            batch_no: product.batch_no,
          })),
        };

        await new VTypesService().create(newData);
      }

      // ✅ Update changed products
      if (updatedProducts.length > 0) {
        await Promise.all(
          updatedProducts.map((product) =>
            new VTypesService().update(product.id, {
              name: searchFromData.vehicleType,
              vehicleTypeId: searchFromData.vehicleType,
              company_id: 3,
              product_id: product.product_id,
              qty: product.qty,
              batch_no: product.batch_no,
              _method: "PUT",
            }),
          ),
        );
      }

      await fetchData();
      setLoading(false);
      toast.success(t("product_added"));
    } catch (error) {
      console.error(error);
      toast.error(t("save_failed"));
      setLoading(false);
    }
  };

  const getGridCols = () => {
    if (productList.length <= 10) return "md:grid-cols-3";
    if (productList.length <= 15) return "md:grid-cols-5";
    if (productList.length >= 15) return "md:grid-cols-5";
    return "md:grid-cols-6";
  };

  const getRandomGradient = () =>
    gradients[Math.floor(Math.random() * gradients.length)];

  return (
    <div className="rounded-lg bg-green-500/5">
      <h2 className="px-6 pt-6 text-xl font-semibold sm:text-2xl">
        {t("title")}
      </h2>
      <SearchFrom
        fromData={searchFromData}
        setFromData={setSearchFromData}
        setProductList={setProductList}
        productList={productList}
      />

      {loading && <SpinnerSquare />}

      <div className={clsx("grid grid-cols-1 gap-4 p-6", getGridCols())}>
        {productList
          .filter((item) => item.vehicleTypeId === searchFromData.vehicleType)
          .map((product) => (
            <ProductCard
              key={product.product_id}
              product={product}
              setProductList={setProductList}
              originalList={originalList} // ✅ add this
              fetchData={fetchData}
              randomGradient={getRandomGradient()}
            />
          ))}
      </div>
      {!loading && productList.length === 0 && (
        <p className="px-6 pb-4 text-center text-gray-500">
          {t("no_products")}
        </p>
      )}

      <div className="flex justify-end p-6">
        <button
          onClick={handleSubmit}
          className="rounded-md bg-green-600 px-6 py-2 text-white hover:bg-green-500"
        >
          {t("submit")}
        </button>
      </div>
    </div>
  );
}
