import React, { useState } from "react";
import SimpleMenu from "@/pages/Trips/model/Menu.jsx";
import clsx from "clsx";
import statusColors from "@/utils/statusColors.js";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import {
  EyeIcon,
  ShareIcon,
  XMarkIcon,
  ClipboardIcon,
  ArrowDownTrayIcon,
} from "@heroicons/react/16/solid";
import { toast } from "react-toastify";
import { tripRowColors } from "@/components/transport/RowColor.js";
import Checkbox from "@/components/ui/Checkbox.jsx";
import StatusCountCards from "@/components/StatusCountCards.jsx";
import { useTranslation } from "react-i18next";

export default function DocView({
  documents = [],
  poweredBy,
  actions,
  handleAction,
  reloading,
  handleReload,
  checkData,
  handleCheckboxChange,
  print = false,
  statusOptions,
  statusData,
}) {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "vehicleDocumentsPage",
  });
  const [shareDoc, setShareDoc] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  // =========================================================================
  // Backend URL
  // =========================================================================
  const backendUrl = import.meta.env.VITE_BACKEND_URL || "https://transport.ciphercall.dev";
  // =========================================================================
  // Get File URL
  // =========================================================================
  const getFileUrl = (fileUrl) => {
    if (!fileUrl) return "";

    if (fileUrl.startsWith("http")) {
      let url = fileUrl;
      for (const origin of [
        "http://localhost:5173",
        "http://transport.ciphercall.dev:8008",
        "https://transport.ciphercall.dev",
      ]) {
        url = url.replace(origin, backendUrl || "");
      }
      return url;
    }

    return `${backendUrl || ""}${fileUrl}`;
  };

  // =========================================================================
  // No Documents Found
  // =========================================================================
  if (!documents.length) {
    return (
      <div className="mt-8 rounded-lg border border-emerald-600 bg-emerald-600/10 p-6 text-center">
        {t("no_documents")}
      </div>
    );
  }

  // =========================================================================
  // Time and Date
  // =========================================================================
  const timeAndDate = (value) => {
    if (!value) return "-";

    return new Date(value).toLocaleString(
      i18n.language === "bn" ? "bn-BD" : "en-US",
      {
        year: "numeric",
        month: "short",
        day: "2-digit",
      },
    );
  };

  // =========================================================================
  // Handle Download
  // =========================================================================
  const handleDownload = async (doc) => {
    if (!doc?.file_url) {
      // A recorded document whose file is gone is a data problem, not a
      // network one — say exactly that.
      toast.error(t("download_file_missing"));
      return;
    }

    setDownloadingId(doc.id);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(getFileUrl(doc.file_url), {
        mode: "cors",
        // The old download used a bare fetch with no credentials, so a
        // protected file always failed with a CORS-looking browser error.
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          toast.error(t("download_failed_auth"));
        } else if (response.status === 404) {
          toast.error(t("download_file_missing"));
        } else {
          toast.error(t("download_failed_server", { status: response.status }));
        }
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", doc.file_url.split("/").pop());
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);
      toast.success(t("download_started"));
    } catch (err) {
      console.error(err);
      // fetch's own TypeError cannot distinguish offline / CORS / server down.
      toast.error(navigator.onLine === false ? t("download_failed_offline") : t("download_failed_network"));
    } finally {
      setDownloadingId(null);
    }
  };

  // =========================================================================
  // Get Trip Color
  // =========================================================================
  const getTripColor = (tripId) => {
    if (!tripId) return "";
    return tripRowColors[tripId % tripRowColors.length];
  };

  const hasVehicle = documents.some((d) => d.vehicleNo);
  const hasNumberPlate = documents.some((d) => d.numberPlate);

  return (
    <>
      <div className="mt-8 rounded-lg border border-emerald-600 bg-emerald-600/10 p-2 shadow-xl md:p-6">
        <div className="flex justify-between">
          <div className="mb-4 flex items-center gap-4">
            <h2 className="text-lg font-semibold">{t("title")}</h2>
            <span>|</span>
            {print && (
              <div>
                <Checkbox
                  label={t("is_printing")}
                  value={checkData?.document}
                  name="document"
                  id="document"
                  onChange={handleCheckboxChange}
                  labelClass="text-base text-gray-800 tracking-wide dark:text-white"
                  activeClass="ring-success-500 bg-success-500 text-success-500 "
                />
              </div>
            )}
          </div>
          {reloading && <SpinnerSquare />}
          <div className="flex items-center gap-6">
            <StatusCountCards data={statusData} options={statusOptions} />
            <ReloadButton reloading={reloading} onClick={handleReload} />
          </div>
        </div>

        <div className="max-h-screen overflow-x-auto overflow-y-auto">
          <table className="min-w-full border-collapse border border-gray-400 dark:border-gray-700">
            <thead className="sticky top-0 bg-emerald-600 text-white dark:bg-emerald-700">
              <tr>
                {!poweredBy && <th className="px-4 py-2">#</th>}
                {poweredBy && (
                  <th className="px-4 py-2 text-center">{t("action")}</th>
                )}
                <th className="px-4 py-2">{t("status")}</th>
                {hasVehicle && <th className="px-4 py-2">{t("vehicle")}</th>}
                {hasNumberPlate && (
                  <th className="px-4 py-2">{t("number_plate")}</th>
                )}
                <th className="px-4 py-2">{t("type")}</th>
                <th className="px-4 py-2">{t("document_no")}</th>
                <th className="px-4 py-2">{t("issue_date")}</th>
                <th className="px-4 py-2">{t("expiry_date")}</th>
                <th className="px-4 py-2 text-center">{t("document_file")}</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-400 dark:divide-gray-700">
              {documents.map((doc, i) => {
                const { bg, text, ring } =
                  statusColors[doc.status?.toLowerCase()] ||
                  statusColors.default;

                const tripColor = getTripColor(doc.vehicleId);
                return (
                  <tr
                    key={doc.id}
                    className={clsx(
                      "border-t text-center hover:bg-emerald-600/10",
                      tripColor,
                    )}
                  >
                    {!poweredBy && <td className="px-4 py-2">{i + 1}</td>}
                    {poweredBy && (
                      <td
                        className={clsx(
                          "border-r border-gray-400 px-4 py-2 text-center last:border-r-0 dark:border-gray-700",
                        )}
                      >
                        <SimpleMenu
                          actions={actions}
                          handleAction={handleAction}
                          id={doc}
                          DropClassName="left-0"
                        />
                      </td>
                    )}
                    <td className="border-r border-gray-400 px-4 py-2 last:border-r-0 dark:border-gray-700">
                      <span
                        className={clsx(
                          "inline-block rounded-full px-2 py-1 text-xs font-semibold capitalize",
                          bg,
                          text,
                          ring,
                        )}
                      >
                        {t(doc.status, { defaultValue: doc.status })}
                      </span>
                    </td>
                    {doc.vehicleNo && (
                      <td className="border-r border-gray-400 px-4 py-2 last:border-r-0 dark:border-gray-700">
                        {doc.vehicleNo}
                      </td>
                    )}
                    {doc.numberPlate && (
                      <td className="border-r border-gray-400 px-4 py-2 last:border-r-0 dark:border-gray-700">
                        {doc.numberPlate}
                      </td>
                    )}
                    <td className="border-r border-gray-400 px-4 py-2 last:border-r-0 dark:border-gray-700">
                      {doc.type}
                    </td>
                    <td className="border-r border-gray-400 px-4 py-2 last:border-r-0 dark:border-gray-700">
                      {doc.docNo}
                    </td>
                    <td className="border-r border-gray-400 px-4 py-2 last:border-r-0 dark:border-gray-700">
                      {timeAndDate(doc.issueDate)}
                    </td>
                    <td className="border-r border-gray-400 px-4 py-2 last:border-r-0 dark:border-gray-700">
                      {timeAndDate(doc.expiryDate)}
                    </td>

                    {/* File */}
                    <td className="px-4 py-2 text-center">
                      {doc?.["file_url"] ? (
                        <div className="flex items-center justify-center gap-2">
                          <a
                            href={getFileUrl(doc["file_url"])}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <EyeIcon className="h-6 w-6 transition-all duration-200 hover:text-amber-500" />
                          </a>
                          <ShareIcon
                            onClick={() => setShareDoc(doc)}
                            className={clsx(
                              "h-6 w-6 cursor-pointer transition-all duration-200",
                              shareDoc?.id === doc.id
                                ? "text-emerald-500" // active color
                                : "text-gray-500 hover:text-amber-500",
                            )}
                          />
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">
                          {t("no_file")}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {shareDoc && (
        <div
          className="bg-black/50 fixed inset-0 z-50 flex items-center justify-center"
          onClick={() => setShareDoc(null)} // 👈 outside click closes
        >
          <div
            className="w-full max-w-md rounded-2xl bg-gray-400 p-6 shadow-xl dark:bg-gray-600"
            onClick={(e) => e.stopPropagation()} // 👈 prevent close when clicking inside
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-white dark:text-white">
                {t("share_document")}
              </h3>
              <button onClick={() => setShareDoc(null)}>
                <XMarkIcon className="h-8 w-8 transition-all duration-200 hover:text-amber-500" />
              </button>
            </div>

            <div className="space-y-4">
              {/* WhatsApp */}
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  shareDoc?.["file_url"],
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded bg-green-500 px-4 py-2 text-center text-white hover:bg-green-600"
              >
                {t("share_whatsapp")}
              </a>

              {/* Gmail */}
              <a
                href={`mailto:?subject=${"Vehicle No: " + shareDoc.vehicleNo}&body=${encodeURIComponent(
                  shareDoc?.["file_url"],
                )}`}
                className="block rounded bg-red-500 px-4 py-2 text-center text-white hover:bg-red-600"
              >
                {t("share_gmail")}
              </a>

              {/* Download */}
              <button
                onClick={() => handleDownload(shareDoc)}
                disabled={downloadingId === shareDoc.id}
                className="flex w-full items-center justify-center gap-2 rounded bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                <ArrowDownTrayIcon
                  className={clsx(
                    "h-6 w-6 transition-all",
                    downloadingId === shareDoc.id
                      ? "animate-spin text-emerald-500"
                      : "hover:text-emerald-500",
                  )}
                />
                {downloadingId === shareDoc.id
                  ? t("downloading")
                  : t("download")}
              </button>
              {/*<button*/}
              {/*  onClick={() => handleDownload(shareDoc)}*/}
              {/*  className="flex w-full items-center justify-center gap-2 rounded bg-emerald-600 px-4 py-2 text-white"*/}
              {/*>*/}
              {/*  <ArrowDownTrayIcon className="h-6 w-6" />*/}
              {/*  Download*/}
              {/*</button>*/}

              {/* Copy Link */}
              <button
                onClick={() => {
                  navigator.clipboard.writeText(
                    getFileUrl(shareDoc?.["file_url"]),
                  );
                  toast.success(t("link_copied"));
                  setShareDoc(null);
                }}
                className="flex w-full items-center justify-center gap-2 rounded bg-gray-700 px-4 py-2 text-white hover:bg-gray-800"
              >
                <ClipboardIcon className="h-5 w-5" />
                {t("copy_link")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
