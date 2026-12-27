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
import CategoryService from "@/services/CategoryService";
import SubCategoryService from "@/services/SubCategoryService";
import { useTranslation } from "react-i18next";

const UpdateSubCategoryModal = ({ details, onSuccess, onOpen }) => {
  const { t } = useTranslation("translation", {
    keyPrefix: "subCategoryPage",
  });
  const [open, setOpen] = useState(false);

  // Supplementary form states
  const [categories, setCategories] = useState([]);

  // Form state
  const [subCategoryName, setSubCategoryName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sPrefix, setSPrefix] = useState("");
  const [description, setDescription] = useState("");
  const [crBy, setCrBy] = useState("");
  const [appBy, setAppBy] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (details) {
      setSubCategoryName(details.subCategoryName || "");
      setSPrefix(details.sPrefix || "");
      setCategoryId(details.category?.id || "");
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
      payload.append("subCategoryName", subCategoryName);
      payload.append("categoryId", categoryId);
      payload.append("sPrefix", sPrefix);
      payload.append("description", description);
      payload.append("crBy", crBy);
      payload.append("appBy", appBy);
      payload.append("status", status);

      const svc = new SubCategoryService();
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
      const cateData = await new CategoryService().getCateList();

      const cates = cateData?.map((cat) => ({
        label: cat?.name,
        value: cat?.id,
      }));

      setCategories(cates);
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
      title={t("updateSubCategory")}
      label={t("update")}
    >
      <form className="text-base text-slate-600 dark:text-slate-300">
        <Textinput
          label={t("subCategoryName")}
          placeholder={t("enterSubCategoryName")}
          type="text"
          value={subCategoryName}
          onChange={(e) => setSubCategoryName(e.target.value)}
          required
        />
        <Textinput
          label={t("subCategoryPrefix")}
          placeholder={t("enterSubCategoryPrefix")}
          type="text"
          value={sPrefix}
          onChange={(e) => setSPrefix(e.target.value)}
          required
          disabled
        />
        <Select
          label={t("category")}
          placeholder={t("selectCategory")}
          options={categories}
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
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

export default UpdateSubCategoryModal;
