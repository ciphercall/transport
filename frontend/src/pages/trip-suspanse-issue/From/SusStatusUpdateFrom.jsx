import { InputField, LabelField, SelectField } from "@/components/ui/FromField";
import Modal from "@/components/ui/Modal";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import clsx from "clsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import TripServices from "@/services/TripServices.js";
import TripSuspenseIssueService from "@/services/TripSuspenseIssueService.js";
import { paymentTypes } from "@/data/selectDemoData.js";
import { useTranslation } from "react-i18next";

export default function SusStatusUpdateForm({
  selected,
  setSelected,
  service,
  statusOptions,
  onStatusUpdated,
  title,
  handleReload,
  permission = "single", // "single" | "multi"
  setPermission,
  multiSelect,
  setMultiSelect,
  openModel,
}) {
  const { t } = useTranslation();
  const translatedPaymentTypes = paymentTypes.map((option) => ({
    ...option,
    label: t(`tripSuspenseIssues.${option.value.replaceAll(" ", "_")}`, {
      defaultValue: option.label,
    }),
  }));
  const [formData, setFormData] = useState({
    status: "",
    trip_id: "",
    employeeId: "",
    ledger: true,
    paymentMethodId: "",
    suspanseAmount: "",
    paymentHead_id: "",
    account_head: "",
  });
  const [driverExpOption, setDriverExpOption] = useState([]);
  const [amount, setAmount] = useState({
    pending: 0,
    approved: "",
  });
  const [deriver, setDeriver] = useState({
    amount: "",
    has_ledger: null,
  });

  // ✅ Each dropdown has its own open state to avoid conflicts
  const [openDropdown, setOpenDropdown] = useState(null); // "status" | "paymentMethodId" | "employeeId" | null

  const { employeesData, tripsData, bankListsData, fetchData } =
    useGlobalData();

  useEffect(() => {
    if (employeesData.length === 0) fetchData("employees");
    if (tripsData.length === 0) fetchData("trips");
    if (bankListsData.length === 0) fetchData("bankLists");
  }, [bankListsData.length, employeesData.length, fetchData, tripsData.length]);

  // ✅ Auto-fill form from selected.data
  useEffect(() => {
    if (selected?.data) {
      const d = selected.data;
      setFormData({
        status: d.status ?? "",
        paymentMethodId: d.payment_method ?? "",
        suspanseAmount: d.advance_amount ?? "",
        // Match employee id from employeesData — stored as employeeId
        trip_id: d.trip?.id ?? "",
        paymentHead_id: d.bank.id ?? "",
        employeeId: d.employee?.employeeId ?? "",
        account_head: d.account_head ?? "",
      });
    }
  }, [selected]);

  console.log("selected", selected);
  console.log("formData", formData);

  useEffect(() => {
    const driverId = formData.employeeId;
    if (!driverId) return;

    const fetchPaymentHead = async () => {
      try {
        const res = await new TripSuspenseIssueService().getPaymentHeadOptions({
          payment_method: formData.paymentMethodId,
          driver_id: driverId,
        });

        const options = res.data.map((item) => ({
          value: item.id,
          label: item.shortName || item.name,
        }));

        setDriverExpOption(options);

        // ✅ Auto-select first — set BOTH id and label
        if (
          formData.paymentMethodId === "driver suspense" &&
          options.length > 0
        ) {
          setFormData((prev) => ({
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
  }, [formData.paymentMethodId, formData.employeeId]);

  console.log("option", driverExpOption);

  const fetchTripData = useCallback(async () => {
    if (!formData.trip_id) return;

    try {
      const res = await new TripServices().getOne(formData.trip_id);
      const response = await new TripSuspenseIssueService().salesEmployeesFlat({
        employeeId: formData.employeeId,
      });

      console.log("response", response.data[0]);

      const issues = res?.suspenseIssues || [];
      const row = response?.data?.[0] || {}; //new add

      let pending = 0;
      let approved = 0;

      issues.forEach((item) => {
        const amount = Number(item.advance_amount) || 0;

        if (item.status === "pending") {
          pending += amount;
        }

        if (item.status === "approved") {
          approved += amount;
        }
      });

      setAmount({
        pending,
        approved,
      });

      setDeriver({
        amount: Number(response.data[0].current_balance) || 0,
        has_ledger: response.data[0].has_ledger,
      });

      // ledger id auto set
      setFormData((prev) => ({
        ...prev,
        account_head: row.ledger_id || row.id || "",
      })); //new add

      console.log("pending:", pending, "approved:", approved);
    } catch (error) {
      console.error("Failed to fetch trip data:", error);
    }
  }, [formData.employeeId, formData.trip_id]);

  useEffect(() => {
    if (formData.trip_id || formData.employeeId) {
      fetchTripData();
    }
  }, [fetchTripData, formData.employeeId, formData.trip_id]);

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setOpenDropdown(null); // close dropdown after selection
  };

  const handleSubmit = async () => {
    if (permission === "multi") {
      if (!multiSelect || multiSelect.length === 0) {
        toast.error(t("tripSuspenseIssues.no_items_selected"));
        return;
      }

      try {
        const updatePromises = multiSelect.map((item) =>
          service.updateStatus(item.id, formData.status, {
            paymentMethodId: formData.paymentMethodId,
            suspanseAmount: formData.suspanseAmount,
            employeeId: formData.employeeId,
          }),
        );

        const results = await Promise.all(updatePromises);

        results.forEach((res, index) => {
          if (res?.success) {
            onStatusUpdated(multiSelect[index].id, formData.status);
          }
        });

        toast.success(t("tripSuspenseIssues.statuses_updated"));
        handleReload();
        setPermission("");
        setMultiSelect([]);
      } catch (error) {
        console.error("Multi-update failed:", error);
        toast.error(t("tripSuspenseIssues.statuses_update_failed"));
      }

      return;
    }

    // ── Single mode ──────────────────────────────────────────
    if (!selected?.data?.id) {
      toast.error(t("tripSuspenseIssues.no_item_selected"));
      return;
    }

    if (formData.status === selected.status) {
      toast.error(t("tripSuspenseIssues.select_status_error"));
      return;
    }

    if (!formData.paymentHead_id) {
      toast.error(t("tripSuspenseIssues.select_payment_head"));
      return;
    }

    // ledger check
    if (
      permission === "single" &&
      formData.employeeId &&
      deriver.has_ledger === false
    ) {
      toast.error(t("tripSuspenseIssues.create_driver_ledger"));
      return;
    }

    try {
      const res = await service.updateStatus(selected.data.id, {
        status: formData.status,
        advance_amount: formData.suspanseAmount,
        payment_method: formData.paymentMethodId,
        paymentHead_id: formData.paymentHead_id,
        account_head: formData.account_head,
      });

      if (res?.success) {
        toast.success(t("tripSuspenseIssues.status_updated"));
      } else {
        toast.info(
          res?.message || t("tripSuspenseIssues.status_updated_fallback"),
        );
      }

      handleReload();
      setSelected(null);
    } catch (error) {
      console.error("Update failed:", error);
      toast.error(t("tripSuspenseIssues.status_update_failed"));
    }
  };

  const handleClose = () => {
    if (permission === "multi") {
      setPermission("");
      setMultiSelect([]);
    }
    setSelected(null);
    setOpenDropdown(null);
  };

  const isModalOpen =
    selected?.action === "status" ||
    (permission === "multi" && Boolean(openModel));

  const paymentOptions = [
    { label: "Cash", value: "cash" },
    { label: "Mobile Banking", value: "mobile banking" },
    { label: "Online Banking", value: "current account" },
  ];

  const handleCreateLedger = async () => {
    if (!formData.employeeId) {
      toast.error(t("tripSuspenseIssues.select_driver"));
      return;
    }

    try {
      // 👉 call your service (adjust API name)
      const res = await new TripSuspenseIssueService().syncDriverHelperLedgers({
        employee_id: formData.employeeId,
      });

      if (res?.success) {
        toast.success(t("tripSuspenseIssues.ledger_created"));

        // 👉 update UI instantly
        // deriver.has_ledger = true;  //old
        // 👉 optional: refresh employees or related data
        // fetchData("employees");   //old

        setDeriver((prev) => ({
          ...prev,
          has_ledger: true,
        })); //new add

        fetchData("employees");
        await fetchTripData();
      } else {
        toast.error(
          res?.message || t("tripSuspenseIssues.ledger_create_failed"),
        );
      }
    } catch (error) {
      console.error(error);
      toast.error(t("tripSuspenseIssues.generic_error"));
    }
  };

  return (
    <Modal
      activeModal={isModalOpen}
      onClose={handleClose}
      title={title || t("tripSuspenseIssues.update_status")}
      centered
      className="max-w-3xl rounded-xl"
      onSubmit={handleSubmit}
      labelClass="hidden"
    >
      {/* ✅ min-h expands only when any dropdown is open */}
      <div
        className={clsx(
          "overflow-visible transition-all duration-200",
          openDropdown ? "min-h-64" : "",
        )}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Trip */}
          <div className="col-span-2 flex items-end justify-between gap-4">
            {/* Trip Select */}
            <div className="w-full">
              <LabelField htmlFor="trip_id">
                {t("tripSuspenseIssues.trip")}
              </LabelField>
              <SelectField
                id="trip_id"
                name="trip_id"
                options={tripsData}
                value={formData.trip_id}
                onChange={(selected) => {
                  const val = selected?.value ?? selected?.target?.value ?? "";
                  handleFieldChange("trip_id", val);
                }}
                isDisabled
              />
            </div>

            {/* Amount Info */}
            <div className="min-w-[140px] text-sm">
              <p className="flex justify-between">
                <span className="text-gray-800 dark:text-gray-100">
                  {t("tripSuspenseIssues.trip_approved")}:
                </span>
                <span className="font-semibold">{amount?.approved}</span>
              </p>
              <p className="flex justify-between">
                <span className="text-gray-800 dark:text-gray-100">
                  {t("tripSuspenseIssues.trip_pending")}:
                </span>
                <span className="font-semibold">{amount?.pending}</span>
              </p>
            </div>
          </div>

          {/* Driver */}
          {permission === "single" && (
            <div>
              <LabelField htmlFor="employeeId">
                <div className="flex items-center justify-between">
                  <span>
                    {t("tripSuspenseIssues.driver")} ({deriver?.amount})
                  </span>

                  {!deriver?.has_ledger && (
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
                name="employeeId"
                id="employeeId"
                value={formData.employeeId}
                options={employeesData}
                menuIsOpen={openDropdown === "employeeId"}
                onMenuOpen={() => setOpenDropdown("employeeId")}
                onMenuClose={() => setOpenDropdown(null)}
                onChange={(selected) => {
                  // React-Select returns the option object {label, value}
                  // If your SelectField wraps it and returns e.target.value, adjust accordingly
                  const val = selected?.value ?? selected?.target?.value ?? "";
                  handleFieldChange("employeeId", val);
                }}
                isDisabled
              />

              {!deriver.has_ledger && (
                <p className="text-xs text-red-500">
                  {t("tripSuspenseIssues.add_ledger_first")}
                </p>
              )}
            </div>
          )}

          {/* Payment Method */}
          <div>
            <LabelField htmlFor="paymentMethodId">
              {t("tripSuspenseIssues.payment_method")}
            </LabelField>
            <SelectField
              name="paymentMethodId"
              id="paymentMethodId"
              value={formData.paymentMethodId}
              options={translatedPaymentTypes}
              menuIsOpen={openDropdown === "paymentMethodId"}
              onMenuOpen={() => setOpenDropdown("paymentMethodId")}
              onMenuClose={() => setOpenDropdown(null)}
              onChange={(selected) => {
                const val = selected?.value ?? selected?.target?.value ?? "";
                handleFieldChange("paymentMethodId", val);
              }}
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
              value={formData.paymentHead_id || ""}
              onChange={(selected) => {
                const val = selected?.value ?? selected?.target?.value ?? "";
                handleFieldChange("paymentHead_id", val);
              }}
            />

            {!formData.paymentHead_id && (
              <p className="text-xs text-red-500">
                {t("tripSuspenseIssues.add_ledger_first")}
              </p>
            )}
          </div>

          {/* suspanseAmount */}
          <div>
            <LabelField htmlFor="suspanseAmount">
              {t("tripSuspenseIssues.suspense_amount")}
            </LabelField>
            <InputField
              id="suspanseAmount"
              name="suspanseAmount"
              value={formData.suspanseAmount || ""}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  suspanseAmount: e.target.value,
                }))
              }
            />
          </div>

          {/* Status */}
          <div>
            <LabelField htmlFor="status">
              {t("tripSuspenseIssues.status")}
            </LabelField>
            <SelectField
              name="status"
              id="status"
              value={formData.status}
              options={statusOptions}
              menuIsOpen={openDropdown === "status"}
              onMenuOpen={() => setOpenDropdown("status")}
              onMenuClose={() => setOpenDropdown(null)}
              onChange={(selected) => {
                const val = selected?.value ?? selected?.target?.value ?? "";
                handleFieldChange("status", val);
              }}
            />
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={handleClose}
          className="rounded-md bg-red-500 px-4 py-2 text-white hover:bg-red-600"
        >
          {t("tripSuspenseIssues.cancel")}
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          className="rounded-md bg-green-500 px-4 py-2 text-white hover:bg-green-600"
        >
          {t("tripSuspenseIssues.update")}
        </button>
      </div>
    </Modal>
  );
}
