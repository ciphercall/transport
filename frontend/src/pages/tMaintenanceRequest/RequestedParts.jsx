import { useState, useEffect } from "react";
import { InputField, SelectField } from "@/components/ui/FromField";
import { TrashIcon, PlusIcon } from "@heroicons/react/24/solid";
import clsx from "clsx";
import ProductService from "@/services/ProductService.js";
import { useTranslation } from "react-i18next";

const productService = new ProductService();
// Demo parts options

export default function RequestedParts({ fromData, setFromData }) {
  const { t } = useTranslation();
  const [error, setError] = useState("");
  const [openSelectIndex, setOpenSelectIndex] = useState(null); // track which select is open
  const [products, setProducts] = useState();

  // ✅ Fetch products
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await productService.getAll(); // or getAll()
        setProducts(res);
      } catch (err) {
        console.error("Failed to fetch products:", err);
      }
    };

    fetchData();
  }, []);

  console.log("fromData", fromData);

  // const updatePart = (index, field, value) => {
  //   setFromData((prev) => {
  //     const updated = [...prev.requested_parts];
  //     updated[index][field] = field === "qty" ? Number(value) : value;
  //     return { ...prev, requested_parts: updated };
  //   });
  //   setError(""); // clear error when user types
  // };

  const updatePart = (index, field, value, price) => {
    setFromData((prev) => {
      const updated = [...prev.requested_parts];

      if (field === "partId") {
        const selectedProduct = products?.find((p) => p.id === Number(value));

        updated[index] = {
          ...updated[index],
          partId: value,
          name: selectedProduct?.shortName || "",
          price,
        };
      } else if (field === "qty") {
        updated[index][field] = Number(value);
      }

      return { ...prev, requested_parts: updated };
    });

    setError("");
  };

  const removePart = (index) => {
    setFromData((prev) => {
      const filtered = prev.requested_parts.filter((_, i) => i !== index);
      return {
        ...prev,
        requested_parts:
          filtered.length > 0 ? filtered : [{ part: "", qty: 1, price: 0 }],
      };
    });
    setError("");
  };

  const addPart = () => {
    const parts = fromData.requested_parts;
    const last = parts[parts.length - 1];

    if (!last.partId || !last.qty || last.qty <= 0) {
      return setError(t("maintenanceRequest.part_quantity_required"));
    }

    setFromData((prev) => ({
      ...prev,
      requested_parts: [
        ...prev.requested_parts,
        { name: "", partId: "", qty: 1, price: 0 },
      ],
    }));

    setError("");
  };

  const parts = fromData?.requested_parts || [];

  return (
    <div className="mt-4 rounded-lg border border-teal-500/30 bg-teal-500/10 px-2 py-2">
      {parts.map((item, index) => {
        const isLast = index === parts.length - 1;
        const showAdd = isLast;
        const showDelete =
          !isLast || (parts.length > 1 && index < parts.length - 1);

        return (
          <div key={index} className="mb-2">
            <div
              className={clsx(
                "mt-2 grid grid-cols-12 items-center gap-2",
                openSelectIndex === index && "min-h-[100px]",
              )}
            >
              <div className="col-span-9">
                <SelectField
                  placeholder={t("maintenanceRequest.select_part")}
                  value={item?.partId}
                  options={products
                    // ✅ FIX: String() comparison for filtering selected parts
                    ?.filter((p) => {
                      const selectedIds = fromData.requested_parts
                        .map((part) => String(part.partId))
                        .filter(Boolean);
                      return (
                        !selectedIds.includes(String(p.id)) ||
                        String(p.id) === String(item.partId)
                      );
                    })
                    .map((p) => ({
                      label: `${p?.shortName} → [${p?.childCategory?.childCategoryName}]`,
                      value: p.id,
                    }))}
                  onChange={(e) =>
                    updatePart(
                      index,
                      "partId",
                      e.target.value,
                      products?.find((p) => p.id === Number(e.target.value))
                        ?.basePrice,
                    )
                  }
                  menuIsOpen={openSelectIndex === index}
                  onMenuOpen={() => setOpenSelectIndex(index)}
                  onMenuClose={() => setOpenSelectIndex(null)}
                />
              </div>
              <div className="col-span-2">
                <InputField
                  type="number"
                  min={1}
                  placeholder={t("maintenanceRequest.quantity")}
                  value={item?.qty}
                  onChange={(e) => updatePart(index, "qty", e.target.value)}
                />
              </div>
              <div className="col-span-1 flex flex-col gap-1">
                {showAdd && (
                  <button
                    type="button"
                    onClick={addPart}
                    title={t("maintenanceRequest.add_part")}
                    aria-label={t("maintenanceRequest.add_part")}
                    className="mx-auto mt-2 flex h-8 w-8 items-center justify-center rounded-full bg-green-500 text-white hover:bg-green-600"
                  >
                    <PlusIcon className="h-6 w-6" />
                  </button>
                )}
                {showDelete && (
                  <button
                    type="button"
                    onClick={() => removePart(index)}
                    title={t("maintenanceRequest.remove_part")}
                    aria-label={t("maintenanceRequest.remove_part")}
                    className="flex items-center justify-center rounded bg-red-500 px-2 py-1 text-white hover:bg-red-600"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                )}
              </div>
            </div>
            {(() => {
              const selectedProduct = products?.find(
                (p) => Number(p.id) === Number(item.partId),
              );

              return selectedProduct ? (
                <p className="pl-1 text-xs text-amber-600 dark:text-amber-500">
                  {t("maintenanceRequest.base_price")}: ৳
                  {selectedProduct.basePrice}
                </p>
              ) : null;
            })()}
          </div>
        );
      })}
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
}
