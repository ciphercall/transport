import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import Card from "@/components/ui/Card";
import Th from "@/components/ui/print-table/Th";
import Td from "@/components/ui/print-table/Td";

// Services
import LogActivityService from "@/services/LogActivityService";
import { Link, useSearchParams } from "react-router-dom";
import Button from "@/components/ui/Button";
import LetterHead from "@/components/encaps/print/LetterHead";

const PrintLogActivity = () => {
  const { t } = useTranslation();
  const columns = [
    "id",
    "userId",
    "userName",
    "subject",
    "url",
    "method",
    "ip",
    "agent",
    "createdAt",
    "updatedAt",
  ].map((key) => t(`logActivityPage.${key}`));
  // Log Activity list
  const [logactivities, setLogActivities] = useState([]);

  // This gets the params from URL
  const [searchParams] = useSearchParams();

  async function getAll(sp = null) {
    try {
      // Declare variables like this
      let user;
      // if sp exists then take the values conditionally
      if (sp) {
        user = sp.get("user");
      }

      const data = await new LogActivityService().getAll(user);
      setLogActivities(data);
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
  }, []);

  return (
    <div>
      <LetterHead />

      <div className="flex gap-4 print:hidden">
        <Button
          onClick={() => print()}
          text={t("logActivityPage.print")}
          icon={"heroicons:printer"}
          className="btn-sm bg-success-600"
          textColor="text-black"
        />
        <Link to="/log-activity">
          <Button
            text={t("logActivityPage.goBack")}
            icon={"heroicons:arrow-left"}
            className="btn-sm bg-primary-600"
            textColor="text-black"
          />
        </Link>
      </div>

      <table className="mt-4 min-w-full table-fixed border-collapse border border-slate-600 dark:border-slate-700">
        <thead>
          <tr>
            {columns.map((column, i) => (
              <Th key={i}>{column}</Th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white">
          {logactivities.map((lap, i) => (
            <tr key={i}>
              <Td>{lap.id}</Td>
              <Td>{lap.user_id}</Td>
              <Td>{lap.user_name}</Td>
              <Td>{lap.subject}</Td>
              <Td>{lap.url}</Td>
              <Td>{lap.method}</Td>
              <Td>{lap.ip}</Td>
              <Td>{lap.agent}</Td>
              <Td>{lap.created_at}</Td>
              <Td>{lap.updated_at}</Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PrintLogActivity;
