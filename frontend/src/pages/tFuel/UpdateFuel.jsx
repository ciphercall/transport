import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import FuelIssueService from "@/services/FuelIssueService";
import CreateFuel from "@/pages/tFuel/CreateFuel.jsx";
import { useTranslation } from "react-i18next";

const svc = new FuelIssueService();

export default function UpdateFuel() {
  const { t } = useTranslation();
  const { id } = useParams();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchFuel = async () => {
      try {
        const res = await svc.getOne(id);
        setData(res);
      } catch (error) {
        console.error("Failed to fetch Fuel:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFuel();
  }, [id]);

  if (loading) return <p>{t("fuelIssuePage.loading")}</p>;
  if (!data) return <p>{t("fuelIssuePage.no_data")}</p>;

  return <CreateFuel FuelData={data} type="update" />;
}
