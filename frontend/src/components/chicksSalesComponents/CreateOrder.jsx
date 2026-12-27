import {
  InputField,
  LabelField,
  SelectField,
  SearchableSelect,
  TextareaField,
} from "../ui/FromField.jsx";
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import DealerService from "@/services/DealerService.js";

// initialize services
const dealerService = new DealerService();

const paymentTypes = [
  { value: "Cash", label: "Cash" },
  { value: "Credit", label: "Credit" },
  { value: "Bank Transfer", label: "Bank Transfer" },
  { value: "Mobile Payment", label: "Mobile Payment" },
];

const salesTypes = [
  { value: "Retail", label: "Retail" },
  { value: "Wholesale", label: "Wholesale" },
  { value: "Corporate", label: "Corporate" },
  { value: "Special Order", label: "Special Order" },
];

export default function CreateOrder({
  dealers,
  zones,
  employees = [],
  setSelectedDealer,
  dealerConfirm,
  setDealerConfirm,
  formData,
  setFormData,
  setValidationErrors,
  validationErrors,
  setSelectedZone,
  setZoneConfirm,
  setAddProducts,
  selectedBookingDetails,
  allEdit,
  dealerBalance,
  setDealerBalance,
}) {
  const [loadingBalance, setLoadingBalance] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Set default values
  useEffect(() => {
    if (allEdit || selectedBookingDetails) {
      setFormData((prev) => ({
        ...prev,
        dealerId:
          allEdit?.dealer.id || selectedBookingDetails?.dealer?.id || "",
        salesType: allEdit?.saleType || selectedBookingDetails?.salesType || "",
        paymentType:
          allEdit?.paymentType || selectedBookingDetails?.paymentType || "",
        zoneId: allEdit?.cZone.id || selectedBookingDetails?.cZone?.id || "",
        invoiceDate:
          allEdit?.invoiceDate || selectedBookingDetails?.invoiceDate || "",
        dueDate: allEdit?.dueDate || selectedBookingDetails?.invoiceDate || "",
        isAuthorized: !!selectedBookingDetails?.priceOwnerId,
        priceOwnerId: selectedBookingDetails?.priceOwnerId || "",
        notes: allEdit?.note || "",
        hNotes: allEdit?.hNote || "",
      }));
    }
  }, [selectedBookingDetails, allEdit]);

  useEffect(() => {
    const zoneId = selectedBookingDetails?.cZone?.id || allEdit?.cZone?.id;

    if (zoneId) {
      setSelectedZone(zoneId);
      setAddProducts([]);
    }
  }, [selectedBookingDetails, allEdit, setSelectedZone, setAddProducts]);

  // Fetch balance when dealer is selected
  useEffect(() => {
    if (!isInitialLoad && formData.dealerId) {
      fetchDealerBalance(formData.dealerId);
      setSelectedDealer(dealers.find((d) => d.value === formData.dealerId));
    } else {
      setIsInitialLoad(false);
    }
  }, [formData.dealerId]);

  async function fetchDealerBalance(dealerId) {
    if (!dealerId) {
      setDealerBalance(null);
      return;
    }

    setLoadingBalance(true);
    try {
      const balance = await dealerService.getDealerFeedChicksBalance(dealerId);

      setDealerBalance(balance);
    } catch (error) {
      console.error("Error fetching dealer balance:", error);
      toast.error(`Failed to load balance for dealer`);
      setDealerBalance("Unavailable");
    } finally {
      setLoadingBalance(false);
    }
  }

  const handleSelectChange = (name) => (selectedOption) => {
    const value = selectedOption ? selectedOption.value : "";
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setDealerConfirm(false);
    setZoneConfirm(false);

    // Clear error when field changes
    setValidationErrors((prev) => ({
      ...prev,
      [name]: undefined,
    }));

    if (name === "zoneId") {
      setSelectedZone(value);
      setAddProducts([]);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    // Clear error when field changes
    setValidationErrors((prev) => ({
      ...prev,
      [name]: undefined,
    }));
  };

  console.log("dealerBalance", dealerBalance);

  return (
    <div className="rounded-md bg-white p-4 shadow dark:bg-gray-800">
      <h1 className="mb-4 text-xl font-bold text-gray-800 dark:text-gray-100">
        Create Order
      </h1>

      <form>
        <div className="space-y-4">
          {/* Dealer Selection and Balance */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="flex flex-col md:col-span-3">
              <LabelField>Select Dealer</LabelField>
              <SearchableSelect
                options={dealers}
                value={dealers.find(
                  (option) => option.value === formData.dealerId,
                )}
                onChange={handleSelectChange("dealerId")}
                placeholder="Search dealer..."
                isInvalid={!!validationErrors.dealerId}
              />
              {validationErrors.dealerId && (
                <p className="mt-1 text-xs text-red-500">
                  {validationErrors.dealerId}
                </p>
              )}
              {dealerConfirm && (
                <p className="mt-1 text-xs text-red-500">
                  Please select a dealer
                </p>
              )}
            </div>

            <div className="flex flex-col">
              <LabelField>Dealer Balance</LabelField>
              <div className="flex min-h-[42px] items-center rounded bg-gray-100 p-2 dark:bg-gray-700">
                {loadingBalance ? (
                  <span className="text-gray-500">Loading balance...</span>
                ) : dealerBalance?.current_balance !== null ? (
                  <>
                    <span
                      className={`font-medium ${dealerBalance?.current_balance >= 0 ? "text-green-500" : "text-red-500"}`}
                    >
                      D:
                      {typeof dealerBalance?.current_balance === "number"
                        ? `${dealerBalance?.current_balance.toLocaleString()} TK`
                        : dealerBalance?.current_balance}
                    </span>{" "}
                    <span className="px-1"> / </span>
                    <span
                      className={`font-medium ${dealerBalance?.chicksCurrentBalance >= 0 ? "text-green-500" : "text-red-500"}`}
                    >
                      C:
                      {typeof dealerBalance?.chicksCurrentBalance === "number"
                        ? `${dealerBalance?.chicksCurrentBalance.toLocaleString()} TK`
                        : dealerBalance?.chicksCurrentBalance}
                    </span>{" "}
                    <span className="pl-2 font-medium text-gray-200">TK</span>
                  </>
                ) : (
                  <span className="text-gray-500">No balance</span>
                )}
              </div>
            </div>
          </div>

          {/* Sales and Payment Types */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col">
              <LabelField>Sales Type</LabelField>
              <SelectField
                options={salesTypes}
                value={salesTypes.find(
                  (option) => option.value === formData.salesType,
                )}
                onChange={handleSelectChange("salesType")}
                placeholder="Select sales type"
                isInvalid={!!validationErrors.salesType}
              />
              {validationErrors.salesType && (
                <p className="mt-1 text-xs text-red-500">
                  {validationErrors.salesType}
                </p>
              )}
            </div>

            <div className="flex flex-col">
              <LabelField>Payment Type</LabelField>
              <SelectField
                options={paymentTypes}
                value={paymentTypes.find(
                  (option) => option.value === formData.paymentType,
                )}
                onChange={handleSelectChange("paymentType")}
                placeholder="Select payment type"
                isInvalid={!!validationErrors.paymentType}
              />
              {validationErrors.paymentType && (
                <p className="mt-1 text-xs text-red-500">
                  {validationErrors.paymentType}
                </p>
              )}
            </div>
          </div>

          {/* Date Selection */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col">
              <LabelField htmlFor="invoiceDate">Invoice Date</LabelField>
              <InputField
                type="date"
                id="invoiceDate"
                name="invoiceDate"
                value={formData.invoiceDate}
                onChange={handleInputChange}
                isInvalid={!!validationErrors.invoiceDate}
              />
              {validationErrors.invoiceDate && (
                <p className="mt-1 text-xs text-red-500">
                  {validationErrors.invoiceDate}
                </p>
              )}
            </div>
            {/* Due Date */}
            <div className="flex flex-col">
              <LabelField htmlFor="dueDate">Due Date</LabelField>
              <InputField
                type="date"
                id="dueDate"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleInputChange}
                min={formData.invoiceDate}
                isInvalid={!!validationErrors.dueDate}
              />
              {validationErrors.dueDate && (
                <p className="mt-1 text-xs text-red-500">
                  {validationErrors.dueDate}
                </p>
              )}
            </div>
          </div>

          {/* Zone and Authorization */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col">
              <LabelField>Zone</LabelField>
              <SelectField
                options={zones}
                value={zones.find((option) => option.value === formData.zoneId)}
                onChange={handleSelectChange("zoneId")}
                placeholder="Select zone"
              />
              {validationErrors.zoneId && (
                <p className="mt-1 text-xs text-red-500">
                  {validationErrors.zoneId}
                </p>
              )}
            </div>

            <div className="flex items-end gap-2">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isAuthorized"
                  name="isAuthorized"
                  checked={formData.isAuthorized}
                  onChange={handleInputChange}
                  className="h-5 w-5 rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                <LabelField htmlFor="isAuthorized" className="ml-2 mt-2">
                  Authorized
                </LabelField>
              </div>

              {formData.isAuthorized && (
                <div className="flex-1">
                  <SearchableSelect
                    options={employees}
                    value={employees.find(
                      (option) => option.value === formData.priceOwnerId,
                    )}
                    onChange={handleSelectChange("priceOwnerId")}
                    placeholder="Select authorizer..."
                    isInvalid={!!validationErrors.priceOwnerId}
                    className="w-[16.5rem]"
                  />
                  {validationErrors.priceOwnerId && (
                    <p className="mt-1 text-xs text-red-500">
                      {validationErrors.priceOwnerId}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/*  Notes and hNotes */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col">
              <LabelField>Notes</LabelField>
              <TextareaField
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
              />
            </div>
            <div className="flex flex-col">
              <LabelField>Hatchery Notes</LabelField>
              <TextareaField
                name="hNotes"
                value={formData.hNotes}
                onChange={handleInputChange}
              />
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
