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
import AccountGroupService from "@/services/AccountGroupService";
import AccountSubGroupService from "@/services/AccountSubGroupService";
import AccountLedgerNameService from "@/services/AccountLedgerNameService";
import AccountClassService from "@/services/AccountClassService";
import CompanyService from "@/services/CompanyService";
import Select2 from "react-select";
import { useTranslation } from "react-i18next";

const UpdateAccountLedgerNameModal = ({ details, onSuccess, onOpen }) => {
  const { t } = useTranslation("translation", {
    keyPrefix: "accountLedgerNamePage",
  });
  const [open, setOpen] = useState(false);

  // Supplementary form states
  const [agroups, setAccountGroups] = useState([]);
  const [asubgroups, setAccountSubGroups] = useState([]);
  const [aclass, setAccountClass] = useState([]);
  const [companies, setCompanies] = useState([]);

  const [filteredGroups, setFilteredGroups] = useState([]);
  const [filteredSubGroups, setFilteredSubGroups] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");

  // Form state
  const [company_id, setCompanyId] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [groupId, setGroupId] = useState("");
  const [subGroupId, setSubGroupId] = useState("");
  const [classId, setClassId] = useState("");
  const [nature, setNature] = useState("");
  const [opening_balance, setOpeningBalance] = useState("");
  const [current_balance, setCurrentBalance] = useState("");
  const [chicksCurrentBalance, setChicksCurrentBalance] = useState("");
  const [othersPCurrentBalance, setOthersPCurrentBalance] = useState("");
  const [is_active, setIsActive] = useState(true);
  const [is_posting_allowed, setIsPostingAllowed] = useState(true);
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (details) {
      setCompanyId(details.company?.id || "");
      setName(details.name || "");
      setCode(details.code || "");
      setClassId(details.accountClass?.id || "");
      setGroupId(details.accountGroup?.id || "");
      setSubGroupId(details.accountSubGroup?.id || "");
      setNature(details.nature || "");
      setOpeningBalance(details.opening_balance || "");
      setCurrentBalance(details.current_balance || "");
      setChicksCurrentBalance(details.chicksCurrentBalance || "");
      setOthersPCurrentBalance(details.othersPCurrentBalance || "");
      setIsActive(details.is_active || "");
      setIsPostingAllowed(details.is_posting_allowed || "");
      setDescription(details.description || "");

      if (details.accountClass?.id) {
        preloadGroupsAndSubGroups(details.accountClass?.id);
      }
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
      payload.append("company_id", company_id);
      payload.append("name", name);
      payload.append("code", code);
      payload.append("groupId", groupId);
      payload.append("subGroupId", subGroupId);
      payload.append("classId", classId || "");
      payload.append("nature", nature);
      payload.append("opening_balance", opening_balance);
      payload.append("current_balance", current_balance);
      payload.append("chicksCurrentBalance", chicksCurrentBalance);
      payload.append("othersPCurrentBalance", othersPCurrentBalance);
      payload.append("is_active", is_active ? "Yes" : "No");
      payload.append("is_posting_allowed", is_posting_allowed ? "Yes" : "No");
      payload.append("description", description);

      const svc = new AccountLedgerNameService();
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
      const classData =
        await new AccountClassService().getGroupsAndSubGroupsBy();
      const comData = await new CompanyService().getAll();
      const subGroupData = await new AccountSubGroupService().getAll();

      console.log("class Data", classData);
      const cls = classData?.map((acl) => ({
        label: acl?.name,
        value: acl?.id,
      }));
      const coms = comData?.map((com) => ({
        label: com?.nameEn,
        value: com?.id,
      }));
      console.log("Account Class Options:", cls);
      const subgrus = subGroupData?.map((asg) => ({
        label: asg?.name,
        value: asg?.id,
      }));
      setAccountClass(cls);
      setCompanies(coms);
      setAccountSubGroups(subgrus);
    } catch (err) {
      console.log(err);
    }
  }

  const preloadGroupsAndSubGroups = async (classId) => {
    try {
      const classData = await new AccountClassService().getGroupsAndSubGroupsBy(
        classId,
      );
      const groups = classData?.[0]?.groups?.map((group) => ({
        label: group?.groupName,
        value: group?.groupId,
        subGroups: group?.subGroups || [],
      }));
      setFilteredGroups(groups || []);

      const selectedGroup = groups?.find(
        (grp) => String(grp.value) === String(details.accountGroup?.id),
      );
      if (selectedGroup?.subGroups) {
        const subGroups = selectedGroup.subGroups.map((subGroup) => ({
          label: subGroup?.subGroupName,
          value: subGroup?.subGroupId,
        }));
        setFilteredSubGroups(subGroups);
      }
    } catch (err) {
      console.error("Error fetching initial group and subgroup data:", err);
    }
  };

  const handleClassChange = async (classId) => {
    setClassId(classId);
    setGroupId("");
    setSubGroupId("");

    try {
      const classData = await new AccountClassService().getGroupsAndSubGroupsBy(
        classId,
      );
      const groups = classData?.[0]?.groups?.map((group) => ({
        label: group?.groupName,
        value: group?.groupId,
        subGroups: group?.subGroups || [],
      }));
      setFilteredGroups(groups || []);

      // Fetch the auto-generated code
      const { code } = await new AccountLedgerNameService().getAutoCode(
        classId,
      );
      setCode(code); // Update the code field
    } catch (err) {
      console.error("Error fetching class data:", err);
    }
  };

  const handleGroupChange = (groupId) => {
    setGroupId(groupId);

    const selectedGroup = filteredGroups.find(
      (grp) => String(grp.value) === String(groupId),
    );

    if (selectedGroup) {
      const subGroups = selectedGroup.subGroups.map((subGroup) => ({
        label: subGroup?.subGroupName,
        value: subGroup?.subGroupId,
      }));
      setFilteredSubGroups(subGroups);
    } else {
      setFilteredSubGroups([]);
    }
  };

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
      title={t("updateLedger")}
      label={t("update")}
      tooltipText={t("update")}
      confirmText={t("update")}
      cancelText={t("cancel")}
    >
      <form className="text-base text-slate-600 dark:text-slate-300">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Textinput
            label={t("code")}
            type="text"
            value={code}
            placeholder={t("code")}
            onChange={(e) => setCode(e.target.value)}
            disabled
          />

          <Select
            className="whitespace-nowrap text-xs"
            classNamePrefix="select"
            label={t("company")}
            placeholder={t("company")}
            options={companies}
            value={company_id}
            onChange={(e) => setCompanyId(e.target.value)}
            required
          />
          <div className="">
            <label className="form-label">{t("accountClass")}</label>
            <Select2
              className="react-select"
              classNamePrefix="select"
              options={aclass}
              value={aclass.find((option) => option.value === classId)}
              onChange={(selectedOption) =>
                handleClassChange(selectedOption?.value)
              }
              placeholder={t("selectClass")}
            />
          </div>

          <Select
            label={t("group")}
            placeholder={t("selectGroup")}
            value={groupId}
            onChange={(e) => {
              const selectedGroupId = e.target.value;
              handleGroupChange(selectedGroupId);
              setSubGroupId("");
            }}
            disabled={!filteredGroups.length}
            options={filteredGroups.map((grp) => ({
              value: grp.value,
              label: grp.label,
            }))}
          />

          <Select
            label={t("subGroup")}
            placeholder={t("selectSubGroup")}
            value={subGroupId}
            onChange={(e) => setSubGroupId(e.target.value)}
            disabled={!filteredSubGroups.length}
            options={filteredSubGroups.map((sub) => ({
              value: sub.value,
              label: sub.label,
            }))}
          />

          <Textinput
            label={t("ledgerName")}
            placeholder={t("enterLedgerName")}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Textinput
            label={t("openingBalance")}
            placeholder={t("enterOpeningBalance")}
            type="text"
            value={opening_balance}
            onChange={(e) => setOpeningBalance(e.target.value)}
          />
          <Textinput
            label={t("currentBalance")}
            placeholder={t("enterCurrentBalance")}
            type="text"
            value={current_balance}
            onChange={(e) => setCurrentBalance(e.target.value)}
          />
          <Textinput
            label={t("chicksCurrentBalance")}
            placeholder={t("enterChicksCurrentBalance")}
            type="text"
            value={chicksCurrentBalance}
            onChange={(e) => setChicksCurrentBalance(e.target.value)}
          />
          <Textinput
            label={t("othersCurrentBalance")}
            placeholder={t("enterOthersCurrentBalance")}
            type="text"
            value={othersPCurrentBalance}
            onChange={(e) => setOthersPCurrentBalance(e.target.value)}
          />
          <Checkbox
            label={t("isActive")}
            type="checkbox"
            value={is_active}
            onChange={() => setIsActive(!is_active)}
            activeClass="outline-1 outline-primary-500 bg-primary-500"
          />
          <Checkbox
            label={t("isPostingAllowed")}
            type="checkbox"
            value={is_posting_allowed}
            onChange={() => setIsPostingAllowed(!is_posting_allowed)}
            activeClass="outline-1 outline-primary-500 bg-primary-500"
          />
          <Select
            label={t("nature")}
            value={nature}
            onChange={(e) => setNature(e.target.value)}
            options={[
              { label: t("debit"), value: "Debit" },
              { label: t("credit"), value: "Credit" },
            ]}
            className="my-4"
          />
          <Textarea
            label={t("description")}
            placeholder={t("descriptionPlaceholder")}
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </form>
    </UpdateModal>
  );
};

export default UpdateAccountLedgerNameModal;
