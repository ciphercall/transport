import NameValue from "./NameValue";
import { useTranslation } from "react-i18next";

const FeedReceiveData = ({ data }) => {
  const { t } = useTranslation("translation", { keyPrefix: "feedReceivePage" });
  return (
    <div>
      <h1 className="my-4 px-4 text-xl">{t("details")}</h1>
      {data.details.map((detail, index) => (
        <div
          className="grid grid-cols-9 border border-gray-300 px-4"
          style={{ fontSize: "smaller" }}
        >
          <NameValue
            name={t("product")}
            value={`${detail.product?.productName}`}
          />
          <NameValue
            name={t("old_product_id")}
            value={detail.oldProductId || "-"}
          />

          <NameValue
            name={t("transfer_quantity")}
            value={detail.trQty}
            // value={
            //   // {detail.trQty}
            //   `${detail.bagQty} Bag (${detail.trQty} Kg)`
            // }
          />
          <NameValue
            name={t("receive_quantity")}
            value={detail.rQty}
            // value={
            //   // {detail.rQty}
            //   `${detail.rBagQty} Bag (${detail.rQty} Kg)`
            // }
          />
          <NameValue
            name={t("deviation_quantity")}
            value={detail.deviationQty}
            // {`${detail.dBagQty} Bag (${detail.deviationQty} Kg)`}
          />
          <NameValue name={t("unit_cost")} value={detail.unitCost || "-"} />
          <NameValue name={t("batch_no")} value={detail.batchNo} />
          <NameValue name={t("serial_no")} value={detail.sn} />
          <NameValue name={t("note")} value={detail.note} />
        </div>
      ))}
    </div>
  );
};

export default FeedReceiveData;
