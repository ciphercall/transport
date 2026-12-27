import { SelectField } from "@/components/ui/FromField.jsx";
import { TrashIcon } from "@heroicons/react/16/solid";
import { useTranslation } from "react-i18next";

export default function AddProduct({
  details = [],
  removeProduct,
  updateQuantity,
  trxType = "",
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "createMovementsPage",
  });
  const isReturn = String(trxType || "").toLowerCase() === "return";

  // Calculate total quantity and total price
  const totalQty = details.reduce((sum, p) => sum + Number(p.quantity || 0), 0);

  const totalRQty = details.reduce((sum, p) => sum + Number(p.rQty || 0), 0);

  const totalPrice = details.reduce(
    (sum, p) => sum + Number(p.quantity || 0) * Number(p.unit_price || 0),
    0,
  );

  const headers = isReturn
    ? [
        "batch_no",
        "serial_no",
        "name",
        "quantity",
        "return_qty",
        "price",
        "action",
      ]
    : ["batch_no", "serial_no", "name", "quantity", "price", "action"];

  return (
    <div className="rounded-lg border border-emerald-600 p-5 shadow-sm dark:bg-emerald-950/30">
      <h3 className="mb-4 text-lg font-semibold text-emerald-400">
        {t("selected_products")}
      </h3>

      {details.length === 0 ? (
        <p className="text-sm text-gray-400">{t("no_product_selected")}</p>
      ) : (
        <div className="max-h-72 overflow-x-auto overflow-y-auto rounded-md border border-emerald-700/50">
          <table className="min-w-full border-collapse text-sm">
            <thead className="sticky top-0 z-10 bg-emerald-600 text-xs uppercase tracking-wide text-white">
              <tr>
                {headers.map((head, i) => (
                  <th
                    key={i}
                    className="border border-emerald-700 px-4 py-2 text-left capitalize"
                  >
                    {t(head)}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {details.map((product, i) => {
                {
                  /* const totalStock = (product.stockList || []).reduce(
                  (sum, s) => sum + Number(s.closing || 0),
                  0,
                );

                const isOutOfStock = Number(product.quantity || 0) > totalStock; */
                }
                const isOutOfStock = false;

                return (
                  <tr
                    key={i}
                    className="text-gray-900 hover:bg-emerald-800/20 dark:text-gray-200"
                  >
                    {/* Batch No */}
                    <td className="w-3/12 border border-emerald-700 px-2 py-2">
                      <SelectField
                        isMultiple={true}
                        value={(product.batch_no || []).map((batchNo) => {
                          const stock = product.stockList?.find(
                            (s) => s.batchNo === batchNo,
                          );

                          return {
                            value: batchNo,
                            label: `${batchNo} - ${Math.abs(
                              Math.round(Number(stock?.closing || 0)),
                            )}`,
                          };
                        })}
                        onChange={(e) =>
                          updateQuantity(product.part_id, {
                            field: "batch_no",
                            value: e.target.value,
                          })
                        }
                        options={(product.stockList || []).map((s) => ({
                          value: s.batchNo,
                          label: `${s.batchNo} - ${Math.abs(
                            Math.round(Number(s.closing || 0)),
                          )}`,
                        }))}
                        menuPortalTarget={document.body}
                        styles={{
                          menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                        }}
                      />
                    </td>

                    {/* Serial No */}
                    <td className="w-3/12 border border-emerald-700 px-4 py-2">
                      <SelectField
                        isMultiple={true}
                        value={(product.serial_no || []).map((sn) => ({
                          value: sn,
                          label: sn,
                        }))}
                        onChange={(e) =>
                          updateQuantity(product.part_id, {
                            field: "serial_no",
                            value: e.target.value,
                          })
                        }
                        options={(product.serialList || []).map((s) => ({
                          value: s.serial_no,
                          label: s.serial_no,
                        }))}
                        menuPortalTarget={document.body}
                        styles={{
                          menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                        }}
                      />
                    </td>

                    {/* Name */}
                    <td className="border border-emerald-700 px-4 py-2">
                      {product.part_name}
                    </td>

                    {/* Quantity */}
                    <td className="border border-emerald-700 px-4 py-2">
                      <div className="flex flex-col items-center gap-1">
                        <input
                          type="number"
                          min="1"
                          value={product.quantity || ""}
                          className={`w-16 rounded border px-2 py-1 text-gray-800 ${
                            isOutOfStock
                              ? "border-red-600 bg-red-100"
                              : "border-emerald-700/50"
                          }`}
                          onChange={(e) =>
                            updateQuantity(product.part_id, {
                              field: "quantity",
                              value:
                                e.target.value === ""
                                  ? 0
                                  : Number(e.target.value),
                            })
                          }
                          onBlur={(e) => {
                            if (e.target.value === "") {
                              updateQuantity(product.part_id, {
                                field: "quantity",
                                value: 1,
                              });
                            }
                          }}
                        />

                        {/* {isOutOfStock && (
                          <span className="ml-2 text-xs text-red-600">
                            Out of stock
                          </span>
                        )} */}
                      </div>
                    </td>

                    {/* Return Qty */}
                    {isReturn && (
                      <td className="border border-emerald-700 px-4 py-2">
                        <input
                          type="number"
                          min="0"
                          max={Number(product.quantity || 0)}
                          value={product.rQty || ""}
                          className="w-20 rounded border border-amber-500 bg-amber-100 px-2 py-1 text-gray-800"
                          placeholder="rQty"
                          onChange={(e) =>
                            updateQuantity(product.part_id, {
                              field: "rQty",
                              value: e.target.value,
                            })
                          }
                        />
                      </td>
                    )}

                    {/* Unit Price */}
                    <td className="border border-emerald-700 px-4 py-2 font-semibold text-emerald-400">
                      ৳{Number(product.unit_price || 0)}
                    </td>

                    {/* Action */}
                    <td className="border border-emerald-700 text-center">
                      <button
                        onClick={() => removeProduct(product.part_id)}
                        className="rounded bg-red-500 px-2 py-1 text-xs text-white hover:bg-red-600"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>

            {/* Totals Row */}
            <tfoot className="sticky bottom-0">
              <tr className="bg-info-200 font-semibold text-gray-900 dark:bg-info-800 dark:text-gray-100">
                <td
                  colSpan={3}
                  className="border border-emerald-700 px-4 py-2 text-right"
                >
                  {t("total")}
                </td>

                <td className="border border-emerald-700 px-4 py-2">
                  {totalQty}
                </td>

                {isReturn && (
                  <td className="border border-emerald-700 px-4 py-2">
                    {totalRQty}
                  </td>
                )}

                <td className="border border-emerald-700 px-4 py-2">
                  ৳{Number(totalPrice).toFixed(2)}
                </td>

                <td className="border border-emerald-700 px-4 py-2"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
