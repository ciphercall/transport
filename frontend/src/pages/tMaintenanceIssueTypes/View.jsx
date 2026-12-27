import React from "react";
import ViewPrint from "@/components/printing/ViewPrint.jsx";
import {
  IssueTypeView,
  IssueTypePrint,
} from "@/pages/tMaintenanceIssueTypes/print/PrintView.jsx";

export default function View({ data, activeTab }) {
  if (!data) return null;
  return (
    <>
      {/* ✅ Print Layout */}
      <ViewPrint documentTitle={activeTab} view={<IssueTypeView data={data} />}>
        <IssueTypePrint data={data}/>
      </ViewPrint>
    </>
  );
}
