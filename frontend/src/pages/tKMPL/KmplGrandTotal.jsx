import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";

export default function KmplGrandTotal({ data = [] }) {
  const { t } = useTranslation();
  const totals = useMemo(() => {
    return data.reduce(
      (acc, item) => {
        item.details?.forEach((detail) => {
          const value = parseFloat(detail.standard_kmpl || 0);

          if (detail.fuel_type === "diesel") acc.diesel += value;
          if (detail.fuel_type === "electric") acc.electric += value;
          if (detail.fuel_type === "petrol") acc.petrol += value;

          acc.grand += value;
        });

        return acc;
      },
      { diesel: 0, electric: 0, petrol: 0, grand: 0 },
    );
  }, [data]);

  return (
    <div className="mt-6 grid grid-cols-2 overflow-x-auto border">
      <div className="flex items-center justify-center">
        <p className="text-xl font-semibold">{t("kmplPage.grandTotal")}</p>
      </div>

      <table className="min-w-full text-sm">
        <tbody>
          {/* Individual fuel types */}
          <tr className="bg-gray-50">
            <td className="border px-3 py-1.5 font-semibold">
              {t("kmplPage.diesel")}
            </td>
            <td className="border px-3 py-1.5 text-right">
              {totals.diesel.toFixed(2)}
            </td>
          </tr>
          <tr className="bg-gray-100">
            <td className="border px-3 py-1.5 font-semibold">
              {t("kmplPage.electric")}
            </td>
            <td className="border px-3 py-1.5 text-right">
              {totals.electric.toFixed(2)}
            </td>
          </tr>
          <tr className="bg-gray-50">
            <td className="border px-3 py-1.5 font-semibold">
              {t("kmplPage.petrol")}
            </td>
            <td className="border px-3 py-1.5 text-right">
              {totals.petrol.toFixed(2)}
            </td>
          </tr>
        </tbody>

        {/*/!* Bottom row: Grand Total value *!/*/}
        {/*<tfoot>*/}
        {/*  <tr className="bg-gray-200">*/}
        {/*    <td className="border px-2 py-1 text-right text-xl font-semibold">*/}
        {/*      Total*/}
        {/*    </td>*/}
        {/*    <td*/}
        {/*      className="border px-2 py-1 text-right text-xl font-semibold"*/}
        {/*      colSpan={3}*/}
        {/*    >*/}
        {/*      {totals.grand.toFixed(2)}*/}
        {/*    </td>*/}
        {/*  </tr>*/}
        {/*</tfoot>*/}
      </table>
    </div>
  );
}
