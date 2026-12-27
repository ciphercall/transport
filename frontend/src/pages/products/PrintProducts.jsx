import { useState, useEffect, useMemo } from "react";
import Th from "@/components/ui/print-table/Th";
import Td from "@/components/ui/print-table/Td";

// Services
import { Link, useSearchParams } from "react-router-dom";
import Button from "@/components/ui/Button";
import LetterHead from "@/components/encaps/print/LetterHead";
import ProductService from "@/services/ProductService";
import { useTranslation } from "react-i18next";

const PrintProducts = () => {
  const { t } = useTranslation("translation", { keyPrefix: "productPage" });
  const columns = useMemo(
    () => [
      t("id"),
      t("company"),
      t("product_type_short"),
      t("product_id_and_short_name"),
      t("product_name"),
      t("old_product"),
      t("type"),
      t("brand"),
      t("base_price"),
      t("minimum_stock"),
      t("measurement"),
      t("all_categories"),
      t("serial_and_qr_code"),
      t("batch_no"),
      t("warranty"),
      t("saleable_and_consumable"),
      t("description"),
      t("status"),
    ],
    [t],
  );
  // products list
  const [products, setProducts] = useState([]);

  // This gets the params from URL
  const [searchParams] = useSearchParams();

  async function getAll(sp = null) {
    try {
      // Declare variables like this
      let filterProductId,
        filterProductName,
        filterCategory,
        filterSubCategory,
        filterChildCategory,
        filterStatus;
      // if sp exists then take the values conditionally
      if (sp) {
        filterProductId = sp.get("filterProductId");
        filterProductName = sp.get("filterProductName");
        filterCategory = sp.get("filterCategory");
        filterSubCategory = sp.get("filterSubCategory");
        filterChildCategory = sp.get("filterChildCategory");
        filterStatus = sp.get("filterStatus");
      }
      const data = await new ProductService().getAll(
        filterProductId,
        filterProductName,
        filterCategory,
        filterSubCategory,
        filterChildCategory,
        filterStatus,
      );
      setProducts(data);
    } catch (err) {
      console.log(err);
    }
  }

  function print() {
    window.print();
  }

  // Runs once, to get data
  useEffect(() => {
    // Call with params from URL
    getAll(searchParams);
  }, []);

  return (
    <div>
      <LetterHead />

      <div className="flex gap-4 print:hidden">
        <Button
          onClick={() => print()}
          text={t("print")}
          icon={"heroicons:printer"}
          className="btn-sm bg-success-600"
          textColor="text-black"
        />
        <Link to="/products-index">
          <Button
            text={t("go_back")}
            icon={"heroicons:arrow-left"}
            className="btn-sm bg-primary-600"
            textColor="text-black"
          />
        </Link>
      </div>

      <h5 className="print-black text-center">{t("products_report")}</h5>

      <table className="mt-4 min-w-full table-fixed border-collapse border border-slate-600 dark:border-slate-700">
        <thead>
          <tr>
            {columns.map((column, i) => (
              <Th key={i}>{column}</Th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white">
          {products.map((pro, i) => (
            <tr key={i}>
              <Td>{pro.id}</Td>
              <Td>{pro.company?.nameEn}</Td>
              <Td>{pro.productType}</Td>
              <Td>
                {" "}
                <strong>{t("product_id_short")}:</strong>
                {pro.productId || t("not_available")} <br />{" "}
                <strong>{t("short_name_short")}:</strong>{" "}
                {pro?.shortName || t("not_available")}
              </Td>
              <Td>{pro.productName}</Td>

              {/* <Td>
                <img src={pro.image} />
              </Td> */}
              {/* <Td>{pro.oldProductId}</Td> */}
              <Td>
                {" "}
                <strong>{t("old_id_short")}:</strong>
                {pro.oldProductId || "-"} <br />{" "}
                <strong>{t("old_name_short")}:</strong>{" "}
                {pro?.oldProductName || "-"}
              </Td>
              {/* <Td>{pro.assetType}</Td> */}
              <Td>
                {" "}
                <strong>{t("asset_short")}:</strong>
                {pro.assetType || "-"} <br />{" "}
                <strong>{t("usage_short")}:</strong> {pro?.usage_type || "-"}
              </Td>

              <Td>{pro.brand?.name}</Td>
              <Td>{pro.basePrice}</Td>
              <Td>{pro.minStock}</Td>
              <Td>
                {" "}
                <strong>{t("unit_short")}:</strong>
                {pro.unit?.name || "-"} <br />{" "}
                <strong>{t("size_weight_short")}:</strong>{" "}
                {pro?.sizeOrWeight || "-"} <br />{" "}
                <strong>{t("depreciation_grade_short")}:</strong>{" "}
                {pro?.depreciationGrade || "-"}
              </Td>

              <Td>
                {" "}
                <strong>{t("category_short")}:</strong>
                {pro.category?.name || "-"} <br />{" "}
                <strong>{t("sub_category_short")}:</strong>{" "}
                {pro.subCategory?.subCategoryName || "-"}
                <br /> <strong>{t("child_category_short")}:</strong>{" "}
                {pro.childCategory?.childCategoryName || "-"}
              </Td>
              {/* <Td>{pro?.sn ? "Yes" : "No" || "-"}</Td>
              <Td>{pro?.qrCode ? "Yes" : "No" || "-"}</Td> */}
              <Td>
                {" "}
                <strong>{t("serial_short")}:</strong>
                {pro?.sn ? t("yes") : t("no")} <br />{" "}
                <strong>{t("qr_short")}:</strong>{" "}
                {pro?.qrCode ? t("yes") : t("no")}
              </Td>
              <Td>{pro?.batchNo ? t("yes") : t("no")}</Td>
              {/* <Td>{pro.productForm}</Td> */}
              <Td>{pro.warranty}</Td>
              <Td>
                {" "}
                <strong>{t("saleable_short")}:</strong>
                {pro?.isSaleAble ? t("yes") : t("no")} <br />{" "}
                <strong>{t("consumable_short")}:</strong>{" "}
                {pro?.is_consumable ? t("yes") : t("no")}
              </Td>
              {/* <Td>{pro?.isSaleAble ? "Yes" : "No" || "-"}</Td> */}

              <Td>{pro.description}</Td>
              <Td>{t(pro.status, { defaultValue: pro.status })}</Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PrintProducts;
