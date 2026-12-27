import { Dialog } from "@headlessui/react";
import { useEffect, useState } from "react";
import { FiX } from "react-icons/fi";
import { toast } from "react-toastify";
import BankListService from "@/services/BankListService";
import CompanyService from "@/services/CompanyService";
import {
  tableButton,
  tableInput,
} from "@/components/ui/global-table/GlobalTable";
import { accountTypes, isYes } from "./labels";

const fields = [
  ["bankName", "bankMobileName", true],
  ["shortName", "shortName"],
  ["accountHolder", "accountHolder", true],
  ["accountNo", "accountMobileNo", true],
  ["bankBranch", "bankBranch"],
  ["routingNo", "routingNo"],
  ["contactNo", "contactNo", true],
  ["openingBalance", "openingBalance"],
  ["bankAddress", "bankAddress"],
  ["note", "note"],
];

export default function BankAccountDialog({
  selection,
  onClose,
  onSuccess,
  t,
  l,
  language,
}) {
  const { mode, id } = selection;
  const [details, setDetails] = useState(null);
  const [form, setForm] = useState({});
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const view = mode === "view";
  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    Promise.all([
      id ? new BankListService().getOne(id) : Promise.resolve(null),
      view ? Promise.resolve([]) : new CompanyService().getAll(),
    ])
      .then(([data, companyData]) => {
        if (!current) return;
        setDetails(data);
        setForm(
          data
            ? {
                ...data,
                companyId: data.company?.id ?? data.companyId ?? "",
                isCash: isYes(data.isCash),
                isMobileBanking: isYes(data.isMobileBanking),
              }
            : { companyId: "", isCash: false, isMobileBanking: false },
        );
        setCompanies(companyData || []);
      })
      .catch(() => {
        if (current) setError(l.loadError);
      })
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [id, view, l.loadError, attempt]);
  const change = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));
  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setErrors({});
    try {
      const payload = new FormData();
      if (mode === "edit") payload.append("_method", "PATCH");
      [...fields.map(([key]) => key), "companyId", "bankaAccountType"].forEach(
        (key) => payload.append(key, form[key] ?? ""),
      );
      payload.append("isCash", form.isCash ? "Yes" : "No");
      payload.append("isMobileBanking", form.isMobileBanking ? "Yes" : "No");
      // Preserve status on edit; approval remains in the existing permission-controlled action.
      payload.append("status", details?.status ?? "");
      payload.append("crBy", details?.crBy ?? "");
      const service = new BankListService();
      if (mode === "edit") await service.update(id, payload);
      else await service.create(payload);
      toast.success(mode === "edit" ? l.updated : l.created);
      onSuccess();
      onClose();
    } catch (err) {
      setError(l.saveError);
      setErrors(err?.response?.data?.errors || {});
    } finally {
      setSaving(false);
    }
  }
  return (
    <Dialog
      open
      onClose={() => !saving && onClose()}
      className="relative z-[99999]"
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
        aria-hidden="true"
      />
      <div className="fixed inset-0 overflow-y-auto p-4 sm:p-8">
        <div className="flex min-h-full items-center justify-center">
          <Dialog.Panel className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-700">
              <Dialog.Title className="text-lg font-semibold text-slate-900 dark:text-white">
                {view ? l.details : mode === "edit" ? l.edit : l.add}
              </Dialog.Title>
              <button
                className={tableButton}
                disabled={saving}
                onClick={onClose}
                aria-label={l.close}
              >
                <FiX />
              </button>
            </div>
            <div className="p-5 sm:p-6">
              {loading ? (
                <p role="status" className="py-12 text-center text-slate-500">
                  {l.loading}
                </p>
              ) : error && !view && !companies.length ? (
                <div role="alert" className="text-danger-600">
                  {error}
                  <button
                    className={`${tableButton} ml-3`}
                    onClick={() => setAttempt((n) => n + 1)}
                  >
                    {l.retry}
                  </button>
                </div>
              ) : view ? (
                error ? (
                  <div role="alert" className="text-danger-600">
                    {error}
                    <button
                      className={`${tableButton} ml-3`}
                      onClick={() => setAttempt((n) => n + 1)}
                    >
                      {l.retry}
                    </button>
                  </div>
                ) : (
                  <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                    {[
                      [
                        t("fields.company"),
                        (language === "bn"
                          ? details?.company?.nameBn
                          : details?.company?.nameEn) ||
                          details?.company?.nameEn,
                      ],
                      ...fields.map(([key, label]) => [
                        t(`fields.${label}`),
                        details?.[key],
                      ]),
                      [
                        t("fields.accountType"),
                        t(`accountTypes.${details?.bankaAccountType}`, {
                          defaultValue: details?.bankaAccountType || "—",
                        }),
                      ],
                      [
                        t("fields.isCash"),
                        isYes(details?.isCash) ? l.yes : l.no,
                      ],
                      [
                        t("fields.isMobileBanking"),
                        isYes(details?.isMobileBanking) ? l.yes : l.no,
                      ],
                      [
                        t("fields.status"),
                        t(`statuses.${details?.status}`, {
                          defaultValue: details?.status || "—",
                        }),
                      ],
                    ].map(([name, value]) => (
                      <div
                        key={name}
                        className="border-b border-slate-100 py-3 dark:border-slate-700"
                      >
                        <dt className="text-xs text-slate-500 dark:text-slate-400">
                          {name}
                        </dt>
                        <dd className="mt-1 break-words text-sm font-medium text-slate-800 dark:text-slate-100">
                          {value ?? "—"}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )
              ) : (
                <form onSubmit={submit}>
                  <fieldset
                    disabled={saving}
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                  >
                    <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {t("fields.company")} *
                      <select
                        required
                        className={`${tableInput} mt-1.5`}
                        value={form.companyId}
                        onChange={(event) =>
                          change("companyId", event.target.value)
                        }
                      >
                        <option value="">{l.choose}</option>
                        {companies.map((company) => (
                          <option key={company.id} value={company.id}>
                            {(language === "bn"
                              ? company.nameBn
                              : company.nameEn) || company.nameEn}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {t("fields.accountType")}
                      <select
                        className={`${tableInput} mt-1.5`}
                        value={form.bankaAccountType || ""}
                        onChange={(event) =>
                          change("bankaAccountType", event.target.value)
                        }
                      >
                        <option value="">{l.choose}</option>
                        {accountTypes.map((type) => (
                          <option key={type} value={type}>
                            {t(`accountTypes.${type}`)}
                          </option>
                        ))}
                      </select>
                    </label>
                    {fields.map(([key, label, required]) => (
                      <label
                        key={key}
                        className="text-xs font-medium text-slate-600 dark:text-slate-300"
                      >
                        {t(`fields.${label}`)}
                        {required ? " *" : ""}
                        {key === "note" ? (
                          <textarea
                            className={`${tableInput} mt-1.5 !h-20 py-2`}
                            value={form[key] ?? ""}
                            onChange={(event) =>
                              change(key, event.target.value)
                            }
                          />
                        ) : (
                          <input
                            className={`${tableInput} mt-1.5`}
                            required={required}
                            type={key === "openingBalance" ? "number" : "text"}
                            step={key === "openingBalance" ? "0.01" : undefined}
                            value={form[key] ?? ""}
                            onChange={(event) =>
                              change(key, event.target.value)
                            }
                            aria-invalid={!!errors[key]}
                          />
                        )}
                        {errors[key] && (
                          <span className="mt-1 block text-danger-600">
                            {[].concat(errors[key]).join(" ")}
                          </span>
                        )}
                      </label>
                    ))}
                    {["isCash", "isMobileBanking"].map((key) => (
                      <label
                        key={key}
                        className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"
                      >
                        <input
                          type="checkbox"
                          className="accent-primary-500"
                          checked={Boolean(form[key])}
                          onChange={(event) =>
                            change(key, event.target.checked)
                          }
                        />
                        {t(`fields.${key}`)}
                      </label>
                    ))}
                  </fieldset>
                  {error && (
                    <p role="alert" className="mt-4 text-sm text-danger-600">
                      {error}{" "}
                      {Object.entries(errors)
                        .filter(
                          ([key]) => !fields.some(([field]) => key === field),
                        )
                        .map(([, value]) => [].concat(value).join(" "))
                        .join(" ")}
                    </p>
                  )}
                  <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-700">
                    <button
                      type="button"
                      className={tableButton}
                      disabled={saving}
                      onClick={onClose}
                    >
                      {l.cancel}
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className={`${tableButton} !border-primary-500 !bg-primary-500 !text-white hover:!bg-primary-600`}
                    >
                      {saving ? l.saving : l.save}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </Dialog.Panel>
        </div>
      </div>
    </Dialog>
  );
}
