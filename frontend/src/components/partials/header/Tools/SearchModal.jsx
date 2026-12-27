import { useTranslation } from "react-i18next";
import { Dialog, Transition, Combobox } from "@headlessui/react";
import { Fragment, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "@/components/ui/Icon";
import { menuItems } from "@/constant/data";
import AuthorizationService from "@/services/AuthorizationService";
import permissions from "@/constant/permissions";

const quickActionItems = [
  { name: "Trip Bookings", path: "/trip-bookings", group: "Trips", permission: permissions.tripInformation.create, icon: "heroicons-outline:truck" },
  { name: "Create Maintenance", path: "/create-maintenance", group: "Maintenance", permission: permissions.maintenance.create, icon: "heroicons-outline:wrench-screwdriver" },
  { name: "Create Maintenance Request", path: "/create-request", group: "Maintenance", permission: permissions.maintenanceRequest.create, icon: "heroicons-outline:clipboard-document-list" },
  { name: "Create Vehicle", path: "/create-vehicle", group: "Vehicle", permission: permissions.vehicleInfo.create, icon: "heroicons-outline:truck" },
  { name: "Create Item Movement", path: "/create-movements", group: "Vehicle Inventory", permission: permissions.itemMovement.create, icon: "heroicons-outline:arrows-right-left" },
  { name: "Create Product Store Request", path: "/product-store-request-create", group: "Vehicle Inventory", permission: permissions.productRequest.create, icon: "heroicons-outline:archive-box-arrow-down" },
  { name: "Create Expense Settlement", path: "/expense-settles", group: "Trip Transactions", permission: permissions.exSettle.create, icon: "heroicons-outline:banknotes" },
  { name: "Create Fuel Issue", path: "/create-fuel", group: "Fuel", permission: permissions.fuel.create, icon: "heroicons-outline:funnel" },
  { name: "Create KMPL", path: "/create-kmpl", group: "KMPL", permission: permissions.kmpl.create, icon: "heroicons-outline:cursor-arrow-rays" },
  { name: "Create Trip Area", path: "/create-setting-area", group: "Trips", permission: permissions.settingArea.create, icon: "heroicons-outline:map" },
  { name: "Create Trip Point", path: "/create-trip-point", group: "Trips", permission: permissions.tripPoint.create, icon: "heroicons-outline:map-pin" },
  { name: "Create Trip Supplier Bill", path: "/create-t-supp-b", group: "Trip Transactions", permission: permissions.tripSupplierBill.create, icon: "heroicons-outline:document-plus" },
  { name: "Create Trip Customer Bill", path: "/create-t-cus-b", group: "Trip Transactions", permission: permissions.tripCustomerBill.create, icon: "heroicons-outline:document-plus" },
  { name: "Create Trip Suspense Issue", path: "/create-ts-issue", group: "Trip Transactions", permission: permissions.tripSuspenseIssue.create, icon: "heroicons-outline:document-plus" },
  { name: "Create Bank Transfer", path: "/bt-info-create", group: "Accounts", permission: permissions.btInfo.create, icon: "heroicons-outline:banknotes" },
  { name: "Create Payment Received", path: "/pr-info-create", group: "Accounts", permission: permissions.prInfo.create, icon: "heroicons-outline:arrow-down-circle" },
  { name: "Create Payment Payable", path: "/pp-info-create", group: "Accounts", permission: permissions.ppInfo.create, icon: "heroicons-outline:arrow-up-circle" },
  { name: "Create Journal Entry", path: "/j-entries-create", group: "Accounts", permission: permissions.jEntry.create, icon: "heroicons-outline:pencil-square" },
  { name: "Create Partner", path: "/dealer-create", group: "Partner Info", permission: permissions.dealer.create, icon: "heroicons-outline:user-plus" },
  { name: "Create Product", path: "/product-create-form", group: "Products", permission: permissions.product.create, icon: "heroicons-outline:cube" },
  { name: "Create Role", path: "/create-role", group: "Access Control", permission: permissions.roles.create, icon: "heroicons-outline:key" },
  { name: "Create User", path: "/create-user", group: "Access Control", permission: permissions.user.create, icon: "heroicons-outline:user-plus" },
  { name: "Create Feed Transfer", path: "/feed-trans-create", group: "Product Inventory", permission: permissions.feedTransfer.create, icon: "heroicons-outline:arrows-right-left" },
  { name: "Create Feed Receive", path: "/transport-receive-create", group: "Product Inventory", permission: permissions.feedReceive.create, icon: "heroicons-outline:archive-box-arrow-down" },
  { name: "Create Stock Adjustment", path: "/create-feed-stock-adj", group: "Product Inventory", permission: permissions.feedStockAdjustment.create, icon: "heroicons-outline:adjustments-horizontal" },
];
const SearchModal = ({ expanded = false, compactExpanded = false }) => {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const authorization = useMemo(() => new AuthorizationService(), []);

  const searchList = useMemo(() => {
    const menuSearchItems = menuItems.flatMap((menu) => {
      if (menu.isHeadr || authorization.hide(menu?.hideFor)) return [];

      if (Array.isArray(menu.child)) {
        return menu.child
          .filter(
            (item) =>
              item?.childtitle &&
              item?.childlink &&
              authorization.canShow(item?.permission),
          )
          .flatMap((item) => [
            {
              id: item.childlink,
              name: item.childtitle,
              path: `/${item.childlink}`,
              group: menu.title,
              icon: item.childicon || menu.icon,
            },
            ...(item.multi_menu || [])
              .filter(
                (nested) =>
                  nested?.title &&
                  nested?.link &&
                  !authorization.hide(nested?.hideFor),
              )
              .map((nested) => ({
                id: nested.link,
                name: nested.title,
                path: `/${nested.link}`,
                group: menu.title,
                icon: nested.icon || menu.icon,
              })),
          ]);
      }

      return menu.title && menu.link
        ? [
            {
              id: menu.link,
              name: menu.title,
              path: `/${menu.link}`,
              group: menu.title,
              icon: menu.icon,
            },
          ]
        : [];
    });

    const allowedQuickActions = quickActionItems
      .filter((item) => authorization.canShow(item.permission))
      .map((item) => ({ ...item, id: item.path }));

    return [...menuSearchItems, ...allowedQuickActions];
  }, [authorization]);
  const normalizedQuery = query.trim().toLowerCase();
  const filteredSearchList = normalizedQuery
    ? searchList.filter(({ name, path, group }) =>
        `${name} ${path} ${group} ${t(`mainHeader.${name}`)} ${t(`mainHeader.${group}`)}`.toLowerCase().includes(normalizedQuery),
      )
    : [];
  function closeModal() {
    setIsOpen(false);
    setQuery("");
  }

  function openModal() {
    setIsOpen(true);
  }

  useEffect(() => {
    const openSearchFromKeyboard = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsOpen(true);
      }
    };

    window.addEventListener("keydown", openSearchFromKeyboard);
    return () => window.removeEventListener("keydown", openSearchFromKeyboard);
  }, []);

  return (
    <>
      <div>
        <button
          type="button"
          className={`group flex items-center gap-2 rounded-xl px-3 py-2 text-lg text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 xl:text-sm dark:text-slate-300 dark:hover:border-emerald-700/60 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-300 ${expanded ? `w-full justify-between border ${compactExpanded ? "h-9 border-emerald-500 py-0 dark:border-emerald-300" : "border-emerald-300 py-3 dark:border-emerald-600/80"} bg-emerald-100 px-4 text-base shadow-sm hover:border-emerald-400 hover:bg-emerald-200 dark:bg-emerald-800/50 dark:hover:border-emerald-500 dark:hover:bg-emerald-800/70` : "h-10 w-10 shrink-0 justify-center border border-emerald-200 bg-emerald-50 p-0 shadow-sm dark:border-emerald-700 dark:bg-emerald-900/40"}`}
          onClick={openModal}
          aria-label={t("mainHeader.Open search")}
        >
          <Icon icon="heroicons-outline:search" className="text-xl" />
          <span className={`${expanded ? "block flex-1 text-left" : "hidden xl:inline-block"}`}>{t("mainHeader.Search...")}</span>
          <kbd className="hidden items-center rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500 shadow-sm xl:inline-flex dark:border-slate-600 dark:bg-slate-700 dark:text-slate-300">
            Ctrl K
          </kbd>
        </button>
      </div>

      <Transition show={isOpen} as={Fragment}>
        <Dialog
          as="div"
          className="fixed inset-0 z-[9999] overflow-y-auto p-4 pt-[12vh] sm:pt-[16vh]"
          onClose={closeModal}
        >
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-md" />
          </Transition.Child>

          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0 scale-95 -translate-y-3"
            enterTo="opacity-100 scale-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95 -translate-y-3"
          >
            <Dialog.Panel className="mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-white/60 bg-white shadow-[0_24px_80px_-20px_rgba(15,23,42,0.55)] dark:border-slate-700 dark:bg-slate-800">
              <Dialog.Title className="sr-only">{t("mainHeader.Search navigation")}</Dialog.Title>
              <Combobox
                onChange={(item) => {
                  navigate(item.path);
                  closeModal();
                }}
              >
                <div className="relative divide-y divide-slate-100 dark:divide-slate-700">
                    <div className="flex items-center gap-3 px-5 py-4">
                      <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300">
                        <Icon icon="heroicons-outline:search" />
                      </div>
                      <Combobox.Input
                        className="w-full flex-1 border-none bg-transparent p-0 text-base font-medium text-slate-800 outline-none placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-0 dark:text-slate-100 dark:placeholder:text-slate-500 sm:text-lg"
                        placeholder={t("mainHeader.Search pages and menus...")}
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={closeModal}
                        className="flex-none rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[10px] font-semibold text-slate-500 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
                      >
                        ESC
                      </button>
                    </div>
                    <Transition
                      leave="transition ease-in duration-100"
                      leaveFrom="opacity-100"
                      leaveTo="opacity-0"
                    >
                      <Combobox.Options static className="scrollbar-thin max-h-[360px] overflow-y-auto p-2 text-sm">
                        {!normalizedQuery && (
                          <div className="flex flex-col items-center px-6 py-10 text-center">
                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-400 dark:bg-slate-700 dark:text-slate-300">
                              <Icon icon="heroicons-outline:cursor-click" />
                            </div>
                            <p className="font-medium text-slate-700 dark:text-slate-200">
                              {t("mainHeader.Find any page quickly")}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {t("mainHeader.Start typing a menu or page name")}
                            </p>
                          </div>
                        )}
                        {filteredSearchList.length === 0 && normalizedQuery && (
                          <div className="flex flex-col items-center px-6 py-10 text-center">
                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-2xl text-rose-400 dark:bg-rose-950/40">
                              <Icon icon="heroicons-outline:document-search" />
                            </div>
                            <p className="font-medium text-slate-700 dark:text-slate-200">
                              {t("mainHeader.noResults", { query: query.trim() })}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {t("mainHeader.Try another page or menu name")}
                            </p>
                          </div>
                        )}

                        {filteredSearchList.length > 0 && (
                          <div className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                            {t("mainHeader.Suggested pages")}
                          </div>
                        )}
                        {filteredSearchList.map((item) => (
                          <Combobox.Option
                            key={item.id}
                            value={item}
                            className="cursor-pointer"
                          >
                            {({ active }) => (
                              <div
                                className={`group flex items-center gap-3 rounded-xl px-3 py-3 transition ${
                                  active
                                    ? "bg-emerald-50 text-emerald-900 ring-1 ring-inset ring-emerald-100 dark:bg-emerald-900/35 dark:text-emerald-100 dark:ring-emerald-800"
                                    : "text-slate-800 dark:text-slate-100"
                                }`}
                              >
                                <span className={`flex h-10 w-10 flex-none items-center justify-center rounded-xl text-lg ${active ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-800/70 dark:text-emerald-200" : "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300"}`}>
                                  <Icon icon={item.icon || "heroicons-outline:document"} />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate font-semibold">
                                    {t(`mainHeader.${item.name}`, { defaultValue: item.name })}
                                  </span>
                                  <span className="mt-0.5 block truncate text-xs text-slate-400 dark:text-slate-500">
                                    {t(`mainHeader.${item.group}`, { defaultValue: item.group })} · {item.path}
                                  </span>
                                </span>
                                <Icon
                                  icon="heroicons-outline:arrow-right"
                                  className={`flex-none text-lg transition ${active ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0"}`}
                                />
                              </div>
                            )}
                          </Combobox.Option>
                        ))}
                      </Combobox.Options>
                    </Transition>
                    <div className="flex items-center justify-between bg-slate-50/80 px-5 py-3 text-[11px] text-slate-400 dark:bg-slate-900/30 dark:text-slate-500">
                      <span>{t("mainHeader.pagesAvailable", { count: (normalizedQuery ? filteredSearchList.length : searchList.length).toLocaleString(i18n.language) })}</span>
                      <div className="flex items-center gap-3">
                        <span><kbd className="font-mono">↑↓</kbd> {t("mainHeader.navigate")}</span>
                        <span><kbd className="font-mono">↵</kbd> {t("mainHeader.open")}</span>
                        <span><kbd className="font-mono">esc</kbd> {t("mainHeader.close")}</span>
                      </div>
                    </div>
                </div>
              </Combobox>
            </Dialog.Panel>
          </Transition.Child>
        </Dialog>
      </Transition>
    </>
  );
};

export default SearchModal;
