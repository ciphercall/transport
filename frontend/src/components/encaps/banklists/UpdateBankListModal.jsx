import { useEffect, useState } from "react";
import UpdateModal from "../../ui/UpdateModal";
import Textinput from "../../ui/Textinput";
import Fileinput from "../../ui/Fileinput";
import Select from "@/components/ui/Select";
import Select2 from "react-select";
import Checkbox from "@/components/ui/Checkbox";

import BankListService from "@/services/BankListService";
import CompanyService from "@/services/CompanyService";

// Alerts
import Alert from "../../ui/Alert";
import { toast } from "react-toastify";
import Textarea from "@/components/ui/Textarea";
import { useTranslation } from "react-i18next";

const UpdateBankListModal = ({ details, onSuccess, onOpen }) => {
  const { t, i18n } = useTranslation("translation", { keyPrefix: "bankListPage" });
  const accountTypeOptions = ["Cash", "Mobile Banking", "Current Account", "Savings Account", "Loan Account"].map((value) => ({ value, label: t(`accountTypes.${value}`) }));
  const [open, setOpen] = useState(false);

  // Supplementary form states
  const [companies, setCompanies] = useState([]);

  // Form state
  const [bankName, setBankName] = useState("");
  const [bankBranch, setBankBranch] = useState("");
  const [accountHolder, setAccountHolder] = useState("");
  const [accountNo, setAccountNo] = useState("");
  const [routingNo, setRoutingNo] = useState("");
  const [isMobileBanking, setIsMobileBanking] = useState(false);
  const [isCash, setIsCash] = useState(false);
  const [contactNo, setContactNo] = useState("");
  const [bankAddress, setBankAddress] = useState("");
  const [openingBalance, setOpeningBalance] = useState("");
  const [bankaAccountType, setBankaAccountType] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [shortName, setShortName] = useState("");
  const [crBy, setCrBy] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (details) {
      setBankName(details.bankName || "");
      setBankBranch(details.bankBranch || "");
      setAccountHolder(details.accountHolder || "");
      setAccountNo(details.accountNo || "");
      setRoutingNo(details.routingNo || "");
      setIsMobileBanking(
        details.isMobileBanking?.toLowerCase() === "yes" || false,
      );
      setIsCash(details.isCash?.toLowerCase() === "yes" || false); // here
      setContactNo(details.contactNo || "");
      setBankAddress(details.bankAddress || "");
      setOpeningBalance(details.openingBalance || "");
      setBankaAccountType(details.bankaAccountType || "");
      setCompanyId(details.company?.id || "");
      setShortName(details.shortName || "");
      setCrBy(details.crBy || "");
      setNote(details.note || "");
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
      payload.append("bankName", bankName);
      payload.append("bankBranch", bankBranch);
      payload.append("accountHolder", accountHolder);
      payload.append("accountNo", accountNo);
      payload.append("routingNo", routingNo);
      payload.append("isMobileBanking", isMobileBanking ? "Yes" : "No");
      payload.append("isCash", isCash ? "Yes" : "No");
      payload.append("contactNo", contactNo);
      payload.append("bankAddress", bankAddress);
      payload.append("openingBalance", openingBalance);
      payload.append("bankaAccountType", bankaAccountType);
      payload.append("companyId", companyId);
      payload.append("shortName", shortName);
      payload.append("crBy", crBy);
      payload.append("note", note);
      payload.append("status", status);

      if (!isMobileBanking) {
        payload.append("bankBranch", bankBranch);
        payload.append("routingNo", routingNo);
        payload.append("bankAddress", bankAddress);
        payload.append("shortName", shortName);
      }
      const svc = new BankListService();
      const data = await svc.update(details?.id, payload);

      setOpen(false);
      const msg = t("messages.updated");
      setSuccess(msg);
      await onSuccess();
      toast.success(msg);
    } catch (err) {
      setError(t("messages.error"));
      console.log(err);
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }
  // Helper data
  async function getSupplements() {
    try {
      const comData = await new CompanyService().getAll();

      const coms = comData?.map((com) => ({
        label: (i18n.resolvedLanguage === "bn" ? com?.nameBn : com?.nameEn) || com?.nameEn,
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
      title={t("updateTitle")}
      label={t("actions.update")}
    >
      <form className="text-base text-slate-600 dark:text-slate-300">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            className="whitespace-nowrap text-xs"
            classNamePrefix="select"
            label={t("fields.company")}
            placeholder={t("fields.company")}
            options={companies}
            value={companyId}
            onChange={(e) => setCompanyId(e.target.value)}
            required
          />
          <div className="flex flex-col gap-1">
            <Checkbox
              label={t("fields.isMobileBanking")}
              type="checkbox"
              value={isMobileBanking}
              onChange={() => setIsMobileBanking(!isMobileBanking)}
              activeClass="outline-1 outline-primary-500 bg-primary-500"
            />
            <Checkbox
              label={t("fields.isCash")}
              type="checkbox"
              value={isCash}
              onChange={() => setIsCash(!isCash)}
              activeClass="outline-1 outline-primary-500 bg-primary-500"
            />
          </div>
          <Textinput
            label={t("fields.bankMobileName")}
            placeholder={t("placeholders.bankMobileName")}
            type="text"
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            required
          />
          <Textinput
            label={t("fields.accountHolder")}
            placeholder={t("placeholders.accountHolder")}
            type="text"
            value={accountHolder}
            onChange={(e) => setAccountHolder(e.target.value)}
            required
          />
          <Select
            label={t("fields.accountType")}
            placeholder={t("fields.accountType")}
            options={accountTypeOptions}
            value={bankaAccountType}
            onChange={(e) => setBankaAccountType(e.target.value)}
          />
          <Textinput
            label={t("fields.accountMobileNo")}
            placeholder={t("placeholders.accountNo")}
            type="text"
            value={accountNo}
            onChange={(e) => setAccountNo(e.target.value)}
            required
          />
          <Textinput
            label={t("fields.openingBalance")}
            placeholder={t("placeholders.openingBalance")}
            type="text"
            value={openingBalance}
            onChange={(e) => setOpeningBalance(e.target.value)}
          />
          <Textinput
            label={t("fields.contactNo")}
            placeholder={t("placeholders.contactNo")}
            type="text"
            value={contactNo}
            onChange={(e) => setContactNo(e.target.value)}
            required
          />
          {!isMobileBanking && (
            <>
              <Textinput
                label={t("fields.shortName")}
                placeholder={t("placeholders.shortName")}
                type="text"
                value={shortName}
                onChange={(e) => setShortName(e.target.value)}
                // required
              />
              <Textinput
                label={t("fields.bankBranch")}
                placeholder={t("placeholders.bankBranch")}
                type="text"
                value={bankBranch}
                onChange={(e) => setBankBranch(e.target.value)}
                //required
              />
              <Textinput
                label={t("fields.bankAddress")}
                placeholder={t("placeholders.bankAddress")}
                type="text"
                value={bankAddress}
                onChange={(e) => setBankAddress(e.target.value)}
                // required
              />
              <Textinput
                label={t("fields.routingNo")}
                placeholder={t("placeholders.routingNo")}
                type="text"
                value={routingNo}
                onChange={(e) => setRoutingNo(e.target.value)}
                // required
              />
            </>
          )}
          <Textarea
            label={t("fields.note")}
            placeholder={t("placeholders.note")}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </form>
    </UpdateModal>
  );
};

export default UpdateBankListModal;
