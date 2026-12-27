import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useReactToPrint } from "react-to-print";
import { PrinterIcon } from "@heroicons/react/24/solid";
import BackButton from "@/components/ui/BackButton.jsx";
import {
  View,
  Printing,
  normalizeSettlementReport,
} from "./ViewOrPrinting.jsx";
import TripSuspenseSettlementService from "@/services/TripSuspenseSettlementService.js";
import TripServices from "@/services/TripServices.js";
import { completeSettlementReport } from "./completeSettlementReport";
import { useTranslation } from "react-i18next";

const tripSettlementService = new TripSuspenseSettlementService();
const tripService = new TripServices();

export default function SettlementView() {
  const { id } = useParams();
  const { t } = useTranslation("translation", {
    keyPrefix: "tripSettlements",
  });
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const printRef = useRef(null);
  const print = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Settlement-${id}`,
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    async function fetchJob() {
      try {
        const response = await tripSettlementService.getOne(id);
        if (!active) return;
        const report = await completeSettlementReport(response, (tripId) =>
          tripService.getOne(tripId),
        );
        if (active) setJob(report);
      } catch (error) {
        console.error("Error fetching job:", error);
        if (active) {
          setError(true);
          setJob(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchJob();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <div className="p-6">{t("loading")}</div>;
  if (error)
    return (
      <div role="alert" className="p-6">
        <BackButton link="/expense-settles-index" />
        <p className="mt-4">
          {t("load_failed", {
            defaultValue:
              "Unable to load the settlement. Please refresh and try again.",
          })}
        </p>
      </div>
    );
  if (!job) return <div className="p-6">{t("settlement_not_found")}</div>;
  const { trip, settlement } = normalizeSettlementReport(job);

  return (
    <>
      <div className="mb-4 flex justify-end print:hidden">
        <BackButton link="/expense-settles-index" />
      </div>
      <div className="space-y-3 rounded-lg border border-green-700 bg-emerald-600/10 p-3 shadow sm:p-4 print:hidden">
        <div className="relative flex min-h-14 items-center justify-center rounded-md bg-green-900/20 px-14 py-2">
          <h2 className="text-center text-lg font-bold text-slate-800 dark:text-slate-300 sm:text-xl">
            {t("report_title")} (
            {trip.tripCode ||
              trip.trip_code ||
              settlement.trip?.trip_code ||
              "—"}
            )
          </h2>
          <button
            type="button"
            onClick={print}
            aria-label={t("print", { defaultValue: "Print" })}
            className="absolute right-4 rounded p-2 text-blue-600 hover:text-green-600"
          >
            <PrinterIcon className="h-7 w-7" />
          </button>
        </div>
        <View data={job} />
      </div>
      <div className="hidden print:block">
        <div ref={printRef}>
          <Printing data={job} />
        </div>
      </div>
    </>
  );
}
