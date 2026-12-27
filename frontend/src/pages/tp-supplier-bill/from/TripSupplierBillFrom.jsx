import Card from "@/pages/Trips/Card";
import {
  LabelField,
  SelectField,
  InputField,
  TextareaField,
} from "@/components/ui/FromField";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function TripSupplierBillForm({
  tripSupBlFrom,
  setTripSupBlFrom,
}) {
  const { t } = useTranslation();
  const { tripsData, suppliersData, expensesAllData, fetchData } =
    useGlobalData();

  useEffect(() => {
    if (tripsData.length === 0) fetchData("trips");
    if (suppliersData.length === 0) fetchData("suppliers");
    if (expensesAllData.length === 0) fetchData("expenseNames");
  }, []);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setTripSupBlFrom((prevData) => ({
      ...prevData,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  return (
    <Card title={t("tripSupplierBills.create_title")}>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {/* Trip */}
        <div>
          <LabelField htmlFor="trip_id">
            {t("tripSupplierBills.trip")}
          </LabelField>
          <SelectField
            id="trip_id"
            name="trip_id"
            options={tripsData}
            value={tripSupBlFrom.trip_id || ""}
            onChange={handleChange}
            placeholder={t("tripSupplierBills.select_trip")}
          />
        </div>

        {/* Supplier */}
        <div>
          <LabelField htmlFor="supplierId">
            {t("tripSupplierBills.supplier")}
          </LabelField>
          <SelectField
            id="supplierId"
            name="supplierId"
            options={suppliersData}
            value={tripSupBlFrom.supplierId || ""}
            onChange={handleChange}
            placeholder={t("tripSupplierBills.select_supplier")}
          />
        </div>

        {/* Ledger Head */}
        <div>
          <LabelField htmlFor="head_id">
            {t("tripSupplierBills.ledger_head")}
          </LabelField>
          <SelectField
            id="head_id"
            name="head_id"
            options={expensesAllData}
            value={tripSupBlFrom.head_id || ""}
            onChange={handleChange}
            placeholder={t("tripSupplierBills.select_ledger_head")}
          />
        </div>

        {/* Date */}
        <div>
          <LabelField htmlFor="date">{t("tripSupplierBills.date")}</LabelField>
          <InputField
            type="date"
            id="date"
            name="date"
            value={tripSupBlFrom.date || ""}
            onChange={handleChange}
          />
        </div>

        {/* Voucher Number */}
        <div>
          <LabelField htmlFor="voucher_number">
            {t("tripSupplierBills.voucher_no")}
          </LabelField>
          <InputField
            type="text"
            id="voucher_number"
            name="voucher_number"
            placeholder={t("tripSupplierBills.enter_voucher")}
            value={tripSupBlFrom.voucher_number || ""}
            onChange={handleChange}
          />
        </div>

        {/* Amount */}
        <div>
          <LabelField htmlFor="amount">
            {t("tripSupplierBills.amount")}
          </LabelField>
          <InputField
            type="number"
            id="amount"
            name="amount"
            placeholder={t("tripSupplierBills.enter_amount")}
            value={tripSupBlFrom.amount || ""}
            onChange={handleChange}
          />
        </div>

        {/* Note */}
        <div className="">
          <LabelField htmlFor="note">{t("tripSupplierBills.note")}</LabelField>
          <TextareaField
            id="note"
            name="note"
            placeholder={t("tripSupplierBills.enter_note")}
            value={tripSupBlFrom.note || ""}
            onChange={handleChange}
          />
        </div>

        {/* Status */}
        {/* <div>
          <LabelField htmlFor="status">Status</LabelField>
          <SelectField
            id="status"
            name="status"
            options={[
              { label: "Pending", value: "pending" },
              { label: "Approved", value: "approved" },
              { label: "Rejected", value: "rejected" },
            ]}
            value={tripSupBlFrom.status || "pending"}
            onChange={handleChange}
          />
        </div> */}
      </div>
    </Card>
  );
}
