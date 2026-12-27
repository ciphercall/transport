import { useState, useEffect } from "react";
import Th from "@/components/ui/print-table/Th";
import Td from "@/components/ui/print-table/Td";
// Services
import { Link, useSearchParams } from "react-router-dom";
import Button from "@/components/ui/Button";
import LetterHead from "@/components/encaps/print/LetterHead";
import dayjs from "dayjs";
import FeedReceiveService from "@/services/FeedReceiveService";
import { useTranslation } from "react-i18next";

const PrintFeedReceive = () => {
  const { t, i18n } = useTranslation("translation", {
    keyPrefix: "feedReceivePage",
  });
  const columns = [
    t("id"),
    t("receive_id"),
    t("receive_date"),
    t("transfer"),
    t("transfer_from"),
    t("receive_store"),
    t("challan_no"),
    t("remarks"),
    t("status"),
  ];
  // feedReceive list
  const [feedreceives, setFeedReceives] = useState([]);
  // This gets the params from URL
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  //console.log('This ');

  async function getAll(sp = null) {
    try {
      // Declare variables like this
      let filterRecId,
        filterReceiveStore,
        filterTransferFrom,
        filterChildCategory,
        filterProduct,
        filterSn,
        filterStatus,
        start,
        end,
        page = 1, // Default to page 1 (1-based)
        limit = 1000;
      // if sp exists then take the values conditionally
      if (sp) {
        filterRecId = sp.get("filterRecId");
        filterReceiveStore = sp.get("filterReceiveStore");
        filterTransferFrom = sp.get("filterTransferFrom");
        filterChildCategory = sp.get("filterChildCategory");
        filterProduct = sp.get("filterProduct");
        filterSn = sp.get("filterSn");
        filterStatus = sp.get("filterStatus");
        start = sp.get("start");
        end = sp.get("end");
      }
      const data = await new FeedReceiveService().getAll(
        filterRecId,
        filterReceiveStore,
        filterTransferFrom,
        filterChildCategory,
        filterProduct,
        filterSn,
        filterStatus,
        start,
        end,
        page, // Pass 1-based page to API
        limit,
      );
      //setFeedReceives(data);
      setFeedReceives(Array.isArray(data?.mergedData) ? data.mergedData : []);
      setError(null);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  function print() {
    window.print();
  }

  // Runs once, to get data
  useEffect(() => {
    getAll(searchParams);
  }, [searchParams]);

  return (
    <div className="transport-receive-print">
      <style>
        {`
          @page {
            size: A4 landscape;
            margin: 8mm;
          }

          @media print {
            .transport-receive-print {
              width: 100%;
              color: #000;
            }

            .transport-receive-print table {
              width: 100%;
              table-layout: auto;
              font-size: 9px;
            }

            .transport-receive-print thead {
              display: table-header-group;
            }

            .transport-receive-print tr {
              break-inside: avoid;
              page-break-inside: avoid;
            }

            .transport-receive-print th,
            .transport-receive-print td {
              max-width: none !important;
              padding: 3px !important;
              color: #000 !important;
              background: #fff !important;
              border-color: #475569 !important;
              overflow-wrap: anywhere;
            }
          }
        `}
      </style>
      <LetterHead />

      <div className="flex gap-4 print:hidden">
        <Button
          onClick={() => print()}
          disabled={loading || Boolean(error)}
          isLoading={loading}
          text={t("print")}
          icon={"heroicons:printer"}
          className="btn-sm bg-success-600"
          textColor="text-black"
        />
        <Link to="/transport-receives">
          <Button
            text={t("go_back")}
            icon={"heroicons:arrow-left"}
            className="btn-sm bg-primary-600"
            textColor="text-black"
          />
        </Link>
      </div>
      <h5 className="print-black text-center">{t("print_title")}</h5>
      {error && (
        <p className="print:text-black my-4 text-center text-danger-500">
          {t("fetch_error")}
        </p>
      )}
      <table className="mt-4 w-full border-collapse border border-slate-600 dark:border-slate-700">
        <thead>
          <tr>
            {columns.map((column, i) => (
              <Th key={i}>{column}</Th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white">
          {!loading && !error && feedreceives.length === 0 && (
            <tr>
              <td
                colSpan={columns.length}
                className="border border-slate-400 p-3 text-center text-xs"
              >
                {t("no_data")}
              </td>
            </tr>
          )}
          {feedreceives.map((fdr, i) => (
            <tr key={fdr.id ?? i}>
              <Td>{fdr.id}</Td>
              <Td>{fdr.recId}</Td>
              <Td>
                {dayjs(fdr.date).isValid()
                  ? new Date(fdr.date).toLocaleDateString(
                      i18n.language === "bn" ? "bn-BD" : "en-GB",
                      { year: "numeric", month: "short", day: "numeric" },
                    )
                  : "-"}
              </Td>
              <Td>{fdr.oldTransferId}</Td>
              <Td>{fdr.transferFrom?.name}</Td>
              <Td>{fdr.recStore?.name}</Td>
              <Td>{fdr.chalanNo}</Td>
              <Td>{fdr.remarks}</Td>
              <Td>
                {["approved", "declined", "pending"].includes(fdr.status)
                  ? t(fdr.status)
                  : fdr.status}
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PrintFeedReceive;
