import React, { useEffect, useState } from "react";
import Card from "@/components/ui/Card";
import ProductService from "@/services/ProductService";
import defaultVector from "../../../assets/images/avatar/no-image.svg";
import { useTranslation } from "react-i18next";

const ProductImage = ({ imageUrl }) => {
  const handleImageError = (e) => {
    // Set the src to the default vector image URL
    e.target.src = defaultVector;
  };

  return (
    <div className="inline-flex items-center">
      <img
        src={imageUrl}
        className="h-8 w-8 flex-none rounded bg-slate-600 ltr:mr-3 rtl:ml-3"
        alt="Product"
        onError={handleImageError}
      />
    </div>
  );
};

export default function ChildCategoryProducts({ childCategoryId }) {
  const { t } = useTranslation("translation", { keyPrefix: "productPage" });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!childCategoryId) return;
    setLoading(true);
    (async () => {
      try {
        const res = await new ProductService().getByChildCategory(
          childCategoryId,
        );
        setProducts(res || []);
      } catch (err) {
        console.error("Failed to load products:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [childCategoryId]);

  if (!childCategoryId) return null;
  return (
    <div className="w-full rounded-lg border border-gray-300 bg-gray-100 p-4 shadow-sm transition-colors dark:border-gray-700 dark:bg-[#0F172A]/70">
      <h3 className="mb-3 border-b border-gray-300 pb-2 text-base font-semibold text-gray-800 dark:border-gray-700 dark:text-gray-100">
        {t("selected_child_category_products")}
      </h3>

      {loading ? (
        <p className="py-3 text-center text-sm text-gray-500 dark:text-gray-400">
          {t("loading_products")}
        </p>
      ) : products.length === 0 ? (
        <p className="py-3 text-center text-sm text-gray-500 dark:text-gray-400">
          {t("no_category_products")}
        </p>
      ) : (
        <Card className="rounded-md border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-900/60">
          {/* Fixed 3 columns */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-3 rounded-md px-3 py-2 transition-all hover:bg-gray-200/70 dark:hover:bg-gray-800/60"
              >
                {/* 🖼️ Image */}
                {/* <div className="h-7 w-7 flex-shrink-0 overflow-hidden rounded border border-gray-400 dark:border-gray-600">
                  <img
                    src={p.image || "/images/blank-image.png"}
                    alt={p.productName}
                    className="h-full w-full object-cover"
                  />
                </div> */}
                {/* 🖼️ Product Image (same as ProductDetail) */}
                <ProductImage imageUrl={p.image} />

                {/* 🧾 Full text in one line */}
                <div className="whitespace-nowrap text-xs font-semibold text-gray-800 dark:text-gray-100">
                  {p.productName}{" "}
                  <span className="text-gray-800 dark:text-gray-100">
                    ({p.addBrandName || "-"})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
