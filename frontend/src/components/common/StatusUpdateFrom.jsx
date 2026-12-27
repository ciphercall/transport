import { LabelField, SelectField } from "@/components/ui/FromField";
import Modal from "@/components/ui/Modal";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { getErrorMessage } from "@/lib/errorEnvelope";

export default function StatusUpdateFrom({
  selected,
  setSelected,
  service,
  statusOptions,
  onStatusUpdated,
  title,
  handleReload,
  permission = "single", // default for single, multi
  setPermission,
  multiSelect,
  setMultiSelect,
  openModel,
}) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    status: "",
  });
  const [isSelectOpen, setIsSelectOpen] = useState(false); // ✅ track open state
  const [loading, setLoading] = useState(false); // ✅ track loading state

  console.log("select", multiSelect);

  useEffect(() => {
    if (selected?.data?.status) {
      setFormData({ status: selected.data.status });
    }
  }, [selected]);

  // const handleSubmit = async () => {
  //   if (!selected?.data?.id) {
  //     toast.error("No area selected");
  //     return;
  //   }
  //
  //   try {
  //     const payload = {
  //       id: selected.data.id,
  //       status: formData.status,
  //     };
  //
  //     const res = await service.updateStatus(payload.id, payload.status);
  //
  //     console.log("res", res);
  //
  //     if (res?.success) {
  //       toast.success("Status updated successfully!");
  //       // 🔥 AUTO UPDATE TABLE WITHOUT RELOAD
  //       handleReload();
  //       onStatusUpdated(payload.id, payload.status);
  //     } else {
  //       toast.success(res?.message || "Status updated.");
  //       handleReload();
  //       // 🔥 AUTO UPDATE TABLE WITHOUT RELOAD
  //       onStatusUpdated(payload.id, payload.status);
  //     }
  //
  //     setSelected(null);
  //   } catch (error) {
  //     console.error("Update failed:", error);
  //     toast.error("Failed to update status!");
  //   }
  // };

  const handleSubmit = async () => {
    if (permission === "multi") {
      if (!multiSelect || multiSelect.length === 0) {
        toast.error(t("tripInformationPage.no_items_selected"));
        return;
      }

      try {
        setLoading(true); // ✅ start loading

        const updatePromises = multiSelect.map((item) =>
          service.updateStatus(item.id, formData.status),
        );

        const results = await Promise.all(updatePromises);

        results.forEach((res, index) => {
          if (res?.success) {
            onStatusUpdated(multiSelect[index].id, formData.status);
          }
        });

        toast.success(t("tripInformationPage.statuses_updated"));
        handleReload();
        setPermission("");
        setMultiSelect([]);
      } catch (error) {
        // A partially-failed bulk update used to be completely silent.
        console.error("Multi-update failed:", error);
        toast.error(getErrorMessage(error, t("tripInformationPage.status_update_failed")));
      }
    } else {
      // 🔹 Single mode (existing logic)
      if (!selected?.data?.id) {
        toast.error(t("tripInformationPage.no_item_selected"));
        return;
      }

      try {
        setLoading(true); // ✅ start loading

        const payload = {
          id: selected.data.id,
          status: formData.status,
        };

        const res = await service.updateStatus(payload.id, payload.status);

        // Only a confirmed success may toast success and update local state.
        // Previously any response without `success:true` — including
        // `success:false` and `status:'error'` — was reported as a success.
        const confirmed = res?.success === true;

        if (!confirmed) {
          toast.error(
            res?.message || t("tripInformationPage.status_update_failed"),
          );
          return;
        }

        toast.success(t("tripInformationPage.status_updated"));

        onStatusUpdated(payload.id, payload.status);
        handleReload();
        setSelected(null);
      } catch (error) {
        console.error("Update failed:", error);
        toast.error(getErrorMessage(error, t("tripInformationPage.status_update_failed")));
      } finally {
        setLoading(false); // ✅ stop loading
      }
    }
  };

  const handleClose = () => {
    if (permission === "multi") {
      setPermission("");
      setMultiSelect([]);
    }
    setSelected(null);
  };

  return (
    <Modal
      activeModal={
        selected?.action === "status" ||
        (permission === "multi" && Boolean(openModel))
      }
      onClose={handleClose}
      title={title || t("tripInformationPage.update_status")}
      centered
      className="max-w-xl rounded-xl"
      onSubmit={handleSubmit}
      labelClass="hidden"
    >
      {/* 👇 dynamic min-h using clsx */}
      <div
        className={clsx(
          "overflow-visible transition-all duration-200",
          isSelectOpen ? "min-h-60" : "",
        )}
      >
        <LabelField htmlFor="status">
          {t("tripInformationPage.status")}
        </LabelField>
        <SelectField
          name="status"
          id="status"
          value={formData.status}
          options={statusOptions}
          menuIsOpen={isSelectOpen}
          onMenuOpen={() => setIsSelectOpen(true)}
          onMenuClose={() => setIsSelectOpen(false)}
          onChange={(e) => {
            setFormData({ ...formData, status: e.target.value });
            setIsSelectOpen(false); // close when selecting
          }}
        />
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={handleClose}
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
