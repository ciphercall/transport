import { InputField, UiSwitch } from "@/components/ui/FromField.jsx";
import { TrashIcon } from "@heroicons/react/24/outline";
import { useTranslation } from "react-i18next";

export default function AddProduct({
  details = [],
  removeProduct,
  updateQuantity,
  handleSubmmit,
  handleReset,
  type,
}) {
  const { t } = useTranslation();
  return (
    <div className="rounded-lg border border-emerald-600 p-5 shadow-sm dark:bg-emerald-950/30">
      <h3 className="mb-4 text-lg font-semibold text-emerald-400">
        {t("kmplPage.fuelSettings")}
      </h3>

      {details.length === 0 ? (
        <p className="text-sm text-gray-400">{t("kmplPage.noFuelAdded")}</p>
      ) : (
        <div className="max-h-72 overflow-auto rounded-md border border-emerald-700/50">
          <table className="min-w-full text-sm">
            <thead className="sticky top-0 bg-emerald-600 text-xs uppercase text-white">
              <tr>
                <th className="px-4 py-2">{t("kmplPage.fuelName")}</th>
                <th className="px-4 py-2">{t("kmplPage.standardKmpl")}</th>
                <th className="px-4 py-2">{t("kmplPage.active")}</th>
                <th className="px-4 py-2 text-center">
                  {t("kmplPage.action")}
                </th>
              </tr>
            </thead>

            <tbody>
              {details.map((fuel) => (
                <tr key={fuel.id} className="hover:bg-emerald-800/20">
                  {/* Fuel Name */}
                  <td className="px-3 py-2 capitalize">
                    <InputField
                      name="fuel_type"
                      className="capitalize"
                      value={fuel.fuel_type}
                      onChange={(e) =>
                        updateQuantity(fuel.id, {
                          field: "fuel_type",
                          value: e.target.value,
                        })
                      }
                      isDisabled={true}
                    />
                  </td>

                  {/* Standard KMPL */}
                  <td className="px-3 py-2">
                    <InputField
                      placeholder="00.00"
                      value={fuel.standard_kmpl}
                      onChange={(e) =>
                        updateQuantity(fuel.id, {
                          field: "standard_kmpl",
                          value: e.target.value,
                        })
                      }
                      type="number"
                    />
                  </td>

                  {/* Active */}
                  <td className="px-3 py-2 text-center">
                    <UiSwitch
                      enabled={!!fuel.is_active}
                      setEnabled={(value) =>
                        updateQuantity(fuel.id, { field: "is_active", value })
                      }
                    />
                  </td>

                  {/* Action */}
                  <td className="px-2 py-2 text-center">
                    <button
                      onClick={() => removeProduct(fuel.id)}
                      className="rounded bg-red-500 px-2 py-1 text-white hover:bg-red-600"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Buttons */}
      {details.length > 0 && (
        <div className="mt-4 flex justify-end gap-3">
          {type !== "update" && (
            <button
              onClick={handleReset}
              type="button"
              className="rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600"
            >
              {t("kmplPage.reset")}
            </button>
          )}
          <button
            onClick={handleSubmmit}
            type="button"
            className="rounded bg-green-500 px-4 py-2 text-white hover:bg-green-600"
          >
            {t(type === "update" ? "kmplPage.update" : "kmplPage.submit")}
          </button>
        </div>
      )}
    </div>
  );
}
