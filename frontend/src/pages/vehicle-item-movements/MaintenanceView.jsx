import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import TVMaintenanceJobService from "@/services/TVMaintenanceJobService";
import ViewPrint from "@/components/printing/ViewPrint.jsx";
import { Printing, View } from "@/pages/maintenance/ViewOrPrinting.jsx";

const tvMaintenanceJobService = new TVMaintenanceJobService();

export default function MaintenanceView() {
  const { id } = useParams();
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

  if (loading) return <div className="p-6">Loading...</div>;
  if (!job) return <div className="p-6">No job found.</div>;

  console.log("job", job);
  return (
    <ViewPrint
      documentTitle="Maintenance Information"
      view={<View data={job} />}
    >
      <Printing data={job} />
    </ViewPrint>
  );
}
