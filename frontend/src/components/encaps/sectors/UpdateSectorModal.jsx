import { useEffect, useState } from "react";
import UpdateModal from "../../ui/UpdateModal";
import Textinput from "../../ui/Textinput";
import Fileinput from "../../ui/Fileinput";
import Checkbox from "@/components/ui/Checkbox";
import Select from "@/components/ui/Select";
import SectorService, {
  sectorCodeDisplay,
  sectorLabel,
} from "@/services/SectorService";
// Alerts
import Alert from "../../ui/Alert";
import { toast } from "react-toastify";
import Textarea from "@/components/ui/Textarea";
import CompanyService from "@/services/CompanyService";
import { useTranslation } from "react-i18next";

const UpdateSectorModal = ({ details, onSuccess, onOpen }) => {
  const { t } = useTranslation("translation", { keyPrefix: "sectorPage" });
  // Supplementary form states
  const [companies, setCompanies] = useState([]);

  const [open, setOpen] = useState(false);

  // Form state
  const [companyId, setCompanyId] = useState("");
  const [name, setName] = useState("");
  const [isFarm, setIsFarm] = useState(false);
  const [isSalesPoint, setIsSalesPoint] = useState(false);
  const [salesPointName, setSalesPointName] = useState("");
  const [feedDepotCost, setFeedDepotCost] = useState("");
  const [chicksDepotCost, setChicksDepotCost] = useState("");
  const [sectorType, setSectorType] = useState("");
  const [inchargeName, setInchargeName] = useState("");
  const [inchargePhone, setInchargePhone] = useState("");
  const [inchargeAddress, setInchargeAddress] = useState("");
  const [storeType, setStoreType] = useState("");
  const [isMainInventory, setIsMainInventory] = useState(false);
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (details) {
      setCompanyId(details.company?.id || "");
      setName(details.name || "");
      setIsFarm(parseInt(details.isFarm) === 1);
      setIsSalesPoint(parseInt(details.isSalesPoint) === 1);
      setSalesPointName(details.salesPointName || "");
      setFeedDepotCost(details.feedDepotCost || "");
      setChicksDepotCost(details.chicksDepotCost || "");
      setSectorType(details.sectorType || "");
      setInchargeName(details.inchargeName || "");
      setInchargePhone(details.inchargePhone || "");
      setInchargeAddress(details.inchargeAddress || "");
      setStoreType(details.storeType || "");
      setIsMainInventory(details.isMainInventory || "");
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
      payload.append("companyId", companyId);
      payload.append("name", name);
      payload.append("isFarm", isFarm ? 1 : 0);
      payload.append("isSalesPoint", isSalesPoint ? 1 : 0);
      payload.append("salesPointName", salesPointName);
      payload.append("feedDepotCost", feedDepotCost);
      payload.append("chicksDepotCost", chicksDepotCost);
      payload.append("sectorType", sectorType);
      payload.append("inchargeName", inchargeName);
      payload.append("inchargePhone", inchargePhone);
      payload.append("inchargeAddress", inchargeAddress);
      payload.append("storeType", storeType);
      payload.append("isMainInventory", isMainInventory ? "true" : "false");
      payload.append("description", description);
      payload.append("status", status);

      const svc = new SectorService();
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

  async function getSupplements() {
    try {
      const comData = await new CompanyService().getAll();
      const coms = comData?.map((com) => ({
        label: com?.nameEn,
        value: com?.id,
      }));

      setCompanies(coms);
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
      title={`${t("updateSalesPoint")} — ${sectorLabel(details, "")}`}
      label={t("update")}
      tooltipText={t("update")}
      confirmText={t("update")}
      cancelText={t("cancel")}
    >
      <form className="text-base text-slate-600 dark:text-slate-300">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Select
              label={t("company")}
              placeholder={t("selectCompany")}
              options={companies}
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              required
            />
          </div>
          <div>
            <Textinput
              label={t("name")}
              placeholder={t("enterName")}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            {/* Read-only: sectorCode is assigned by HRM / the sector sync and
                is never part of the update payload. */}
            <Textinput
              label={t("code", { defaultValue: "Code" })}
              placeholder={t("autoAssigned", {
                defaultValue: "Auto-assigned by HRM sync",
              })}
              type="text"
              value={sectorCodeDisplay(details)}
              disabled
              readonly
            />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <Checkbox
              label={t("isFarm")}
              type="checkbox"
              value={isFarm}
              onChange={() => setIsFarm(!isFarm)}
              activeClass="outline-1 outline-primary-500 bg-primary-500"
            />
          </div>
          <div>
            <Checkbox
              label={t("isSalesPoint")}
              type="checkbox"
              value={isSalesPoint}
              onChange={() => setIsSalesPoint(!isSalesPoint)}
              activeClass="outline-1 outline-primary-500 bg-primary-500"
            />
          </div>
          <div>
            <Checkbox
              label={t("isMainInventory")}
              type="checkbox"
              value={isMainInventory}
              onChange={() => setIsMainInventory(!isMainInventory)}
              activeClass="outline-1 outline-primary-500 bg-primary-500"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <div>
            <Textinput
              label={t("salesPointName")}
              placeholder={t("enterName")}
              type="text"
              value={salesPointName}
              onChange={(e) => setSalesPointName(e.target.value)}
            />
          </div>

          <div>
            <Select
              label={t("salesPointType")}
              placeholder={t("selectSalesPointType")}
              options={[
                {
                  label: t("chicks"),
                  value: "Chicks",
                },
                { label: t("feed"), value: "Feed" },
                { label: t("egg"), value: "Egg" },
                {
                  label: t("liveBird"),
                  value: "Live Bird",
                },
                {
                  label: t("cullBird"),
                  value: "Cull Bird",
                },
                {
                  label: t("fertilizer"),
                  value: "Fertilizer",
                },
                {
                  label: t("feedAndChicks"),
                  value: "Feed And Chicks",
                },
                {
                  label: t("vehicle"),
                  value: "Vehicle",
                },
              ]}
              value={sectorType}
              onChange={(e) => setSectorType(e.target.value)}
            />
          </div>
          <div>
            <Select
              label={t("storeType")}
              placeholder={t("selectStoreType")}
              options={[
                { label: t("mainStore"), value: "Main" },
                { label: t("subStore"), value: "Sub" },
              ]}
              value={storeType}
              onChange={(e) => setStoreType(e.target.value)}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Textinput
              label={t("feedDepotCost")}
              placeholder={t("enterFeedDepotCost")}
              type="text"
              value={feedDepotCost}
              onChange={(e) => setFeedDepotCost(e.target.value)}
            />
          </div>
          <div>
            <Textinput
              label={t("chicksDepotCost")}
              placeholder={t("enterChicksDepotCost")}
              type="text"
              value={chicksDepotCost}
              onChange={(e) => setChicksDepotCost(e.target.value)}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-2">
          <div>
            <Textinput
              label={t("inchargeName")}
              placeholder={t("enterInchargeName")}
              type="text"
              value={inchargeName}
              onChange={(e) => setInchargeName(e.target.value)}
            />
          </div>
          <div>
            <Textinput
              label={t("inchargePhone")}
              placeholder={t("enterInchargePhone")}
              type="number"
              value={inchargePhone}
              onChange={(e) => setInchargePhone(e.target.value)}
            />
          </div>
          <div>
            <Textarea
              label={t("inchargeAddress")}
              placeholder={t("enterAddress")}
              type="text"
              value={inchargeAddress}
              onChange={(e) => setInchargeAddress(e.target.value)}
            />
          </div>
          <div>
            <Textarea
              label={t("description")}
              placeholder={t("enterDescription")}
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>
      </form>
    </UpdateModal>
  );
};

export default UpdateSectorModal;
