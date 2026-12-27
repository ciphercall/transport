import React, { useState, useEffect } from "react";
import {
  DateTimePickerField,
  InputField,
  LabelField,
  SelectField,
  TextareaField,
} from "@/components/ui/FromField.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import TripServices from "@/services/TripServices.js";
import { useTranslation } from "react-i18next";

const tripServices = new TripServices();
export default function EditPrimaryInfo({ data = [], onClose, handleReload }) {
  const { t } = useTranslation();
  const [tripData, setTripData] = useState({
    tripType: "",
    tripTitle: "",
    OrderNumber: "",
    challan_bill_invoice_number: "",
    load_date: "",
    load_point: [],
    unload_point: [],
    unload_date: "",
    TripSusAmount: "",
    note: "",
  });

  const { areasData, fetchData } = useGlobalData();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (areasData.length === 0) fetchData("areas");
  }, []);

  useEffect(() => {
    if (!data || Object.keys(data).length === 0) return;

    setTripData({
      tripType: data.tripType ?? "",
      tripTitle: data.tripTitle ?? "",
      OrderNumber: data.orderNo ?? "",
      challan_bill_invoice_number: data.challanNumber ?? "",
      load_date: data.startDateTime ?? "",
      unload_date: data.unloadDateTime ?? "",
      // ✅ FIXED HERE
      load_point: data.loadPoints?.map((item) => Number(item.id)) ?? [],
      unload_point: data.unloadPoints?.map((item) => Number(item.id)) ?? [],
      TripSusAmount: data?.tripSuspensAmount,
      note: data.note ?? "",
    });
  }, [data]);

  console.log("tripData", tripData);

  // const handleChange = (e) => {
  //   const { name, value } = e.target;
  //   setTripData({
  //     ...tripData,
  //     [name]: value,
  //   });
  // };

  const handleChange = (nameOrEvent, value) => {
    // Case 1: normal input/select (event)
    if (typeof nameOrEvent === "object") {
      const { name, value } = nameOrEvent.target;
      setTripData((prev) => ({ ...prev, [name]: value }));
      return;
    }

    // Case 2: DateTimePickerField (name + ISO value)
    setTripData((prev) => ({
      ...prev,
      [nameOrEvent]: value,
    }));
  };

  const handleSubmit = async () => {
    const payload = {
      tripId: data.id,
      vehicleId: data.vehicle?.vehicleId,
      tripData: tripData,
    };

    setLoading(true);
    try {
      await tripServices.primaryInfoUpdate(data.id, payload);
      onClose();
      handleReload();
    } catch (err) {
      console.log("err", err);
    }
    setLoading(false);
  };

  return (
    <div className="">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-2">
        {/* tripType */}
        <div class="">
          <LabelField htmlFor="tripType">
            {t("tripInformationPage.trip_type")}
          </LabelField>
          <SelectField
            name="tripType"
            options={[
              { value: "company", label: t("tripInformationPage.company") },
              { value: "outside", label: t("tripInformationPage.outside") },
            ]}
            value={tripData.tripType || ""}
            onChange={handleChange}
            placeholder={t("tripInformationPage.trip_type")}
          />
        </div>

        {/* tripTitle */}
        <div>
          <LabelField htmlFor={"tripTitle"}>
            {t("tripInformationPage.trip_title")}
          </LabelField>
          <InputField
            id="tripTitle"
            name="tripTitle"
            value={tripData.tripTitle || ""}
            onChange={handleChange}
            placeholder={t("tripInformationPage.trip_title")}
          />
        </div>

        {/*  Challan / Bill / Invoice number */}
        <div>
          <LabelField htmlFor={"challan_bill_invoice_number"}>
            {t("tripInformationPage.challan_bill_invoice_number")}
          </LabelField>
          <InputField
            id="challan_bill_invoice_number"
            name="challan_bill_invoice_number"
            value={tripData.challan_bill_invoice_number || ""}
            onChange={handleChange}
            placeholder={t("tripInformationPage.challan_bill_invoice_number")}
          />
        </div>

        {/*  OrderNumber */}
        <div>
          <LabelField htmlFor={"OrderNumber"}>
            {t("tripInformationPage.order_number")}
          </LabelField>
          <InputField
            id="OrderNumber"
            name="OrderNumber"
            value={tripData.OrderNumber || ""}
            onChange={handleChange}
            placeholder={t("tripInformationPage.order_number")}
          />
        </div>

        {/*  Load date */}
        <div>
          <LabelField htmlFor={"load_date"}>
            {t("tripInformationPage.load_date")}
          </LabelField>
          <DateTimePickerField
            name="load_date"
            value={tripData.load_date || ""}
            onChange={(date) => handleChange("load_date", date)}
          />
        </div>

        {/*  Load point select */}
        <div>
          <LabelField htmlFor={"load_point"}>
            {t("tripInformationPage.load_point")}
          </LabelField>
          <SelectField
            name="load_point"
            options={areasData}
            value={tripData.load_point || ""}
            onChange={handleChange}
            placeholder={t("tripInformationPage.select_load_point")}
            isMultiple
          />
        </div>

        {/* trip Suspens Amount*/}
        <div>
          <LabelField htmlFor={"TripSusAmount"}>
            {t("tripInformationPage.suspense_amount")}
          </LabelField>
          <InputField
            id="TripSusAmount"
            name="TripSusAmount"
            value={tripData.TripSusAmount || ""}
            onChange={handleChange}
            placeholder={t("tripInformationPage.suspense_amount")}
          />
        </div>

        {/*  Unload point select*/}
        <div>
          <LabelField htmlFor={"unload_point"}>
            {t("tripInformationPage.unload_point")}
          </LabelField>
          <SelectField
            name="unload_point"
            options={areasData}
            value={tripData.unload_point || ""}
            onChange={handleChange}
            placeholder={t("tripInformationPage.select_unload_point")}
            isMultiple
          />
        </div>

        {/*  Unload date*/}
        <div>
          <LabelField htmlFor={"unload_date"}>
            {t("tripInformationPage.unload_date")}
          </LabelField>
          <DateTimePickerField
            name="unload_date"
            value={tripData.unload_date || ""}
            onChange={(date) => handleChange("unload_date", date)}
          />
        </div>

        {/*  Note*/}
        <div className="md:col-span-2">
          <LabelField htmlFor={"note"}>
            {t("tripInformationPage.note")}
          </LabelField>
          <TextareaField
            id="note"
            name="note"
            value={tripData.note || ""}
            onChange={handleChange}
            placeholder={t("tripInformationPage.note")}
          />
        </div>
      </div>

      <button
        className="mx-auto mt-6 flex items-center justify-center gap-2 rounded bg-blue-500 px-4 py-2 text-white disabled:opacity-70"
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
        )}
        {loading
          ? t("tripInformationPage.updating")
          : t("tripInformationPage.update")}
      </button>
    </div>
  );
}
