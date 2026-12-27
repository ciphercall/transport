import { useState, useEffect } from "react";
import { InputField, SelectField } from "@/components/ui/FromField";
import { TrashIcon, PlusIcon } from "@heroicons/react/24/solid";
import clsx from "clsx";
import ProductService from "@/services/ProductService.js";

const productService = new ProductService();
// Demo parts options
const partOptions = ["Brake Pad", "Oil Filter", "Air Filter", "Coolant"];

export default function RequestedParts({ fromData, setFromData }) {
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

  console.log(products);

  const updatePart = (index, field, value) => {
    setFromData((prev) => {
      const updated = [...prev.requested_parts];
      updated[index][field] = field === "qty" ? Number(value) : value;
      return { ...prev, requested_parts: updated };
    });
    setError(""); // clear error when user types
  };

  const removePart = (index) => {
    setFromData((prev) => {
      const filtered = prev.requested_parts.filter((_, i) => i !== index);
      return {
        ...prev,
        requested_parts:
          filtered.length > 0 ? filtered : [{ part: "", qty: 1 }],
      };
    });
    setError("");
  };

  const addPart = () => {
    const parts = fromData.requested_parts;
    const last = parts[parts.length - 1];

    if (!last.part.trim() || !last.qty) {
      return setError("Please fill both Part Name and Quantity before adding.");
    }

    setFromData((prev) => ({
      ...prev,
      requested_parts: [...prev.requested_parts, { part: "", qty: 1 }],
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
                  placeholder="Part name..."
                  value={item?.part}
                  options={products?.map((p) => ({
                    label: p.shortName,
                    value: p.id,
                  }))}
                  onChange={(e) => updatePart(index, "part", e.target.value)}
                  menuIsOpen={openSelectIndex === index}
                  onMenuOpen={() => setOpenSelectIndex(index)}
                  onMenuClose={() => setOpenSelectIndex(null)}
                />
              </div>
              <div className="col-span-2">
                <InputField
                  type="number"
                  min={1}
                  placeholder="Qty"
                  value={item?.qty}
                  onChange={(e) => updatePart(index, "qty", e.target.value)}
                />
              </div>
              <div className="col-span-1 flex flex-col gap-1">
                {showAdd && (
                  <button
                    type="button"
                    onClick={addPart}
                    className="mx-auto mt-2 flex h-8 w-8 items-center justify-center rounded-full bg-green-500 text-white hover:bg-green-600"
                  >
                    <PlusIcon className="h-6 w-6" />
                  </button>
                )}
                {showDelete && (
                  <button
                    type="button"
                    onClick={() => removePart(index)}
                    className="flex items-center justify-center rounded bg-red-500 px-2 py-1 text-white hover:bg-red-600"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
}
