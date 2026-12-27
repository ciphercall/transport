import { SelectField } from "@/components/ui/FromField.jsx";
import { TrashIcon } from "@heroicons/react/16/solid";
import Checkbox from "@/components/ui/Checkbox";
import React from "react";
import { useTranslation } from "react-i18next";
import Renderer from "@/components/ui/authorization/Renderer.jsx";
import Permissions from "@/constant/permissions.js";

const getSelectValue = (event, selectedOptions) => {
  const value = selectedOptions ?? event?.target?.value ?? event ?? [];
  if (!Array.isArray(value)) return [];

  return value.map((item) =>
    item && typeof item === "object" ? item.value : item,
  );
};

export default function AddProduct({
  details = [],
  removeProduct,
  updateQuantity,
  upDatePrice,
  setActiveAuthor,
  activeAuthor,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "createMaintenance",
  });
  const totalQty = details.reduce(
    (sum, product) => sum + Number(product.quantity || 0),
    0,
  );

  const totalPrice = details.reduce(
    (sum, product) =>
      sum + Number(product.quantity || 0) * Number(product.unit_price || 0),
    0,
  );

  return (
    <div className="rounded-lg border border-emerald-600 p-5 shadow-sm dark:bg-emerald-950/30">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h3 className="text-lg font-semibold text-emerald-400">
          {t("all_selected_products")}
        </h3>

        <Renderer permissions={[Permissions.maintenance.isAuthenticated]}>
          <>
            <span className="text-gray-400">|</span>

            <div className="flex items-center gap-2">
              <Checkbox
                label={t("change_quantity_price")}
                value={activeAuthor}
                activeClass="ring-success-500 bg-success-500"
                onChange={(event) => setActiveAuthor(event.target.checked)}
              />

              {activeAuthor && (
                <span className="text-xs font-medium text-red-500">
                  {t("confirmation_required")}
                </span>
              )}
            </div>
          </>
        </Renderer>
      </div>

      {details.length === 0 ? (
        <p className="text-sm text-gray-400">{t("no_product_selected")}</p>
      ) : (
        <div className="max-h-[28rem] overflow-x-auto overflow-y-auto rounded-md border border-emerald-700/50 scrollbar-thin">
          <table className="min-w-full border-collapse text-sm">
            <thead className="sticky top-0 z-20 bg-emerald-600 text-xs uppercase tracking-wide text-white">
              <tr>
                {[
                  t("batch_no"),
                  t("serial_no"),
                  t("name"),
                  t("quantity_short"),
                  t("price"),
                  t("action_short"),
                ].map((head) => (
                  <th
                    key={head}
                    className="border border-emerald-700 px-4 py-2 text-left capitalize"
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {details.map((product) => {
                const totalStock = (product.stockList || []).reduce(
                  (sum, stock) => sum + Number(stock.closing || 0),
                  0,
                );

                const isOutOfStock =
                  !activeAuthor && Number(product.quantity || 0) > totalStock;

                const batchOptions = (product.stockList || []).map((stock) => ({
                  value: stock.batchNo,
                  label: `${stock.batchNo} - ${Math.abs(
                    Math.round(Number(stock.closing || 0)),
                  )}`,
                }));

                const serialOptions = (product.serialList || [])
                  .filter(
                    (serial) =>
                      serial.serial_no !== null &&
                      serial.serial_no !== undefined &&
                      (serial.status === "in_stock" ||
                        (product.serial_no || []).includes(serial.serial_no)),
                  )
                  .map((serial) => ({
                    value: serial.serial_no,
                    label: serial.serial_no,
                  }));

                return (
                  <tr
                    key={product.id ?? product.part_id}
                    className="text-gray-900 hover:bg-emerald-800/20 dark:text-gray-200"
                  >
                    <td className="w-3/12 border border-emerald-700 px-2 py-2">
                      <SelectField
                        isMultiple
                        value={(product.batch_no || []).map((batchNo) => {
                          const option = batchOptions.find(
                            (item) => item.value === batchNo,
                          );
                          return option || { value: batchNo, label: batchNo };
                        })}
                        onChange={(event, selectedOptions) =>
                          updateQuantity(product.part_id, {
                            field: "batch_no",
                            value: getSelectValue(event, selectedOptions),
                          })
                        }
                        options={batchOptions}
                        isDisabled={batchOptions.length === 0}
                        menuPortalTarget={document.body}
                        styles={{
                          menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                        }}
                      />
                    </td>

                    <td className="w-3/12 border border-emerald-700 px-4 py-2">
                      <SelectField
                        isMultiple
                        value={(product.serial_no || []).map((serialNo) => ({
                          value: serialNo,
                          label: serialNo,
                        }))}
                        onChange={(event, selectedOptions) =>
                          updateQuantity(product.part_id, {
                            field: "serial_no",
                            value: getSelectValue(event, selectedOptions),
                          })
                        }
                        options={serialOptions}
                        isDisabled={serialOptions.length === 0}
                        menuPortalTarget={document.body}
                        styles={{
                          menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                        }}
                      />
                    </td>

                    <td className="border border-emerald-700 px-4 py-2">
                      {product.part_name}
                    </td>

                    <td className="border border-emerald-700 px-4 py-2">
                      <div className="flex flex-col items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          step={
                            (product.serialList || []).length > 0 ? "1" : "0.01"
                          }
                          value={product.quantity ?? ""}
                          className={`w-20 rounded border px-2 py-1 text-gray-800 ${
                            isOutOfStock
                              ? "border-red-600 bg-red-100"
                              : "border-emerald-700/50"
                          }`}
                          onChange={(event) =>
                            updateQuantity(product.part_id, {
                              field: "quantity",
                              value:
                                event.target.value === ""
                                  ? 0
                                  : Number(event.target.value),
                            })
                          }
                          onBlur={(event) => {
                            if (
                              event.target.value === "" ||
                              Number(event.target.value) <= 0
                            ) {
                              updateQuantity(product.part_id, {
                                field: "quantity",
                                value: 1,
                              });
                            }
                          }}
                        />

                        {isOutOfStock && (
                          <span className="text-xs text-red-600">
                            {t("out_of_stock")}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="border border-emerald-700 px-4 py-2 font-semibold text-emerald-400">
                      {activeAuthor ? (
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={product.unit_price ?? ""}
                          className="w-24 rounded border border-emerald-700/50 px-2 py-1 text-gray-800"
                          onChange={(event) =>
                            upDatePrice(
                              product.part_id,
                              event.target.value === ""
                                ? 0
                                : Number(event.target.value),
                            )
                          }
                          onBlur={(event) => {
                            if (event.target.value === "") {
                              upDatePrice(product.part_id, 0);
                            }
                          }}
                        />
                      ) : (
                        <>৳{Number(product.unit_price || 0).toFixed(2)}</>
                      )}
                    </td>

                    <td className="border border-emerald-700 text-center">
                      <button
                        type="button"
                        onClick={() => removeProduct(product.part_id)}
                        className="rounded bg-red-500 px-2 py-1 text-xs text-white hover:bg-red-600"
                        aria-label={`${t("remove")} ${product.part_name}`}
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>

            <tfoot className="sticky bottom-0">
              <tr className="bg-info-200 font-semibold text-gray-900 dark:bg-info-800 dark:text-gray-100">
                <td
                  colSpan={3}
                  className="border border-emerald-700 px-4 py-2 text-right"
                >
                  {t("total")}
                </td>
                <td className="border border-emerald-700 px-4 py-2">
                  {Number(totalQty).toFixed(2).replace(/\.00$/, "")}
                </td>
                <td className="border border-emerald-700 px-4 py-2">
                  ৳{Number(totalPrice).toFixed(2)}
                </td>
                <td className="border border-emerald-700 px-4 py-2" />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
