import NotificationPermissions, { filterModules } from "./NotificationPermissions";
import { useTranslation } from 'react-i18next';
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import PermissionHeaderCheckbox from "@/components/encaps/roles/PermissionHeaderCheckbox";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import Textarea from "@/components/ui/Textarea";
import Textinput from "@/components/ui/Textinput";

import PermissionService from "@/services/PermissionService";
import RoleService from "@/services/RoleService";
import Loading from "@/components/Loading";
import { toast } from "react-toastify";

const CreateRole = () => {
  const { t } = useTranslation();
  // Form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [permissions, setPermissions] = useState([]);

  // UX state, for alerts and others
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});
  const [search, setSearch] = useState("");
  const [permissionMap, setPermissionMap] = useState(null);

  const navigate = useNavigate();

  // Form input handlers
  function isHeaderChecked(e, actions = []) {
    if (actions.length === 0) return false;

    let isChecked = true;

    actions.forEach((action) => {
      const isActionChecked = permissions.some(
        (item) => item === parseInt(action?.value),
      );
      if (!isActionChecked) {
        isChecked = false;
      }
    });

    return isChecked;
  }

  function toggleHeaderSelect(e, actions = []) {
    const isChecked = isHeaderChecked(null, actions);

    const actionNums = actions?.map((action) => parseInt(action?.value));

    if (!isChecked) {
      setPermissions([...new Set([...permissions, ...actionNums])]);
    } else {
      let tempPermissions = [...permissions];
      actionNums.forEach(
        (num) =>
          (tempPermissions = tempPermissions.filter(
            (permId) => num !== permId,
          )),
      );

      setPermissions(tempPermissions);
    }
  }

  function selectActionToggle(e, action) {
    const isChecked = permissions.some(
      (permId) => permId === parseInt(action?.value),
    );

    if (!isChecked) {
      setPermissions([...permissions, parseInt(action?.value)]);
    } else {
      const temp = permissions?.filter(
        (permId) => permId !== parseInt(action?.value),
      );
      setPermissions(temp);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setError("");
    try {
      const payload = {
        roleName: name,
        permission: [...permissions],
      };

      // return console.log(payload);
      await new RoleService().create(payload);
      const msg = t('rolePage.created');
      setSuccess(msg);
      toast.success(msg);

      // Reset states
      setName("");
      setPermissions([]);

      navigate("/roles");
    } catch (err) {
      console.log(err);
    }
    setLoading(false);
  }

  async function getSupplements() {
    try {
      const svc = new PermissionService();
      const list = await svc.getAll();
      const map = svc.groupByKey(list);
      setPermissionMap(map);
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(() => {
    getSupplements();
  }, []);

  return (
    <div>
      <div className="my-2 flex justify-end">
        <Link to="/roles">
          <Button
            text={t('rolePage.back')}
            icon="heroicons:arrow-left"
            className="btn-sm bg-primary-500"
          />
        </Link>
      </div>

      <h4>{t('rolePage.createTitle')}</h4>

      <form
        className="text-base text-slate-600 dark:text-slate-300"
        onSubmit={handleCreate}
      >
        <Textinput
          label={t('rolePage.roleName')}
          placeholder={t('rolePage.roleName')}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Textarea
          label={t('rolePage.description')}
          placeholder={t('rolePage.description')}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* PERMISSIONS */}
        <div className="mt-4">
          <h5 className="mb-3 text-sm font-semibold text-slate-600 dark:text-slate-300">
            {t('rolePage.permissions')}
          </h5>

          <input type="search" className="form-control" aria-label="Search permissions"
            placeholder="Search permissions…" value={search}
            onChange={event => setSearch(event.target.value)} />
          <NotificationPermissions map={permissionMap} selected={permissions}
            onChange={setPermissions} search={search} />
          {(() => {
            const modules = filterModules(permissionMap, search);

            // --- helpers ---
            const norm = (m) =>
              String(m?.header || "")
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "");
            const startsWithSales = (m) =>
              /^\s*sales/i.test(String(m?.header || ""));
            const containsEgg = (m) => /egg/i.test(String(m?.header || ""));
            const containsFeed = (m) => /feed/i.test(String(m?.header || ""));
            const containsAccount = (m) =>
              /(acc|account)/i.test(String(m?.header || ""));

            // ---- token lists (normalized) ----
            const EGG_TOKENS = new Set([
              "newpos",
              "discountledger",
              "epledger",
            ]);
            const FEED_TOKENS = new Set([
              "feedstockadjustment",
              "fpledger",
              "labinfo",
              "labdetail",
              "labpayment",
            ]);
            const ACC_TOKENS = new Set([
              "banklist",
              "btinfo",
              "prinfo",
              "ppinfo",
              "jentry",
              "bankledger",
            ]);
            const REPORT_TOKENS = new Set([
              "comledger",
              "delledger",
              "chartledger",
            ]);
            const CHICKS_TOKENS = new Set(["cpledger"]);

            // token matchers
            const isEggByToken = (m) => {
              const n = norm(m);
              if (EGG_TOKENS.has(n)) return true;
              if (n.endsWith("stockadjustment") && !n.startsWith("feed"))
                return true;
              return false;
            };
            const isFeedByToken = (m) => FEED_TOKENS.has(norm(m));
            const isAccountByToken = (m) => ACC_TOKENS.has(norm(m));
            const isReportByToken = (m) => REPORT_TOKENS.has(norm(m));
            const isChicksByToken = (m) => CHICKS_TOKENS.has(norm(m)); // ✅

            // precedence rules
            const isFeedish = (m) => containsFeed(m) || isFeedByToken(m);
            const isAccountish = (m) =>
              containsAccount(m) || isAccountByToken(m);
            const isChicksish = (m) =>
              /chicks/i.test(String(m?.header || "")) || isChicksByToken(m); // ✅
            const isEggish = (m) =>
              !isFeedByToken(m) &&
              !isAccountByToken(m) &&
              !isChicksByToken(m) &&
              (containsEgg(m) || startsWithSales(m) || isEggByToken(m));
            const isReportish = (m) => isReportByToken(m);

            // --- buckets ---
            const chicksMods = modules.filter((m) => isChicksish(m));
            const feedMods = modules.filter((m) => isFeedish(m));
            const accountMods = modules.filter((m) => isAccountish(m));
            const eggMods = modules.filter((m) => isEggish(m));
            const reportMods = modules.filter((m) => isReportish(m));
            const otherMods = modules.filter(
              (m) =>
                !isChicksish(m) &&
                !isFeedish(m) &&
                !isAccountish(m) &&
                !isEggish(m) &&
                !isReportish(m),
            );

            // card renderer
            const renderCards = (items) =>
              items.map((item) => {
                const selectedCount = item?.actions?.filter((a) =>
                  permissions.includes(parseInt(a?.value)),
                ).length;

                return (
                  <div
                    key={item?.header}
                    className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    {/* Card Header */}
                    <div className="flex items-center justify-between gap-2 rounded-t-xl bg-slate-50 px-3 py-2 dark:bg-slate-700/60">
                      <PermissionHeaderCheckbox
                        isChecked={(e) => isHeaderChecked(e, item?.actions)}
                        onChange={(e) => toggleHeaderSelect(e, item?.actions)}
                        label={item?.header}
                      />
                      <span className="shrink-0 rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-600 dark:text-slate-100">
                        {selectedCount}/{item?.actions?.length}
                      </span>
                    </div>

                    {/* Card Body */}
                    <div className="max-h-56 overflow-auto px-3 py-2">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {item?.actions?.map((action) => (
                          <div key={action?.value} className="rounded-md px-1">
                            <Checkbox
                              label={t(`rolePage.permissionActions.${action?.label}`, { defaultValue: action?.label })}
                              value={permissions.some(
                                (permId) => permId === parseInt(action?.value),
                              )}
                              onChange={(e) => selectActionToggle(e, action)}
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="flex items-center justify-end gap-2 border-t border-slate-100 px-3 py-2 dark:border-slate-700">
                      <button
                        type="button"
                        className="rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
                        onClick={() => toggleHeaderSelect(null, item?.actions)}
                        title={t('rolePage.toggleAll')}
                      >
                        {selectedCount === item?.actions?.length
                          ? t('rolePage.clearAll')
                          : t('rolePage.selectAll')}
                      </button>
                    </div>
                  </div>
                );
              });

            // section renderer
            const section = (title, items) => items.length > 0 && (
              <details key={title} open className="mt-5">
                <summary className="mb-2 cursor-pointer text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {title} ({items.length})
                </summary>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {renderCards(items)}
                </div>
              </details>
            );

            return (
              <>
                {section(t('rolePage.chicksModules'), chicksMods)}
                {section(t('rolePage.feedModules'), feedMods)}
                {section(t('rolePage.eggModules'), eggMods)}
                {section(t('rolePage.accountModules'), accountMods)}
                {section(t('rolePage.reportModules'), reportMods)}
                {section(t('rolePage.otherModules'), otherMods)}
              </>
            );
          })()}
        </div>

        {success ? (
          <Alert label={success} className="alert-success my-2" />
        ) : null}
        {error ? <Alert label={error} className="alert-danger my-2" /> : null}

        <div className="flex justify-end">
          <Button
            className="btn-primary my-2"
            type="submit"
            isLoading={loading}
          >
            {t('rolePage.create')}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateRole;
