import { LabelField, SelectField } from "@/components/ui/FromField";
import Modal from "@/components/ui/Modal";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import clsx from "clsx";
import { useTranslation } from "react-i18next";

export default function StatusUpdateFrom({
  selected,
  setSelected,
  service,
  statusOptions,
  onStatusUpdated,
  title,
  showSettlementSummary = false,
}) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    status: "",
  });
  const [loading, setLoading] = useState(false);

  console.log("selecteed", selected);

  const [isSelectOpen, setIsSelectOpen] = useState(false); // ✅ track open state

  useEffect(() => {
    if (selected?.data?.status) {
      setFormData({ status: selected.data.status });
    }
  }, [selected]);

  const handleSubmit = async () => {
    if (!selected?.data?.id) {
      toast.error(t("tripSettlements.no_item_selected"));
      return;
    }

    try {
      setLoading(true); // ✅ start loading

      const payload = {
        id: selected.data.id,
        status: formData.status,
      };

      const res = await service.updateStatus(payload.id, payload.status);

      if (res?.success || res?.message) {
        toast.success(t("tripSettlements.status_updated"));

        console.log(payload.id, payload.status);

        // 🔥 AUTO UPDATE TABLE WITHOUT RELOAD
        onStatusUpdated(payload.id, payload.status);
      } else {
        toast.info(
          res?.message || t("tripSettlements.status_updated_fallback"),
        );
      }

      setSelected(null);
    } catch (error) {
      console.error("Update failed:", error);
      toast.error(t("tripSettlements.status_update_failed"));
    } finally {
      setLoading(false); // ✅ stop loading
    }
  };

  return (
    <Modal
      activeModal={selected?.action === "status"}
      onClose={() => setSelected(null)}
      title={title}
      centered
      className="max-w-xl rounded-xl"
      onSubmit={handleSubmit}
      labelClass="hidden"
    >
      {showSettlementSummary && (
        <div className="grid grid-cols-4 gap-2 pb-4 text-xs font-bold">
          <p>
            {t("tripSettlements.advance")}: ৳
            {Number(selected?.data?.advance_amount)}
          </p>
          <p>
            {t("tripSettlements.driver_paid")}: ৳
            {Number(selected?.data?.cash_paid_to_driver)}
          </p>
          <p>
            {t("tripSettlements.driver_carried")}: ৳
            {Number(selected?.data?.driver_payable_carried)}
          </p>
          <p>
            {t("tripSettlements.return")}: ৳
            {Number(selected?.data?.cash_return_received)}
          </p>
          <p>
            {t("tripSettlements.total_fuel")}: ৳
            {Number(selected?.data?.fuel_total)}
          </p>
          <p>
            {t("tripSettlements.payable")}: ৳
            {Number(selected?.data?.payable_amount)}
          </p>
          <p>
            {t("tripSettlements.total_used")}: ৳
            {Number(selected?.data?.used_total)}
          </p>
          <p>
            {t("tripSettlements.total_expense")}: ৳
            {Number(selected?.data?.expense_total)}
          </p>
        </div>
      )}
      {/* 👇 dynamic min-h using clsx */}
      <div
        className={clsx(
          "overflow-visible transition-all duration-200",
          isSelectOpen ? "min-h-60" : "",
        )}
      >
        <LabelField htmlFor="status">{t("tripSettlements.status")}</LabelField>
        <SelectField
          name="status"
          id="status"
          value={formData.status}
          options={statusOptions}
          onFocus={() => setIsSelectOpen(true)} // 👈 open
          onBlur={() => setIsSelectOpen(false)} // 👈 close
          onChange={(e) =>
            setFormData({
              ...formData,
              status: e.target.value,
            })
          }
        />
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="rounded-md bg-red-500 px-4 py-2 text-white hover:bg-red-600"
        >
          {t("tripInformationPage.cancel")}
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          className="rounded-md bg-green-500 px-4 py-2 text-white hover:bg-green-600"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
              {t("tripInformationPage.updating")}
            </span>
          ) : (
            t("tripInformationPage.update")
          )}
        </button>
      </div>
    </Modal>
  );
}
