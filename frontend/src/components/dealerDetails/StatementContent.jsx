import { InputText } from "primereact/inputtext";
import { useEffect, useState } from "react";
import Button from "../ui/Button";
import logo from "@/assets/images/auth/LogoW.png";
import darkLogo from "@/assets/images/auth/LogoB.png";
import { DataTable } from "primereact/datatable";
import { RandomProductService } from "./randomDataService";
import { Column } from "primereact/column";
import { useTranslation } from "react-i18next";

const StatementContent = () => {
  const { t } = useTranslation("translation", { keyPrefix: "dealerPage" });
  const [openingDate, setOpeningDate] = useState("");
  const [closingDate, setClosingDate] = useState("");
  const [products, setProducts] = useState([]);

  useEffect(() => {
    RandomProductService.getProductsMini().then((data) => setProducts(data));
  }, []);

  return (
    <div className="mt-4">
      <div className="flex items-center justify-center gap-4">
        <InputText
          type="date"
          value={openingDate}
          className="border border-gray-400 px-2 py-1 bg-transparent"
          onChange={(e) => setOpeningDate(e.target.value)}
        />
        <InputText
          type="date"
          value={closingDate}
          className="border border-gray-400 px-2 py-1 bg-transparent"
          onChange={(e) => setClosingDate(e.target.value)}
        />
        <button className="border dark:border-gray-600 border-gray-300 rounded px-6 py-[7px] text-white bg-gradient-to-r from-cyan-500 dark:from-black-500 to-blue-500 dark:to-black-500">
          {t("submit")}
        </button>
      </div>
      <div className="flex flex-col md:flex-row items-start justify-between mt-6 text-sm">
        <img src={logo} alt="logo" className="w-32 h-auto dark:hidden" />
        <img src={darkLogo} alt="logo" className="w-32 h-auto hidden dark:block" />
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-1 items-start">
            <p>Ms Laboratories</p>
            <p>{t("headOffice")}: Dhaka, Bangladesh</p>
            <p>{t("factory")}: Dhaka, Bangladesh</p>
            <p>{t("phone")}: 01330303030</p>
            <p>{t("mobile")}: 01330303030</p>
            <p>{t("email")}: info@peoples.com</p>
            <p>{t("web")}: www.peoples.com</p>
          </div>
          <div>
            <h4 className="text-lg border-b border-gray-600 mb-2">
              {t("statementOfAccounts")}
            </h4>
            <p>23 sep 2024 to 25 oct 2024</p>
          </div>
        </div>
      </div>
      <div className="flex flex-col md:flex-row items-start justify-between mt-6 text-sm">
        <div>
          <p>{t("to")},</p>
          <p>Abdul Momen LTD.</p>
          <p>{t("contact")}: 0130303030</p>
          <p>{t("clientId")}: AC/GTREW-TRE</p>
        </div>
        <div className="flex flex-col gap-2">
          <p className="bg-gray-300 dark:bg-gray-500 py-1 pl-2 font-medium">{t("accountSummary")}</p>
          <div className="flex items-center gap-14 justify-between">
            <p>{t("openingBalance")}</p>
            <p>144674444</p>
          </div>
          <div className="flex items-center gap-14 justify-between">
            <p>{t("debitAmount")}</p>
            <p>147644</p>
          </div>
          <div className="flex items-center gap-14 justify-between">
            <p>{t("clientAmount")}</p>
            <p>17444</p>
          </div>
          <div className="flex items-center gap-14 justify-between">
            <p>{t("outstandingBalance")}</p>
            <p>1494</p>
          </div>
        </div>
      </div>
      <div className="mt-6">
        <DataTable
          value={products}
          showGridlines
          size="small"
          tableStyle={{ minWidth: "50rem" }}
          className="border"
        >
          <Column field="code" header={t("code")} headerClassName="dark:bg-transparent dark:text-white" className="border dark:border-gray-500 dark:text-white dark:bg-secondary-800"></Column>
          <Column field="name" header={t("name")} headerClassName="dark:bg-transparent dark:text-white" className="border dark:border-gray-500 dark:text-white dark:bg-secondary-800"></Column>
          <Column
            field="category"
            header={t("category")}
            headerClassName="dark:bg-transparent dark:text-white" className="border dark:border-gray-500 dark:text-white dark:bg-secondary-800"
          ></Column>
          <Column
            field="quantity"
            header={t("quantity")}
            headerClassName="dark:bg-transparent dark:text-white" className="border dark:border-gray-500 dark:text-white dark:bg-secondary-800"
          ></Column>
        </DataTable>
      </div>
    </div>
  );
};

export default StatementContent;
