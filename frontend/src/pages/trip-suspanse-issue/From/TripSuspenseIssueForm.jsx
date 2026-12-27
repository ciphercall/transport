import Card from "@/pages/Trips/Card";
import { LabelField, SelectField, InputField } from "@/components/ui/FromField";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import React, { useEffect, useState } from "react";
import useCreateLedger from "@/hooks/useCreateLedger";
import useDriverLedger from "@/hooks/useDriverLedger";
import TripSuspenseIssueService from "@/services/TripSuspenseIssueService.js";
import { paymentTypes } from "@/data/selectDemoData.js";
import { useTranslation } from "react-i18next";

export default function TripSuspenseIssueForm({ form, setForm }) {
  const { t } = useTranslation();
  const translatedPaymentTypes = paymentTypes.map((option) => ({
    ...option,
    label: t(`tripSuspenseIssues.${option.value.replaceAll(" ", "_")}`, {
      defaultValue: option.label,
    }),
  }));
  const {
    tripsData,
    vehiclesData,
    employeesData,
    accountLedgerNamesData,
    bankListsData,
    fetchData,
  } = useGlobalData();
  const { driverLedger, refetch } = useDriverLedger(form.driver_id);
  const [driverExpOption, setDriverExpOption] = useState([]);

  useEffect(() => {
    if (tripsData.length === 0) fetchData("trips");
    if (vehiclesData.length === 0) fetchData("vehicles");
    if (employeesData.length === 0) fetchData("employees");
    if (bankListsData.length === 0) fetchData("bankLists");
    if (accountLedgerNamesData.length === 0) fetchData("accountLedgerNames");
  }, [
    accountLedgerNamesData.length,
    bankListsData.length,
    employeesData.length,
    fetchData,
    tripsData.length,
    vehiclesData.length,
  ]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  useEffect(() => {
    const driverId = form.driver_id;
    if (!driverId) return;

    const fetchPaymentHead = async () => {
      try {
        const res = await new TripSuspenseIssueService().getPaymentHeadOptions({
          payment_method: form.payment_method,
          driver_id: driverId,
        });

        const options = res.data.map((item) => ({
          value: item.id,
          label: item.shortName || item.name,
        }));

        setDriverExpOption(options);

        // ✅ Auto-select first — set BOTH id and label
        if (form.payment_method === "driver suspense" && options.length > 0) {
          setForm((prev) => ({
            ...prev,
            paymentHead_id: options[0].value,
            // payableAccountLedgerName: options[0].label, // ✅ THIS was missing
          }));
        }
      } catch (err) {
        console.warn("fetchPaymentHead error:", err);
      }
    };

    fetchPaymentHead();
  }, [form.driver_id, form.payment_method, setForm]);

  console.log("option", driverExpOption);

  // Driver Create Ledger
  const { createLedger } = useCreateLedger(fetchData);

  const handleCreateLedger = async () => {
    await createLedger({
      employeeId: form.driver_id,
      onSuccess: async () => {
        await refetch(form.driver_id);
      },
    });
  };

  return (
    <Card title={t("tripSuspenseIssues.create_title")}>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {/* Trip */}
        <div>
          <LabelField htmlFor="trip_id">
            {t("tripSuspenseIssues.trip")}
          </LabelField>
          <SelectField
            id="trip_id"
            name="trip_id"
            options={tripsData}
            value={form.trip_id}
            onChange={handleChange}
            placeholder={t("tripSuspenseIssues.select_trip")}
          />
        </div>

        {/* Vehicle */}
        <div>
          <LabelField htmlFor="vehicle_id">
            {t("tripSuspenseIssues.vehicle")}
          </LabelField>
          <SelectField
            id="vehicle_id"
            name="vehicle_id"
            options={vehiclesData}
            value={form.vehicle_id}
            onChange={handleChange}
            disabled
            placeholder={t("tripSuspenseIssues.select_vehicle")}
          />
        </div>

        {/* Driver */}
        <div>
          <LabelField htmlFor="driver_id">
            <div className="flex items-center justify-between">
              <span>
                {t("tripSuspenseIssues.driver")} ({driverLedger?.amount})
              </span>

              {form.driver_id && driverLedger?.has_ledger === false && (
                <button
                  type="button"
                  onClick={handleCreateLedger}
                  className="rounded-md bg-blue-500 px-2 py-1 text-xs text-white hover:bg-blue-600"
                >
                  + {t("tripSuspenseIssues.add_ledger")}
                </button>
              )}
            </div>
          </LabelField>
          <SelectField
            name="driver_id"
            id="driver_id"
            value={form.driver_id}
            options={employeesData}
            onChange={handleChange}
            disabled
            placeholder={t("tripSuspenseIssues.select_driver_placeholder")}
          />

          {!driverLedger?.has_ledger && form.driver_id && (
            <p className="text-xs text-red-500">
              {t("tripSuspenseIssues.add_ledger_first")}
            </p>
          )}
        </div>
        {/* Issue Date */}
        <div>
          <LabelField htmlFor="issue_date">
            {t("tripSuspenseIssues.issue_date")}
          </LabelField>
          <InputField
            type="date"
            id="issue_date"
            name="issue_date"
            value={form.issue_date}
            onChange={handleChange}
          />
        </div>
        {/* Payment Method */}
        <div>
          <LabelField htmlFor="payment_method">
            {t("tripSuspenseIssues.payment_method")}
          </LabelField>
          <SelectField
            id="payment_method"
            name="payment_method"
            options={translatedPaymentTypes}
            value={form.payment_method}
            onChange={(e) => {
              handleChange(e);
              setForm((prev) => ({
                ...prev,
                paymentHead_id: "", // ✅ reset Payment Head
              }));
            }}
            placeholder={t("tripSuspenseIssues.select_payment_method")}
          />
        </div>
        {/* bank Head */}
        <div>
          <LabelField htmlFor="paymentHead_id">
            {t("tripSuspenseIssues.payment_head")}
          </LabelField>
          <SelectField
            id="paymentHead_id"
            name="paymentHead_id"
            options={driverExpOption}
            value={form.paymentHead_id || ""}
            onChange={handleChange}
            placeholder={t(
              "tripSuspenseIssues.select_payment_head_placeholder",
            )}
          />
        </div>

        {/* Voucher Number */}
        {/* <div>
          <LabelField htmlFor="voucher_number">Voucher No.</LabelField>
          <InputField
            id="voucher_number"
            name="voucher_number"
            placeholder="Enter voucher number"
            value={form.voucher_number}
            onChange={handleChange}
          />
        </div> */}

        {/* Advance Amount */}
        <div>
          <LabelField htmlFor="advance_amount">
            {t("tripSuspenseIssues.advance_amount")}
          </LabelField>
          <InputField
            type="number"
            id="advance_amount"
            name="advance_amount"
            placeholder={t("tripSuspenseIssues.enter_advance_amount")}
            value={form.advance_amount}
            onChange={handleChange}
          />
        </div>

        {/* Account Head */}
        {/* <div>
          <LabelField htmlFor="account_head">Account Head</LabelField>
          <InputField
            id="account_head"
            name="account_head"
            placeholder="Enter account head"
            value={form.account_head}
            onChange={handleChange}
          />
        </div> */}

        {/* Purpose */}
        {/* <div className="xl:col-span-2"> */}
        <div className="">
          <LabelField htmlFor="purpose">
            {t("tripSuspenseIssues.purpose")}
          </LabelField>

          <SelectField
            id="purpose"
            name="purpose"
            options={[
              { label: t("tripSuspenseIssues.breakdown"), value: "Breakdown" },
              {
                label: t("tripSuspenseIssues.driver_absent"),
                value: "Driver Absent",
              },
              {
                label: t("tripSuspenseIssues.fuel_shortage"),
                value: "Fuel Shortage",
              },
              {
                label: t("tripSuspenseIssues.route_blocked"),
                value: "Route Blocked",
              },
              { label: t("tripSuspenseIssues.accident"), value: "Accident" },
              {
                label: t("tripSuspenseIssues.missing_documents"),
                value: "Missing Documents",
              },
              {
                label: t("tripSuspenseIssues.cargo_damage"),
                value: "Cargo Damage",
              },
              { label: t("tripSuspenseIssues.other"), value: "Other " },
            ]}
            value={form.purpose}
            onChange={handleChange}
            placeholder={t("tripSuspenseIssues.select_purpose")}
          />

          {/* <TextareaField
            id="purpose"
            name="purpose"
            placeholder="Enter purpose details..."
            value={form.purpose}
            onChange={handleChange}
          /> */}
        </div>
      </div>
    </Card>
  );
}
