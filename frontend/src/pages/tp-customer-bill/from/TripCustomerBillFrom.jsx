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

export default function TripCustomerBillFrom({
  tripCusBlFrom,
  setTripCusBlFrom,
  tripCustomer,
}) {
  const { t } = useTranslation();
  const { tripsData, areasData, incomesAllData, fetchData } = useGlobalData();

  useEffect(() => {
    if (tripsData.length === 0) fetchData("trips");
    if (incomesAllData.length === 0) fetchData("incomeNames");
    if (areasData.length === 0) fetchData("areas");
  }, [areasData.length, fetchData, incomesAllData.length, tripsData.length]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;

    // ── Intercept customer_id ────────────────────────────────────────────
    if (name === "customer_id") {
      const selectedOption = tripCustomer.find(
        (opt) => String(opt.value) === String(value),
      );
      setTripCusBlFrom((prev) => ({
        ...prev,
        customer_id: selectedOption?.customerId ?? "",
        _clientIndex: selectedOption?.value ?? null, // ✅ 1,2,3 — always truthy
      }));
      return;
    }

    // ── All other fields ─────────────────────────────────────────────────
    setTripCusBlFrom((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  // ✅ simple falsy check — 1,2,3 all pass through correctly
  const customerDropdownValue = tripCusBlFrom._clientIndex || "";

  return (
    <Card title={t("tripCustomerBills.create_title")}>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {/* Trip */}
        <div>
          <LabelField htmlFor="trip_id">
            {t("tripCustomerBills.trip")}
          </LabelField>
          <SelectField
            id="trip_id"
            name="trip_id"
            options={tripsData}
            value={tripCusBlFrom.trip_id || ""}
            onChange={handleChange}
            placeholder={t("tripCustomerBills.select_trip")}
          />
        </div>

        {/* Customer */}
        <div>
          <LabelField htmlFor="customer_id">
            {t("tripCustomerBills.customer")}
          </LabelField>
          <SelectField
            id="customer_id"
            name="customer_id"
            options={tripCustomer}
            value={customerDropdownValue}
            onChange={handleChange}
            placeholder={t("tripCustomerBills.select_customer")}
          />
        </div>

        {/* Reference Name — auto-filled */}
        <div>
          <LabelField htmlFor="reference_name">
            {t("tripCustomerBills.reference_name")}
          </LabelField>
          <InputField
            type="text"
            id="reference_name"
            name="reference_name"
            placeholder={t("tripCustomerBills.enter_reference_name")}
            value={tripCusBlFrom.reference_name || ""}
            onChange={handleChange}
            isDisabled
          />
        </div>

        {/* Reference Phone — auto-filled */}
        <div>
          <LabelField htmlFor="reference_phone">
            {t("tripCustomerBills.reference_phone")}
          </LabelField>
          <InputField
            type="text"
            id="reference_phone"
            name="reference_phone"
            placeholder={t("tripCustomerBills.enter_reference_phone")}
            value={tripCusBlFrom.reference_phone || ""}
            onChange={handleChange}
            isDisabled
          />
        </div>

        {/* Trip Type — auto-filled */}
        <div>
          <LabelField htmlFor="trip_type">
            {t("tripCustomerBills.trip_type")}
          </LabelField>
          <SelectField
            id="trip_type"
            name="trip_type"
            options={[
              { value: "up", label: t("tripCustomerBills.up") },
              { value: "down", label: t("tripCustomerBills.down") },
            ]}
            value={tripCusBlFrom.trip_type || ""}
            onChange={handleChange}
            disabled
            placeholder={t("tripCustomerBills.select_trip_type")}
          />
        </div>

        {/* Load Point — auto-filled */}
        <div>
          <LabelField htmlFor="load_point">
            {t("tripCustomerBills.load_point")}
          </LabelField>
          <SelectField
            id="load_point"
            name="load_point"
            options={areasData.filter(
              (area) => area.value !== tripCusBlFrom.unload_point,
            )}
            value={tripCusBlFrom.load_point || ""}
            onChange={handleChange}
            isSearchable
            isMultiple
            disabled
            placeholder={t("tripCustomerBills.select_load_point")}
          />
        </div>

        {/* Unload Point — auto-filled */}
        <div>
          <LabelField htmlFor="unload_point">
            {t("tripCustomerBills.unload_point")}
          </LabelField>
          <SelectField
            id="unload_point"
            name="unload_point"
            options={areasData.filter(
              (area) => area.value !== tripCusBlFrom.load_point,
            )}
            value={tripCusBlFrom.unload_point || ""}
            onChange={handleChange}
            isSearchable
            isMultiple
            disabled
            placeholder={t("tripCustomerBills.select_unload_point")}
          />
        </div>

        {/* Ledger Head */}
        <div>
          <LabelField htmlFor="head_id">
            {t("tripCustomerBills.ledger_head")}
          </LabelField>
          <SelectField
            id="head_id"
            name="head_id"
            options={incomesAllData}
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
          <LabelField htmlFor="voucher_number">
            {t("tripCustomerBills.voucher_no")}
          </LabelField>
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
          <LabelField htmlFor="amount">
            {t("tripCustomerBills.amount")}
          </LabelField>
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
        <div>
          <LabelField htmlFor="note">{t("tripCustomerBills.note")}</LabelField>
          <TextareaField
            id="note"
            name="note"
            placeholder={t("tripCustomerBills.enter_note")}
            value={tripCusBlFrom.note || ""}
            onChange={handleChange}
          />
        </div>
      </div>
    </Card>
  );
}
