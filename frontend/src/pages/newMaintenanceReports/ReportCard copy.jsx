import React, { useState } from "react";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import { fuelPrintCols } from "@/pages/tFuel/FuelPrintCols.jsx";
import ViewPrint from "@/components/printing/ViewPrint.jsx";

export default function ReportCard({ children, title, data, activeTab }) {
  const [landscape, setLandscape] = useState(false);
  const [preview, setPreview] = useState(false);

  return (
    <div className="">
      <h4>{title}</h4>
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="py-5">{children}</div>
      </form>

      <PrintTable footer={true} documentTitle={""} columns={fuelPrintCols} />

      <ViewPrint documentTitle={activeTab} view="hello world">
        <div class="">hello world {activeTab}</div>
      </ViewPrint>
    </div>
  );
}
