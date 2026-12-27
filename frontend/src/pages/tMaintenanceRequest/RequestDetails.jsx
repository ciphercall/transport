import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import BackButton from "@/components/ui/BackButton.jsx";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import TVMaintenanceRequestService from "@/services/TVMaintenanceRequestService.js";
import View from "@/pages/tMaintenanceRequest/View.jsx";

const maintenanceRequestService = new TVMaintenanceRequestService();

export default function RequestDetails() {
  const { id } = useParams();
  const { t } = useTranslation();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchRequest = async () => {
      try {
        setLoading(true);
        setFailed(false);
        const data = await maintenanceRequestService.getOne(id);
        if (active) setRequest(data);
      } catch (error) {
        console.error("Failed to load maintenance request:", error);
        if (active) setFailed(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchRequest();
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">
          {t("maintenanceRequest.request_view")}
        </h1>
        <BackButton link="/request-info" />
      </div>

      {loading && (
        <div className="flex min-h-40 items-center justify-center">
          <SpinnerSquare />
        </div>
      )}

      {!loading && (failed || !request) && (
        <div className="rounded-lg border p-6 text-center text-gray-500 dark:border-gray-700">
          {t("maintenanceRequest.request_not_found")}
        </div>
      )}

      {!loading && request && <View data={request} />}
    </div>
  );
}
