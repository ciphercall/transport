import React from "react";
import ViewPrint from "@/components/printing/ViewPrint.jsx";
import {
  Print,
  SimpleView,
} from "@/pages/tMaintenanceRequest/print/PrintView.jsx";
import { useTranslation } from "react-i18next";

export default function View({ data }) {
  const { t } = useTranslation();
  if (!data) return null;
  return (
    <>
      {/* ✅ Print Layout */}
      <ViewPrint
        documentTitle={t("maintenanceRequest.request_view")}
        view={<SimpleView data={data} />}
      >
        <Print data={data} />
      </ViewPrint>
    </>
  );
}
