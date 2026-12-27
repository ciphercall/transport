import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import UpdateModal from "../../ui/UpdateModal";
import Textinput from "../../ui/Textinput";
import Fileinput from "../../ui/Fileinput";
import Checkbox from "@/components/ui/Checkbox";
import Select from "@/components/ui/Select";
import DesignationService from "@/services/DesignationService";
// Alerts
import Alert from "../../ui/Alert";
import { toast } from "react-toastify";
import Textarea from "@/components/ui/Textarea";
import DepartmentService from "@/services/DepartmentService";

const UpdateDesignationModal = ({ details, onSuccess, onOpen }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  // Supplementary form states
  const [departments, setDepartments] = useState([]);

  // Form state
  const [name, setName] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [leaveCount, setLeaveCount] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (details) {
      setName(details.name || "");
      setDepartmentId(details.department?.id || "");
      setLeaveCount(details.leaveCount || "");
      setDescription(details.description || "");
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

      const payload = new FormData();
      payload.append("_method", "PATCH");
      payload.append("name", name);
      payload.append("leaveCount", leaveCount);
      payload.append("description", description);
      payload.append("departmentId", departmentId);
      payload.append("status", status);

      const svc = new DesignationService();
      const data = await svc.update(details?.id, payload);

      setOpen(false);
      const msg = t("designationPage.updated");
      setSuccess(msg);
      await onSuccess();
      toast.success(msg);
    } catch (err) {
      setError(t("designationPage.error"));
      console.log(err);
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }

  // Helper data
  async function getSupplements() {
    try {
      const depData = await new DepartmentService().getAll();

      const deps = depData?.map((dep) => ({
        label: dep?.name,
        value: dep?.id,
      }));

      setDepartments(deps);
    } catch (err) {
      console.log(err);
    }
  }
  useEffect(() => {
    if (open) {
      onOpen();
      getSupplements();
    }
  }, [open]);

  return (
    <UpdateModal
      confirmText={t("designationPage.update")}
      cancelText={t("designationPage.cancel")}
      tooltipText={t("designationPage.update")}
      className="max-w-xl"
      open={open}
      setOpen={setOpen}
      onConfirm={onConfirm}
      loading={loading}
      title={t("designationPage.updateTitle")}
      label={t("designationPage.update")}
    >
      <form className="text-base text-slate-600 dark:text-slate-300">
        <Textinput
          label={t("designationPage.designationName")}
          placeholder={t("designationPage.namePlaceholder")}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Select
          label={t("designationPage.department")}
          placeholder={t("designationPage.selectDepartment")}
          options={departments}
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
          required
        />
        <Textinput
          label={t("designationPage.leaveDays")}
          placeholder={t("designationPage.leavePlaceholder")}
          type="text"
          value={leaveCount}
          onChange={(e) => setLeaveCount(e.target.value)}
          required
        />
        <Textarea
          label={t("designationPage.description")}
          placeholder={t("designationPage.descriptionPlaceholder")}
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </form>
    </UpdateModal>
  );
};

export default UpdateDesignationModal;
