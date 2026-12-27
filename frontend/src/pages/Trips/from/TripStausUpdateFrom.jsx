import React, { useEffect, useState } from "react";
import {
  DateTimePickerField,
  LabelField,
  InputField,
  SelectField,
} from "@/components/ui/FromField.jsx";
import TripServices from "@/services/TripServices";
import { toast } from "react-toastify";
import Checkbox from "@/components/ui/Checkbox.jsx";
import { useTranslation } from "react-i18next";

const tripServices = new TripServices();
export default function TripStausUpdateFrom({
  data = [],
  statusOptions,
  onClose,
  handleReload,
}) {
  const { t } = useTranslation();
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [error, setError] = useState();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    status: "",
    load_date: "",
    unload_date: "",
    odometerStart: "",
    odometerEnd: "",
  });
  const [checkData, setCheckData] = useState({
    expense: false,
    suspense: false,
    supplier: false,
    fuel: false,
    customer: false,
  });

  const isDelivered = formData.status === "delivered";

  useEffect(() => {
    if (!data || Object.keys(data).length === 0) return;

    setFormData({
      status: data.status ?? "",
      load_date: data.startDateTime ?? "",
      unload_date: data.unloadDateTime ?? "",
      odometerStart: data?.vehicle?.odometerStart ?? "",
      odometerEnd: data?.vehicle?.odometerEnd ?? "",
    });
  }, [data]);

  const handleChange = (nameOrEvent, value) => {
    // Case 1: normal input/select (event)
    if (typeof nameOrEvent === "object") {
      const { name, value } = nameOrEvent.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
      return;
    }

    // Case 2: DateTimePickerField (name + ISO value)
    setFormData((prev) => ({
      ...prev,
      [nameOrEvent]: value,
    }));
  };

  const handleSubmit = async () => {
    // If delivered → require odometer
    if (isDelivered) {
      if (
        !formData.odometerStart ||
        !formData.odometerEnd ||
        !checkData.supplier ||
        !checkData.customer ||
        !checkData.fuel ||
        !checkData.expense ||
        !checkData.suspense
      ) {
        toast.error(t("tripInformationPage.delivered_requirements"));
        setError({
          unloadDate: "Unload Date is required",
          odometerEnd: "Odometer End is required",
          supplier: "Supplier OK is required",
          customer: "Customer OK is required",
          fuel: "Fuel OK is required",
          expense: "Expense OK is required",
          suspense: "Suspense OK is required",
        });
        return;
      }
    }

    // console.log("expensePending", data.expensePending);
    console.log("expensePending", data.tripSuspensAmount);

    // Block delivery if suspense or expense not cleared
    // if (
    //   isDelivered &&
    //   (data.tripSuspensAmount > 0 )
    // ) {
    //   toast.error("Suspense Amount or Expense must be cleared before delivery");
    //   setError({
    //     expensePending:
    //       "Suspense Amount or Expense must be cleared before delivery !",
    //   });
    //   return;
    // }

    const payload = {
      status: formData.status,
      load_date: formData.load_date,
      unload_date: formData.unload_date,
      odometerStart: formData.odometerStart,
      odometerEnd: formData.odometerEnd,
      unloadPointIds: data.unloadPoints?.map((item) => item.id),
    };

    setLoading(true);
    try {
      await tripServices.StatusUpdate(data.id, payload);
      onClose();
      handleReload();
      toast.success(t("tripInformationPage.status_updated"));
    } catch (error) {
      toast.error(t("tripInformationPage.status_update_failed"));
      setLoading(false);
    }
  };

  console.log("formData", formData);

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;

    setCheckData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  return (
    <div className={isStatusOpen ? "h-[50vh]" : ""}>
      <p className="text-center text-red-500">{error?.expensePending}</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* ---------------------Status select --------------------- */}
        <div className="sm:col-span-2">
          <LabelField htmlFor="status">
            {t("tripInformationPage.status")}
          </LabelField>
          <SelectField
            name="status"
            options={statusOptions}
            value={formData.status || ""}
            onChange={handleChange}
            placeholder={t("tripInformationPage.status")}
            menuIsOpen={isStatusOpen}
            onMenuOpen={() => setIsStatusOpen(true)}
            onMenuClose={() => setIsStatusOpen(false)}
          />
        </div>

        {/* --------------------- all expense --------------------- */}
        {isDelivered && (
          <div className="grid grid-cols-1 gap-2 sm:col-span-2 sm:grid-cols-2 lg:grid-cols-5">
            {/* Suspense */}
            <div>
              <Checkbox
                label={`${t("tripInformationPage.advance")} ৳${Number(data?.totals?.advanceAmount)}`}
                value={checkData.suspense}
                name="suspense"
                id="suspense"
                labelClass="text-sm text-gray-800 tracking-wide dark:text-white"
                activeClass="ring-success-500 bg-success-500 text-success-500 "
                onChange={handleCheckboxChange}
              />

              {error?.supplier && (
                <p className="text-xs text-red-500">{error?.supplier}</p>
              )}
            </div>

            {/* Customer */}
            <div>
              <Checkbox
                label={`${t("tripInformationPage.customer")} ৳${Number(data?.totals?.customerBillAmount)}`}
                value={checkData.customer}
                name="customer"
                id="customer"
                labelClass="text-sm text-gray-800 tracking-wide dark:text-white"
                activeClass="ring-success-500 bg-success-500 text-success-500 "
                onChange={handleCheckboxChange}
              />

              {error?.customer && (
                <p className="text-xs text-red-500">{error?.customer}</p>
              )}
            </div>

            {/* Supplier */}
            <div>
              <Checkbox
                label={`${t("tripInformationPage.supplier")} ৳${Number(data?.totals?.supplierAmount)}`}
                value={checkData.supplier}
                name="supplier"
                id="supplier"
                labelClass="text-sm text-gray-800 tracking-wide dark:text-white"
                activeClass="ring-success-500 bg-success-500 text-success-500 "
                onChange={handleCheckboxChange}
              />

              {error?.supplier && (
                <p className="text-xs text-red-500">{error?.supplier}</p>
              )}
            </div>

            {/* Fuel */}
            <div>
              <Checkbox
                label={
                  `${t("tripInformationPage.fuel")} ৳` +
                  Number(
                    (data?.totals?.outSidefuelAmount || 0) +
                      (data?.totals?.inSidefuelAmount || 0),
                  )
                }
                value={checkData.fuel}
                name="fuel"
                id="fuel"
                labelClass="text-sm text-gray-800 tracking-wide dark:text-white"
                activeClass="ring-success-500 bg-success-500 text-success-500 "
                onChange={handleCheckboxChange}
              />

              {error?.fuel && (
                <p className="text-xs text-red-500">{error?.fuel}</p>
              )}
            </div>

            {/* Expense */}
            <div>
              <Checkbox
                label={`${t("tripInformationPage.expense")} ৳${Number(data?.totals?.expenseAmount || 0)}`}
                value={checkData.expense}
                name="expense"
                id="expense"
                labelClass="text-sm text-gray-800 tracking-wide dark:text-white"
                activeClass="ring-success-500 bg-success-500 text-success-500 "
                onChange={handleCheckboxChange}
              />

              {error?.expense && (
                <p className="text-xs text-red-500">{error?.expense}</p>
              )}
            </div>
          </div>
        )}

        {/* ---------------------Start Date time --------------------- */}
        <div>
          <LabelField htmlFor="load_date">
            {t("tripInformationPage.load_date")}
          </LabelField>
          <DateTimePickerField
            name="load_date"
            value={formData.load_date}
            onChange={(date) => handleChange("load_date", date)}
            disabled={true}
          />
        </div>

        {/* --------------------- Odometer Start --------------------- */}
        <div>
          <LabelField htmlFor="odometerStart">
            {t("tripInformationPage.odometer_start")}
          </LabelField>
          <InputField
            id="odometerStart"
            name="odometerStart"
            value={formData.odometerStart || ""}
            onChange={handleChange}
            placeholder={t("tripInformationPage.odometer_start")}
            isDisabled
          />
        </div>

        {/* --------------------- Delivered Section --------------------- */}
        {isDelivered && (
          <>
            <div>
              <LabelField htmlFor="unload_date">
                {t("tripInformationPage.unload_date")}
              </LabelField>
              <DateTimePickerField
                name="unload_date"
                value={formData.unload_date}
                onChange={(date) => handleChange("unload_date", date)}
              />
              {error?.unloadDate && (
                <p className="text-xs text-red-500">{error?.unloadDate}</p>
              )}
            </div>

            {/* --------------------- Odometer End --------------------- */}
            <div>
              <LabelField htmlFor="odometerEnd">
                {t("tripInformationPage.odometer_end")} [
                {Number(formData.odometerEnd || 0) -
                  Number(formData.odometerStart || 0)}{" "}
                km]
              </LabelField>

              <InputField
                id="odometerEnd"
                name="odometerEnd"
                value={formData.odometerEnd || ""}
                onChange={handleChange}
                placeholder={t("tripInformationPage.odometer_end")}
              />
              {error?.odometerEnd && (
                <p className="text-xs text-red-500">{error?.odometerEnd}</p>
              )}
            </div>
          </>
        )}
      </div>

      {/* --------------------- handle Submit --------------------- */}
      <div class="flex justify-center pt-6">
        <button
          className="mx-auto mt-6 flex items-center justify-center gap-2 rounded bg-green-500 px-4 py-2 text-white hover:bg-green-600 disabled:opacity-70"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
          )}
          {loading
            ? t("tripInformationPage.submitting")
            : t("tripInformationPage.submit")}
        </button>
      </div>
    </div>
  );
}
