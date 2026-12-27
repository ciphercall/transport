import { useState, useEffect } from "react";
import Card from "@/components/ui/Card";
import Th from "@/components/ui/print-table/Th";
import Td from "@/components/ui/print-table/Td";

// Services
import { Link, useSearchParams } from "react-router-dom";
import Button from "@/components/ui/Button";
import LetterHead from "@/components/encaps/print/LetterHead";
import ZoneService from "@/services/ZoneService";
import { useTranslation } from "react-i18next";

const PrintZone = () => {
  const { t } = useTranslation("translation", { keyPrefix: "zonePage" });
  const columns = [t("id"), t("district"), t("zoneName"), t("zonalInCharge"), t("note")];
  // zone list
  const [zones, setZones] = useState([]);

  // This gets the params from URL
  const [searchParams] = useSearchParams();

  async function getAll(sp = null) {
    try {
      // Declare variables like this
      let filterZoneName, filterZonalInCharge;
      // if sp exists then take the values conditionally
      if (sp) {
        filterZoneName = sp.get("filterZoneName");
        filterZonalInCharge = sp.get("filterZonalInCharge");
      }
      const data = await new ZoneService().getAll(
        filterZoneName,
        filterZonalInCharge,
      );
      setZones(data);
    } catch (err) {
      console.log(err);
    }
  }

  function print() {
    window.print();
  }

  // Runs once, to get data
  useEffect(() => {
    // Call with params from URL
    getAll(searchParams);
  }, [searchParams]);

  return (
    <div>
      <LetterHead />

      <div className="flex gap-4 print:hidden">
        <Button
          onClick={() => print()}
          text={t("print")}
          icon={"heroicons:printer"}
          className="btn-sm bg-success-600"
          textColor="text-black"
        />
        <Link to="/zones">
          <Button
            text={t("goBack")}
            icon={"heroicons:arrow-left"}
            className="btn-sm bg-primary-600"
            textColor="text-black"
          />
        </Link>
      </div>

      <h4 className="mt-3 text-center">{t("zoneList")}</h4>
      <table className="mt-4 min-w-full table-fixed border-collapse border border-slate-600 dark:border-slate-700">
        <thead>
          <tr>
            {columns.map((column, i) => (
              <Th key={i}>{column}</Th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white">
          {zones.map((zn, i) => (
            <tr key={i}>
              <Td>{zn.id}</Td>
              <Td>{zn?.districts?.map((dis) => dis?.name)?.join(", ")}</Td>
              <Td>{zn.zoneName}</Td>
              <Td>{zn.zonalInCharge}</Td>
              <Td>{zn.note}</Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PrintZone;
