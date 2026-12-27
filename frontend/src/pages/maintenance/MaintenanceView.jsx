import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import TVMaintenanceJobService from "@/services/TVMaintenanceJobService";
import ViewPrint from "@/components/printing/ViewPrint.jsx";
import { Printing, View } from "@/pages/maintenance/ViewOrPrinting.jsx";
import { useTranslation } from "react-i18next";

const tvMaintenanceJobService = new TVMaintenanceJobService();

export default function MaintenanceView() {
  const { id } = useParams();
  const { t } = useTranslation("translation", { keyPrefix: "maintenanceList" });
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchJob() {
      try {
        const response = await tvMaintenanceJobService.getOne(id);
        setJob(response);
        console.log("response", response);
      } catch (error) {
        console.error("Error fetching job:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchJob();
  }, [id]);

  if (loading) return <div className="p-6">{t("loading")}</div>;
  if (!job) return <div className="p-6">{t("job_not_found")}</div>;

  console.log("job", job);
  return (
    <ViewPrint documentTitle={t("title")} view={<View data={job} />}>
      <Printing data={job} />
    </ViewPrint>
  );
}
