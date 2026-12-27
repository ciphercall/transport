import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import TVehicleKmplService from "@/services/TVehicleKmplService";
import ViewPrint from "@/components/printing/ViewPrint.jsx";
import { Printing, View } from "@/pages/tKMPL/ViewOrPrinting.jsx";
import { useTranslation } from "react-i18next";

const svc = new TVehicleKmplService();

export default function KmplView() {
  const { t } = useTranslation();
  const { id } = useParams();

  const [kmpl, setKmpl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  console.log("kmpl", kmpl);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await svc.getOne(id);

        setKmpl(res);
      } catch {
        setError(t("kmplPage.loadError"));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, t]);

  if (loading)
    return (
      <div className="p-6 text-center text-gray-500">
        {t("kmplPage.loading")}
      </div>
    );

  if (error) return <div className="p-6 text-center text-red-500">{error}</div>;

  if (!kmpl)
    return (
      <div className="p-6 text-center text-gray-500">
        {t("kmplPage.noDataFound")}
      </div>
    );

  return (
    <>
      <ViewPrint
        documentTitle={t("kmplPage.title")}
        view={<View data={kmpl} />}
      >
        <Printing data={kmpl} />
      </ViewPrint>
    </>
  );
}
