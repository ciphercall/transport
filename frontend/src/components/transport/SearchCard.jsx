import { Link } from "react-router-dom";
import { PlusIcon, TableCellsIcon } from "@heroicons/react/16/solid";
import { PrinterIcon } from "@heroicons/react/24/solid/index.js";
import clsx from "clsx";
import Renderer from "@/components/ui/authorization/Renderer.jsx";
import { useTranslation } from "react-i18next";

export default function SearchCard({
  children,
  link,
  handleSearch,
  handleReset,
  handlePrint,
  print,
  addBtn,
  printBtn,
  handleClick,
  printPermission,
  addPermission,
}) {
  const { t } = useTranslation();
  return (
    <div className="mb-10 rounded-md border border-green-500 bg-gradient-to-br from-green-900/30 to-green-800/10 p-4 shadow-lg shadow-green-900/30">
      {children}

      <div className="mt-6 flex-col items-center justify-between gap-4 space-y-2 sm:flex-row md:flex">
        {/* Left Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleSearch}
            className="rounded-md bg-gradient-to-r from-green-500 to-green-600 font-medium text-white shadow-md transition-all hover:from-green-600 hover:to-green-700 md:px-5 md:py-2"
          >
            {t("tripInformationPage.search")}
          </button>
          <button
            onClick={handleReset}
            className="w-full rounded-md bg-gradient-to-r from-rose-600 to-rose-700 py-2 font-medium text-white shadow-md transition-all hover:from-rose-700 hover:to-rose-800 md:px-5"
          >
            {t("tripInformationPage.reset")}
          </button>
        </div>

        {/* Right Buttons */}
        <div
          className={clsx("grid grid-cols-1 gap-2", addBtn && "grid-cols-2")}
        >
          <Renderer permissions={printPermission ? [printPermission] : []}>
            {printBtn && (
              <button
                onClick={handlePrint}
                className={clsx(
                  "flex items-center justify-center rounded-md px-5 py-2 font-medium text-white shadow-md",
                  !print
                    ? "bg-gradient-to-r from-emerald-500 to-green-600 transition-all hover:from-emerald-600 hover:to-green-700"
                    : "bg-gradient-to-r from-amber-500 to-amber-600 transition-all hover:from-amber-600 hover:to-amber-700",
                )}
              >
                {!print ? (
                  <>
                    <PrinterIcon className="mr-2 h-5 w-5" />
                    <span>{t("tripInformationPage.print")}</span>
                  </>
                ) : (
                  <>
                    <TableCellsIcon className="mr-2 h-5 w-5" />
                    <span>{t("tripInformationPage.table")}</span>
                  </>
                )}
              </button>
            )}
          </Renderer>

          <Renderer permissions={addPermission ? [addPermission] : []}>
            {addBtn && link && (
              <Link
                to={link}
                className="flex items-center justify-center rounded-md bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2 font-medium text-white shadow-md transition-all hover:from-sky-600 hover:to-blue-700"
              >
                <PlusIcon className="mr-2 h-5 w-5" />
                <span>{t("tripInformationPage.add")}</span>
              </Link>
            )}
          </Renderer>

          <Renderer permissions={addPermission ? [addPermission] : []}>
            {addBtn && handleClick && (
              <button
                onClick={handleClick}
                className="flex items-center rounded-md bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2 font-medium text-white shadow-md transition-all hover:from-sky-600 hover:to-blue-700"
              >
                <PlusIcon className="mr-2 h-5 w-5" />
                <span>{t("tripInformationPage.add")}</span>
              </button>
            )}
          </Renderer>
        </div>
      </div>
    </div>
  );
}
