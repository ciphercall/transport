import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FiArrowUpRight,
  FiBriefcase,
  FiCheckCircle,
  FiCreditCard,
  FiDownload,
  FiEdit2,
  FiEye,
  FiPlus,
  FiRefreshCw,
} from "react-icons/fi";
import GlobalTable, {
  tableButton,
} from "@/components/ui/global-table/GlobalTable";
import GlobalFilterBar from "@/components/ui/global-table/GlobalFilterBar";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import BankListService from "@/services/BankListService";
import DeleteBankListDialog from "@/components/encaps/banklists/DeleteBankListDialog";
import { useSelector } from "react-redux";
import AuthorizationService from "@/services/AuthorizationService";
import BankStatusControl, { BankStatusDialog } from "./BankStatusControl";
import BankAccountDialog from "./BankAccountDialog";
import { accountTypes, balanceValue, isYes, labels } from "./labels";

export function filterAccounts(rows, search, filters) {
  const term = search.trim().toLocaleLowerCase();
  return rows.filter(
    (row) =>
      (!filters.company ||
        String(row.company?.id ?? row.companyId) === filters.company) &&
      (!filters.type || row.bankaAccountType === filters.type) &&
      (!filters.status || row.status?.toLowerCase() === filters.status) &&
      (!term ||
        [
          row.bankName,
          row.shortName,
          row.accountNo,
          row.accountHolder,
          row.bankBranch,
          row.contactNo,
          row.routingNo,
          row.company?.nameEn,
          row.company?.nameBn,
        ].some((value) =>
          String(value ?? "")
            .toLocaleLowerCase()
            .includes(term),
        )),
  );
}

export default function NewBankListIndex() {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "bankListPage",
  });
  const language = i18n.resolvedLanguage?.startsWith("bn") ? "bn" : "en";
  const l = labels[language];
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ company: "", type: "", status: "" });
  const [selection, setSelection] = useState(null);
  const [statusSelection, setStatusSelection] = useState(null);
  const { user } = useSelector((state) => state.auth);
  const canChangeStatus = new AuthorizationService().canRender(
    [permissions.bankList.approved],
    user?.permissions || [],
  );
  const request = useRef(0);
  const refresh = useCallback(async () => {
    const current = ++request.current;
    setLoading(true);
    setError(false);
    try {
      const data = await new BankListService().getAll();
      if (current === request.current) setRows(Array.isArray(data) ? data : []);
    } catch {
      if (current === request.current) setError(true);
    } finally {
      if (current === request.current) setLoading(false);
    }
  }, []);
  useEffect(() => {
    refresh();
    return () => {
      request.current += 1;
    };
  }, [refresh]);
  const companyName = (row) =>
    (language === "bn" ? row.company?.nameBn : row.company?.nameEn) ||
    row.company?.nameEn ||
    "—";
  const filtered = useMemo(
    () => filterAccounts(rows, search, filters),
    [rows, search, filters],
  );
  const companies = [
    ...new Map(
      rows
        .filter((row) => row.company?.id ?? row.companyId)
        .map((row) => [
          String(row.company?.id ?? row.companyId),
          {
            value: String(row.company?.id ?? row.companyId),
            label: companyName(row),
          },
        ]),
    ).values(),
  ].sort((a, b) => a.label.localeCompare(b.label));
  const money = (value) =>
    value == null
      ? "—"
      : new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en-BD", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(value);
  const textColumn = (id, header, key = id, hidden = false) => ({
    id,
    header: t(`columns.${header}`),
    accessor: (row) => row[key],
    hidden,
  });
  const columns = [
    {
      id: "bank",
      header: t("columns.bankInfo"),
      hideable: false,
      accessor: (row) => row.bankName,
      cell: (row) => (
        <div className="flex min-w-[210px] items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary-100 bg-primary-50 text-xs font-bold uppercase text-primary-600 dark:border-primary-500/20 dark:bg-primary-500/10 dark:text-primary-300">
            {(row.shortName || row.bankName || "BA").slice(0, 2)}
          </span>
          <div>
            <p className="font-semibold text-slate-800 dark:text-slate-100">
              {row.bankName || "—"}
            </p>
            <p className="mt-1 font-mono text-xs text-slate-400 dark:text-slate-400">
              {row.accountNo || "—"}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "company",
      header: t("columns.company"),
      accessor: companyName,
      className: "min-w-[160px] max-w-[220px]",
    },
    {
      id: "type",
      header: t("columns.accountType"),
      accessor: (row) => row.bankaAccountType,
      cell: (row) => (
        <span className="inline-block whitespace-nowrap rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-600 dark:bg-slate-700 dark:text-slate-300">
          {t(`accountTypes.${row.bankaAccountType}`, {
            defaultValue: row.bankaAccountType || "—",
          })}
        </span>
      ),
    },
    { ...textColumn("bankBranch", "branch"), className: "min-w-[130px]" },
    {
      id: "balance",
      header: t("columns.balance"),
      align: "right",
      accessor: (row) => balanceValue(row.partyCurrentBalance),
      cell: (row) => (
        <span
          className={`whitespace-nowrap font-semibold ${balanceValue(row.partyCurrentBalance) < 0 ? "text-danger-600 dark:text-danger-400" : "text-slate-800 dark:text-slate-100"}`}
        >
          {money(balanceValue(row.partyCurrentBalance))}
        </span>
      ),
    },
    {
      id: "status",
      header: t("columns.status"),
      accessor: (row) => row.status,
      cell: (row) => (
        <BankStatusControl
          row={row}
          canChange={canChangeStatus}
          l={l.statusControl}
          onSelect={(account, status) =>
            setStatusSelection({ row: account, status })
          }
        />
      ),
    },
    textColumn("id", "id", "id", true),
    textColumn("accountHolder", "accountHolder", "accountHolder", true),
    textColumn("routingNo", "routingNo", "routingNo", true),
    textColumn("contactNo", "phone", "contactNo", true),
    textColumn("bankAddress", "address", "bankAddress", true),
    textColumn("note", "note", "note", true),
    textColumn("crBy", "createdBy", "crBy", true),
    ...["isCash", "isMobileBanking"].map((key) => ({
      id: key,
      header: t(`columns.${key}`),
      hidden: true,
      accessor: (row) => (isYes(row[key]) ? l.yes : l.no),
    })),
    {
      id: "actions",
      header: t("columns.action"),
      hideable: false,
      cell: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Renderer permissions={[permissions.bankList.read]}>
            <button
              type="button"
              title={l.details}
              aria-label={`${l.details}: ${row.bankName}`}
              className={`${tableButton} !min-h-8 !border-transparent !px-2`}
              onClick={() => setSelection({ mode: "view", id: row.id })}
            >
              <FiEye />
            </button>
          </Renderer>
          <Renderer permissions={[permissions.bankList.update]}>
            <button
              type="button"
              title={l.edit}
              aria-label={`${l.edit}: ${row.bankName}`}
              className={`${tableButton} !min-h-8 !border-transparent !px-2`}
              onClick={() => setSelection({ mode: "edit", id: row.id })}
            >
              <FiEdit2 />
            </button>
          </Renderer>
          <Renderer permissions={[permissions.bankList.delete]}>
            <DeleteBankListDialog
              id={row.id}
              name={row.bankName}
              onSuccess={refresh}
            />
          </Renderer>
        </div>
      ),
    },
  ];
  function exportCSV() {
    const exportColumns = columns.filter((column) => column.accessor);
    const quote = (value) => {
      let text = String(value ?? "");
      if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
      return `"${text.replaceAll('"', '""')}"`;
    };
    // Separate fields retain account numbers and bank short names in the export.
    const headings = [
      ...exportColumns.map((column) => column.header),
      t("fields.accountNumber"),
      t("fields.shortName"),
    ];
    const csv = [
      headings,
      ...filtered.map((row) => [
        ...exportColumns.map((column) => column.accessor(row)),
        row.accountNo,
        row.shortName,
      ]),
    ]
      .map((line) => line.map(quote).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8;" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `bank-accounts-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const knownBalances = filtered
    .map((row) => balanceValue(row.partyCurrentBalance))
    .filter((value) => value != null);
  const stats = [
    {
      label: l.total,
      value: filtered.length,
      hint: l.totalHint,
      icon: FiCreditCard,
    },
    {
      label: l.active,
      value: filtered.filter((row) => row.status?.toLowerCase() === "active")
        .length,
      hint: l.activeHint,
      icon: FiCheckCircle,
    },
    {
      label: l.companies,
      value: new Set(
        filtered.map((row) => row.company?.id ?? row.companyId).filter(Boolean),
      ).size,
      hint: l.companiesHint,
      icon: FiBriefcase,
    },
    {
      label: l.balance,
      value:
        knownBalances.length && knownBalances.length === filtered.length
          ? money(knownBalances.reduce((sum, value) => sum + value, 0))
          : "—",
      hint: l.balanceHint,
      icon: FiArrowUpRight,
    },
  ];
  return (
    <div className="mx-auto max-w-[1800px] space-y-5 pb-6">
      <header className="flex flex-wrap items-end justify-between gap-4 py-1">
        <div>
          <p className="mb-2 text-xs font-medium tracking-wide text-primary-600 dark:text-primary-300">
            {l.breadcrumb}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {l.title}
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {l.subtitle}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className={tableButton}
            onClick={refresh}
            disabled={loading}
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} />
            {l.refresh}
          </button>
          <Renderer permissions={[permissions.bankList.create]}>
            <button
              type="button"
              className={`${tableButton} !border-primary-500 !bg-primary-500 !text-white shadow-sm hover:!bg-primary-600`}
              onClick={() => setSelection({ mode: "create" })}
            >
              <FiPlus />
              {l.add}
            </button>
          </Renderer>
        </div>
      </header>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map(({ label, value, hint, icon: Icon }, index) => (
          <div
            key={label}
            className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 ${index === 3 ? "border-primary-200 bg-primary-50/70 dark:border-primary-500/30 dark:bg-primary-500/10" : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800"}`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {label}
              </p>
              <Icon className="text-lg text-primary-500 dark:text-primary-300" />
            </div>
            <p className="mt-3 break-words text-lg font-semibold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {loading || error ? "—" : value}
            </p>
            <p className="mt-2 text-[11px] text-slate-400 dark:text-slate-400">
              {hint}
            </p>
          </div>
        ))}
      </div>
      <GlobalFilterBar
        search={search}
        onSearchChange={setSearch}
        values={filters}
        onChange={(key, value) =>
          setFilters((current) => ({ ...current, [key]: value }))
        }
        onReset={() => {
          setSearch("");
          setFilters({ company: "", type: "", status: "" });
        }}
        labels={{ ...l, title: l.filters }}
        filters={[
          {
            id: "company",
            label: t("fields.company"),
            allLabel: l.allCompanies,
            options: companies,
          },
          {
            id: "type",
            label: t("fields.accountType"),
            allLabel: l.allTypes,
            options: accountTypes.map((value) => ({
              value,
              label: t(`accountTypes.${value}`),
            })),
          },
          {
            id: "status",
            label: t("fields.status"),
            allLabel: l.allStatuses,
            options: ["active", "inactive"].map((value) => ({
              value,
              label: t(`statuses.${value}`),
            })),
          },
        ]}
      />
      <GlobalTable
        columns={columns}
        rows={filtered}
        title={l.allAccounts}
        description={l.directoryHint}
        loading={loading}
        error={error ? l.loadError : null}
        onRetry={refresh}
        labels={l}
        locale={language}
        resetKey={JSON.stringify([search, filters])}
        toolbar={
          <Renderer permissions={[permissions.bankList.print]}>
            <button
              type="button"
              className={tableButton}
              onClick={exportCSV}
              disabled={loading || error || !filtered.length}
            >
              <FiDownload />
              {l.export}
            </button>
          </Renderer>
        }
      />
      {statusSelection && canChangeStatus && (
        <BankStatusDialog
          selection={statusSelection}
          canChange={canChangeStatus}
          l={l.statusControl}
          onClose={() => setStatusSelection(null)}
          onSuccess={(id, status) => {
            setStatusSelection(null);
            setRows((current) =>
              current.map((row) => (row.id === id ? { ...row, status } : row)),
            );
          }}
        />
      )}
      {selection && (
        <BankAccountDialog
          key={`${selection.mode}-${selection.id}`}
          selection={selection}
          onClose={() => setSelection(null)}
          onSuccess={refresh}
          t={t}
          l={l}
          language={language}
        />
      )}
    </div>
  );
}
