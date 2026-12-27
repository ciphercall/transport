import { useEffect, useState } from "react";
import UpdateModal from "../../ui/UpdateModal";
import Textinput from "../../ui/Textinput";
import Fileinput from "../../ui/Fileinput";
import Checkbox from "@/components/ui/Checkbox";
import Select from "@/components/ui/Select";
// Alerts
import Alert from "../../ui/Alert";
import { toast } from "react-toastify";
import Textarea from "@/components/ui/Textarea";
import SubCategoryService from "@/services/SubCategoryService";
import ChildCategoryService from "@/services/ChildCategoryService";
import { useTranslation } from "react-i18next";

const UpdateChildCategoryModal = ({ details, onSuccess, onOpen }) => {
  const { t } = useTranslation("translation", {
    keyPrefix: "childCategoryPage",
  });
  const [open, setOpen] = useState(false);

  // Supplementary form states
  const [subcategories, setSubCategories] = useState([]);

  // Form state
  const [childCategoryName, setChildCategoryName] = useState("");
  const [subCategoryId, setSubCategoryId] = useState("");
  const [chPrefix, setChPrefix] = useState("");
  const [description, setDescription] = useState("");
  const [crBy, setCrBy] = useState("");
  const [appBy, setAppBy] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (details) {
      setChildCategoryName(details.childCategoryName || "");
      setChPrefix(details.chPrefix || "");
      setSubCategoryId(details.subCategory?.id || "");
      setDescription(details.description || "");
      setCrBy(details.crBy || "");
      setAppBy(details.appBy || "");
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
      payload.append("childCategoryName", childCategoryName);
      payload.append("subCategoryId", subCategoryId);
      payload.append("chPrefix", chPrefix);
      payload.append("description", description);
      payload.append("crBy", crBy);
      payload.append("appBy", appBy);
      payload.append("status", status);

      const svc = new ChildCategoryService();
      const data = await svc.update(details?.id, payload);

      setOpen(false);
      const msg = t("updatedSuccess");
      setSuccess(msg);
      await onSuccess();
      toast.success(msg);
    } catch (err) {
      setError(t("somethingWentWrong"));
      console.log(err);
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }

  // Helper data
  async function getSupplements() {
    try {
      const subData = await new SubCategoryService().getAll();

      const subs = subData?.map((sub) => ({
        //label: sub?.subCategoryName,
        label: `${sub?.subCategoryName} (${sub?.category?.name})`,
        value: sub?.id,
      }));

      setSubCategories(subs);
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
      className="max-w-xl"
      open={open}
      setOpen={setOpen}
      onConfirm={onConfirm}
      loading={loading}
      title={t("updateChildCategory")}
      label={t("update")}
    >
      <form className="text-base text-slate-600 dark:text-slate-300">
        <Textinput
          label={t("childCategoryName")}
          placeholder={t("enterChildCategoryName")}
          type="text"
          value={childCategoryName}
          onChange={(e) => setChildCategoryName(e.target.value)}
          required
        />
        <Textinput
          label={t("childCategoryPrefix")}
          placeholder={t("enterChildCategoryPrefix")}
          type="text"
          value={chPrefix}
          onChange={(e) => setChPrefix(e.target.value)}
          required
          disabled
        />
        <Select
          label={t("subCategory")}
          placeholder={t("selectSubCategory")}
          options={subcategories}
          value={subCategoryId}
          onChange={(e) => setSubCategoryId(e.target.value)}
          required
        />
        <Textarea
          label={t("description")}
          placeholder={t("descriptionPlaceholder")}
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </form>
    </UpdateModal>
  );
};

export default UpdateChildCategoryModal;
