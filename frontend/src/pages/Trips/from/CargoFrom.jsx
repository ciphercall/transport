import { InputField, LabelField, SelectField } from "@/components/ui/FromField";
import { ProductType, UnitType } from "@/data/selectDemoData";
import Card from "@/pages/Trips/Card.jsx";
import React, { useEffect } from "react";
import Error from "@/pages/Trips/from/Error.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useTranslation } from "react-i18next";

export default function CargoFrom({ cargoData, setCargoData, validation }) {
  const { t } = useTranslation("translation", { keyPrefix: "tripBookingPage" });
  // const handleChange = (e) => {
  //   const { name, value, type } = e.target;
  //   setCargoData((prev) => ({
  //     ...prev,
  //     [name]: type === "number" ? Number(value) : value,
  //   }));
  // };

  const { unitData, fetchData } = useGlobalData();

  useEffect(() => {
    if (unitData.length === 0) fetchData("units");
  }, []);

  const handleChange = (e) => {
    const { name, value, type } = e.target;

    setCargoData((prev) => {
      const updated = {
        ...prev,
        [name]: type === "number" ? Number(value) : value,
      };

      // When product changes, update goods automatically
      if (name === "productId") {
        updated.goods = Array.isArray(value) ? value.join(", ") : "";
      }

      return updated;
    });
  };

  return (
    <div>
      <Card className="mt-10" title={t("cargoDetails")}>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 xl:grid-cols-4">
          {/* ProductId */}
          <div>
            <LabelField htmlFor={"productId"}>{t("product")}</LabelField>
            <SelectField
              id="productId"
              name="productId"
              options={ProductType}
              value={cargoData.productId || ""}
              onChange={handleChange}
              placeholder={t("selectProduct")}
              isMultiple={true}
            />

            {validation?.productIds && <Error error={validation.productIds} />}
          </div>

          {/* Quantity */}
          <div>
            <LabelField htmlFor={"qty"}>{t("quantity")}</LabelField>
            <InputField
              type="number"
              placeholder={t("enterQuantity")}
              name="qty"
              value={cargoData.qty || ""}
              onChange={handleChange}
            />
            {validation?.qty && <Error error={validation.qty} />}
          </div>

          {/* UnitId */}
          <div>
            <LabelField htmlFor={"unitId"}>{t("unitType")}</LabelField>
            <SelectField
              id="unitId"
              name="unitId"
              options={unitData}
              value={cargoData.unitId || ""}
              onChange={handleChange}
              placeholder={t("selectUnit")}
            />

            {validation?.unitId && <Error error={validation.unitId} />}
          </div>

          {/* Goods */}
          <div>
            <LabelField htmlFor={"goods"}>{t("goods")}</LabelField>
            <InputField
              className="capitalize"
              type="text"
              placeholder={t("enterGoods")}
              name="goods"
              value={cargoData.goods || ""}
              onChange={handleChange}
            />

            {/* Inline validation */}
            {validation?.goods && <Error error={validation.goods} />}
          </div>
        </div>
      </Card>
    </div>
  );
}
