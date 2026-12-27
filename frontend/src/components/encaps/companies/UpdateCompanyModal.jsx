import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import UpdateModal from "../../ui/UpdateModal";
import Textinput from "../../ui/Textinput";
import Fileinput from "../../ui/Fileinput";
import Select from "@/components/ui/Select";
import CompanyService from "@/services/CompanyService";
// Alerts
import Alert from "../../ui/Alert";
import { toast } from "react-toastify";
import Textarea from "@/components/ui/Textarea";

const UpdateCompanyModal = ({ details, onSuccess, onOpen }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  // Form state
  const [nameEn, setNameEn] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [sloganEn, setSloganEn] = useState("");
  const [sloganBn, setSloganBn] = useState("");
  const [mobile, setMobile] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [image, setImage] = useState(null);
  const [tin, setTin] = useState("");
  const [bin, setBin] = useState("");
  const [addressEn, setAddressEn] = useState("");
  const [addressBn, setAddressBn] = useState("");
  const [comEx, setComEx] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (details) {
      setNameEn(details.nameEn || "");
      setNameBn(details.nameBn || "");
      setSloganEn(details.sloganEn || "");
      setSloganBn(details.sloganBn) || "";
      setMobile(details.mobile || "");
      setPhone(details.phone || "");
      setEmail(details.email || "");
      setWebsite(details.website || "");
      setTin(details.tin || "");
      setBin(details.bin || "");
      setAddressEn(details.addressEn || "");
      setAddressBn(details.addressBn || "");
      setComEx(details.comEx || "");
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
      payload.append("nameEn", nameEn);
      payload.append("nameBn", nameBn);
      payload.append("sloganEn", sloganEn);
      payload.append("sloganBn", sloganBn);
      payload.append("mobile", mobile);
      payload.append("phone", phone);
      payload.append("email", email);
      payload.append("website", website);
      payload.append("tin", tin);
      payload.append("bin", bin);
      payload.append("addressEn", addressEn);
      payload.append("addressBn", addressBn);
      payload.append("comEx", comEx);
      payload.append("status", status);
      image ? payload.append("image", image) : null;

      if (image?.name) {
        payload.append("image", image);
      }

      const svc = new CompanyService();
      const data = await svc.update(details?.id, payload);

      setOpen(false);
      const msg = t("companyPage.updated");
      setSuccess(msg);
      await onSuccess();
      toast.success(msg);
    } catch (err) {
      setError(t("companyPage.error"));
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
    <UpdateModal
      confirmText={t("companyPage.update")}
      cancelText={t("companyPage.cancel")}
      tooltipText={t("companyPage.update")}
      open={open}
      setOpen={setOpen}
      onConfirm={onConfirm}
      loading={loading}
      title={t("companyPage.updateTitle")}
      label={t("companyPage.update")}
    >
      <form className="text-base text-slate-600 dark:text-slate-300">
        <div className="flex gap-4">
          <div className="w-1/2">
            <Textinput
              label={t("companyPage.nameEn")}
              placeholder={t("companyPage.nameEnPlaceholder")}
              type="text"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              required
            />
            <Textinput
              label={t("companyPage.sloganEn")}
              placeholder={t("companyPage.sloganEnPlaceholder")}
              type="text"
              value={sloganEn}
              onChange={(e) => setSloganEn(e.target.value)}
              required
            />
            <Textinput
              label={t("companyPage.mobile")}
              placeholder={t("companyPage.mobilePlaceholder")}
              type="text"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              required
            />
            <Textinput
              label={t("companyPage.email")}
              placeholder={t("companyPage.emailPlaceholder")}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Textinput
              label={t("companyPage.tin")}
              placeholder={t("companyPage.tinPlaceholder")}
              type="text"
              value={tin}
              onChange={(e) => setTin(e.target.value)}
              required
            />
            <Textarea
              label={t("companyPage.addressEn")}
              placeholder={t("companyPage.addressEnPlaceholder")}
              type="text"
              value={addressEn}
              onChange={(e) => setAddressEn(e.target.value)}
              required
            />
            <Textinput
              label={t("companyPage.others")}
              placeholder={t("companyPage.othersPlaceholder")}
              type="text"
              value={comEx}
              onChange={(e) => setComEx(e.target.value)}
            />
          </div>
          <div className="w-1/2">
            <Textinput
              label={t("companyPage.nameBn")}
              placeholder={t("companyPage.nameBnPlaceholder")}
              type="text"
              value={nameBn}
              onChange={(e) => setNameBn(e.target.value)}
            />
            <Textinput
              label={t("companyPage.sloganBn")}
              placeholder={t("companyPage.sloganBnPlaceholder")}
              type="text"
              value={sloganBn}
              onChange={(e) => setSloganBn(e.target.value)}
            />
            <Textinput
              label={t("companyPage.phone")}
              placeholder={t("companyPage.phonePlaceholder")}
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <Textinput
              label={t("companyPage.website")}
              placeholder="http://example.com"
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              required
            />
            <Textinput
              label={t("companyPage.bin")}
              placeholder={t("companyPage.binPlaceholder")}
              type="text"
              value={bin}
              onChange={(e) => setBin(e.target.value)}
              required
            />
            <Textarea
              label={t("companyPage.addressBn")}
              placeholder={t("companyPage.addressBnPlaceholder")}
              type="text"
              value={addressBn}
              onChange={(e) => setAddressBn(e.target.value)}
            />
            <Fileinput
              placeholder={t("companyPage.file")}
              label={image?.name || t("companyPage.image")}
              selectedFile={image}
              preview
              className="my-4"
              onChange={(e) => setImage(e?.target?.files[0])}
            />
            {!image ? (
              <div className="flex justify-center">
                <img
                  className="w-[150px] h-[150px] object-cover mb-4 mx-4"
                  src={details?.image}
                />
              </div>
            ) : null}
          </div>
        </div>
      </form>
    </UpdateModal>
  );
};

export default UpdateCompanyModal;
