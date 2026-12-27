import { useEffect, useState } from "react";
import Select from "@/components/ui/Select";
// Alerts
import Alert from "../../ui/Alert";
import { toast } from "react-toastify";
import StatusUpdateModal from "@/components/ui/StatusUpdateDialog";
import ProductService from "@/services/ProductService";
import { useTranslation } from "react-i18next";

const UpdateProductStatus = ({
  details,
  onSuccess,
  onOpen,
  label,
  displayLabel,
}) => {
  const { t } = useTranslation("translation", { keyPrefix: "productPage" });
  const [open, setOpen] = useState(false);

  // Form state
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (details) {
      setStatus(details.status || "");
    }
  }, [details]);

  // UX state
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});

  async function onConfirm() {
    setLoading(true);
    try {
      setSuccess("");
      setError("");

      const svc = new ProductService();
      const data = await svc.updateStatus(details?.id, status);
      setOpen(false);

      const msg = t("status_updated");
      setSuccess(msg);
      await onSuccess();
      toast.success(msg);
    } catch (err) {
      setError(t("something_went_wrong"));
      console.log(err);
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (open) {
      onOpen();
    }
  }, [open]);

  return (
    <StatusUpdateModal
      open={open}
      setOpen={setOpen}
      status={label} // Pass in the label here to get color based on status
      onConfirm={onConfirm}
      loading={loading}
      title={t("status_update")}
      label={displayLabel || label}
    >
      <form className="text-base text-slate-600 dark:text-slate-300">
        <Select
          label={t("status")}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={[
            { label: t("approved"), value: "approved" },
            { label: t("declined"), value: "declined" },
            { label: t("pending"), value: "pending" },
          ]}
          className="my-4"
        />
      </form>
    </StatusUpdateModal>
  );
};

export default UpdateProductStatus;
