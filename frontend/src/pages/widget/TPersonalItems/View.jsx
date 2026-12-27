import React from "react";
import ViewPrint from "@/components/printing/ViewPrint.jsx";
import {
  Print,
  SimpleView,
} from "@/pages/tMaintenanceRequest/print/PrintView.jsx";

export default function View({ data, activeTab }) {
  if (!data) return null;
  return (
    <>
      {/* ✅ Print Layout */}
      <ViewPrint documentTitle={activeTab} view={<SimpleView data={data} />}>
        <Print data={data}/>
      </ViewPrint>
    </>
  );
}
