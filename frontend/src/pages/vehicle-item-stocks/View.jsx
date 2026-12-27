import React from "react";
import ViewPrint from "@/components/printing/ViewPrint.jsx";
import {
  Print,
  SimpleView,
} from "@/pages/vehicle-item-stocks/print/PrintView.jsx";
import { useTranslation } from "react-i18next";

export default function View({ data }) {
  const { t } = useTranslation("translation", { keyPrefix: "itemStocksPage" });
  if (!data) return null;

  return (
    <>
      {/* ✅ Print Layout */}
      <ViewPrint documentTitle={t("details")} view={<SimpleView data={data} />}>
        <Print data={data} />
      </ViewPrint>
    </>
  );
}
