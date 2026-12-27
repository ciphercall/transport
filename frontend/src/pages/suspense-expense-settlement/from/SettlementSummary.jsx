import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import {
  LabelField,
  SelectField,
  UiSwitch,
} from "@/components/ui/FromField.jsx";
import { useEffect, useState } from "react";
import { paymentTypes } from "@/data/selectDemoData.js";
import TripSuspenseIssueService from "@/services/TripSuspenseIssueService.js";
import { useTranslation } from "react-i18next";

const suspenseIssueService = new TripSuspenseIssueService();

export default function SettlementSummary({
  settlement,
  setSettlement,
  advanceTotal,
  expenseTotal,
  fuelExpenseTotal,
  returnAmount,
  onSubmit,
  isSettlement,
  setIsSettlement,
  errors,
  settlementId,
  setErrors,
}) {
  const { t } = useTranslation("translation", {
    keyPrefix: "tripSettlements",
  });
  const [driverExpOption, setDriverExpOption] = useState([]);

  const filteredPaymentTypes = paymentTypes
    .filter((p) => p.value !== "driver suspense")
    .map((p) => ({
      ...p,
      label: t(`payment_type_${p.value.replaceAll(" ", "_")}`),
    }));

  // Fetch Driver Expense Head
  useEffect(() => {
    let cancelled = false;

    const fetchPaymentHead = async () => {
      if (!settlement.paymentMethod) {
        setDriverExpOption([]);
        return;
      }

      try {
        const res = await suspenseIssueService.getPaymentHeadOptions({
          payment_method: settlement.paymentMethod,
        });

        if (!cancelled) {
          setDriverExpOption(
            res.data.map((item) => ({
              value: item.id,
              label: item.shortName || item.name,
            })),
          );
        }
      } catch (error) {
        console.error("Failed to load payment heads:", error);
      }
    };

    fetchPaymentHead();

    return () => {
      cancelled = true;
    };
  }, [settlement.paymentMethod]);

  return (
    <Card title={t("settlement_summary")}>
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row">
        {/* 🌿 Left Section */}
        <div className="w-full space-y-3 md:w-1/3">
          <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
            {/* Left: Text */}
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300 md:text-base">
              {returnAmount > 0 ? (
                <>
                  {t("receive_amount")}:{" "}
                  <span className="font-bold text-green-600">
                    {returnAmount.toFixed(2)}
                  </span>
                </>
              ) : (
                <>
                  {t("pay_amount")}:{" "}
                  <span className="font-bold text-red-600">
                    {Math.abs(returnAmount).toFixed(2)}
                  </span>
                </>
              )}
            </p>

            {/* Right: Switch */}
            <UiSwitch enabled={isSettlement} setEnabled={setIsSettlement} />
          </div>

          {isSettlement && (
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-1">
                <LabelField>
                  {returnAmount > 0 ? t("receive") : t("payment")} {t("type")}
                </LabelField>
                <SelectField
                  value={settlement.paymentMethod || ""}
                  options={filteredPaymentTypes}
                  onChange={(e) =>
                    setSettlement((s) => ({
                      ...s,
                      paymentMethod: e.target.value,
                    }))
                  }
                />
                {errors.paymentMethod && (
                  <p className="text-xs text-red-500">{errors.paymentMethod}</p>
                )}
              </div>
              <div className="col-span-2">
                <LabelField htmlFor="paymentHead">
                  {returnAmount > 0 ? t("receive") : t("payment")} {t("method")}
                </LabelField>
                <SelectField
                  value={settlement.paymentHead || ""}
                  onChange={(e) =>
                    setSettlement((s) => ({
                      ...s,
                      paymentHead: e.target.value,
                    }))
                  }
                  options={driverExpOption}
                />
                {errors.paymentHead && (
                  <p className="text-xs text-red-500">{errors.paymentHead}</p>
                )}
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-300">
              {t("date")}
            </label>
            <input
              type="date"
              className="w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-800"
              value={settlement.date}
              onChange={(e) =>
                setSettlement((s) => ({ ...s, date: e.target.value }))
              }
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-300">
              {t("note")}
            </label>
            <textarea
              className="w-full rounded border border-slate-300 px-2 py-1 text-sm dark:border-slate-600 dark:bg-slate-800"
              rows={1}
              value={settlement.note}
              onChange={(e) =>
                setSettlement((s) => ({ ...s, note: e.target.value }))
              }
            ></textarea>
          </div>
        </div>

        {/* 🌀 Center Section (Empty Gap for Balance) */}
        <div className="hidden w-1/6 md:block"></div>

        <div className="flex h-full w-full flex-col md:w-1/3">
          {/* Top content */}
          <div className="space-y-2 text-sm">
            <div className="flex justify-between border-b border-slate-200 pb-1 dark:border-slate-700">
              <span>{t("advance_amount")}:</span>
              <strong>{advanceTotal.toFixed(2)}</strong>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-1 dark:border-slate-700">
              <span>{t("expense_total")}:</span>
              <strong>{expenseTotal.toFixed(2)}</strong>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-1 dark:border-slate-700">
              <span>{t("outside_fuel_total")}:</span>
              <strong>{fuelExpenseTotal.toFixed(2)}</strong>
            </div>
            <div className="flex justify-between pb-1 pt-1 text-lg font-bold dark:border-slate-700">
              <span>
                {returnAmount > 0 ? t("receivable") : t("payable")}{" "}
                {t("amount")}:{" "}
                <span className="text-amber-500">
                  {!isSettlement && ` [ ${t("to_driver_ledger")} ]`}
                </span>
              </span>
              <strong>{returnAmount.toFixed(2)}</strong>
            </div>
          </div>

          {/* Push button to bottom */}
          <div className="mt-auto pt-10 text-right">
            <Button
              className="bg-green-600 px-5 py-2 text-sm text-white"
              icon="heroicons:check"
              onClick={onSubmit}
            >
              {settlementId ? t("update_settlement") : t("create_settlement")}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
