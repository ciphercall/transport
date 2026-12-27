import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import Th from "@/components/ui/print-table/Th";
import Td from "@/components/ui/print-table/Td";

// Services
import UserService from "@/services/UserService";
import { Link, useSearchParams } from "react-router-dom";
import Button from "@/components/ui/Button";
import LetterHead from "@/components/encaps/print/LetterHead";
import { sectorLabel } from "@/services/SectorService.js";

const columns = [
  "id",
  "name",
  "username",
  "email",
  "superAdmin",
  "admin",
  "banned",
  "userType",
  "employeeName",
  "company",
  "department",
  "designation",
  "sectors",
  "roles",
  "status",
];

const PrintUser = () => {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);

  // This gets the params from URL
  const [searchParams] = useSearchParams();

  async function getAll(sp = null) {
    try {
      let filterUserName, filterEmail, filterEmployee;

      // if sp exists then take the values conditionally
      if (sp) {
        filterUserName = sp.get("filterUserName");
        filterEmail = sp.get("filterEmail");
        filterEmployee = sp.get("filterEmployee");
      }
      const data = await new UserService().getAll(
        filterUserName,
        filterEmail,
        filterEmployee,
      );
      setUsers(data);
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
          text={t("userPage.print")}
          icon={"heroicons:printer"}
          className="btn-sm bg-success-600"
          textColor="text-black"
        />
        <Link to="/users">
          <Button
            text={t("userPage.back")}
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
              <Th key={i}>{t(`userPage.${column}`)}</Th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white">
          {users.map((usr, i) => (
            <tr key={i}>
              <Td>{usr.id}</Td>
              <Td>{usr.name}</Td>
              <Td>{usr.username}</Td>
              <Td>{usr.email}</Td>
              <Td>{Number(usr.isSuperAdmin) ? t("userPage.yes") : t("userPage.no")}</Td>
              <Td>{Number(usr.isAdmin) ? t("userPage.yes") : t("userPage.no")}</Td>
              <Td>{Number(usr.isBanned) ? t("userPage.yes") : t("userPage.no")}</Td>
              <Td>{usr?.employeeId ? t("userPage.employee") : t("userPage.systemAdministrator")}</Td>
              <Td>{usr?.employeeName || t("userPage.na")}</Td>
              <Td>{usr?.employee?.company?.name || t("userPage.na")}</Td>
              <Td>{usr?.employee?.department?.name || t("userPage.na")}</Td>
              <Td>{usr?.employee?.designation?.name || t("userPage.na")}</Td>
              {/* `Name (code)` per sector — sectorCode is read-only (HRM sync). */}
              <Td>
                {(usr?.sectors || [])
                  .map((sector) => sectorLabel(sector))
                  .filter(Boolean)
                  .join(", ")}
              </Td>
              <Td>
                {usr?.roles?.map((role) => role.roleName).join(", ") || t("userPage.na")}
              </Td>
              {/* <Td>{usr?.status}</Td> */}
              <Td>{!!Number(usr?.status) ? t("userPage.active") : t("userPage.inactive")}</Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PrintUser;
