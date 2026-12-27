import Card from "@/pages/Trips/Card";
import {
  LabelField,
  SelectField,
  InputField,
  TextareaField,
} from "@/components/ui/FromField";
import { useTranslation } from "react-i18next";

export default function TripCustomerBillUpdate({
  tripCusBlFrom,
  setTripCusBlFrom,
  customers,
  trips,
  heads,
}) {
  const { t } = useTranslation();

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setTripCusBlFrom((prevData) => ({
      ...prevData,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  return (
    <Card title={t("tripCustomerBills.edit_title")}>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {/* Trip */}
        <div>
          <LabelField htmlFor="trip_id">{t("tripCustomerBills.trip")}</LabelField>
          <SelectField
            id="trip_id"
            name="trip_id"
            options={trips}
            value={tripCusBlFrom.trip_id || ""}
            onChange={handleChange}
            placeholder={t("tripCustomerBills.select_trip")}
          />
        </div>

        {/* Customer */}
        <div>
          <LabelField htmlFor="customer_id">{t("tripCustomerBills.customer")}</LabelField>
          <SelectField
            id="customer_id"
            name="customer_id"
            options={customers}
            value={tripCusBlFrom.customer_id || ""}
            onChange={handleChange}
            placeholder={t("tripCustomerBills.select_customer")}
          />
        </div>

        {/* Ledger Head */}
        <div>
          <LabelField htmlFor="head_id">{t("tripCustomerBills.ledger_head")}</LabelField>
          <SelectField
            id="head_id"
            name="head_id"
            options={heads}
            value={tripCusBlFrom.head_id || ""}
            onChange={handleChange}
            placeholder={t("tripCustomerBills.select_ledger_head")}
          />
        </div>

        {/* Date */}
        <div>
          <LabelField htmlFor="date">{t("tripCustomerBills.date")}</LabelField>
          <InputField
            type="date"
            id="date"
            name="date"
            value={tripCusBlFrom.date || ""}
            onChange={handleChange}
          />
        </div>

        {/* Voucher Number */}
        <div>
          <LabelField htmlFor="voucher_number">{t("tripCustomerBills.voucher_no")}</LabelField>
          <InputField
            type="text"
            id="voucher_number"
            name="voucher_number"
            placeholder={t("tripCustomerBills.enter_voucher")}
            value={tripCusBlFrom.voucher_number || ""}
            onChange={handleChange}
          />
        </div>

        {/* Amount */}
        <div>
          <LabelField htmlFor="amount">{t("tripCustomerBills.amount")}</LabelField>
          <InputField
            type="number"
            id="amount"
            name="amount"
            placeholder={t("tripCustomerBills.enter_amount")}
            value={tripCusBlFrom.amount || ""}
            onChange={handleChange}
          />
        </div>

        {/* Note */}
        <div className="">
          <LabelField htmlFor="note">{t("tripCustomerBills.note")}</LabelField>
          <TextareaField
            id="note"
            name="note"
            placeholder={t("tripCustomerBills.enter_note")}
            value={tripCusBlFrom.note || ""}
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
            value={tripCusBlFrom.status || "pending"}
            onChange={handleChange}
          />
        </div> */}
      </div>
    </Card>
  );
}
