import Menu from "@/pages/Trips/model/Menu.jsx";
import Modal from "@/components/ui/Modal.jsx";
import React, { useEffect, useState } from "react";
import AddExpense from "@/pages/Trips/from/AddExpense.jsx";
import AddOilExp from "@/pages/Trips/from/AddOilExp.jsx";
import Renderer from "@/components/ui/authorization/Renderer.jsx";
import permissions from "@/constant/permissions.js";
import { useTranslation } from "react-i18next";

const getActions = (t) => [
  {
    name: t("tripInformationPage.expense"),
    icon: "heroicons:cog",
    value: "expense",
    permission: "tripInformation.TEE",
  },
  {
    name: t("tripInformationPage.oil_expense"),
    icon: "heroicons-outline:beaker",
    value: "oil-expenses",
    permission: "tripInformation.TOE",
  },
  // {
  //   name: "Trip log",
  //   icon: "heroicons:chart-bar",
  //   value: "trip-log",
  // },
];

export default function ExpenseModal({ className, data, handleReload }) {
  const { t } = useTranslation();
  const [select, setSelect] = useState(null);

  const handleAction = (value) => {
    setSelect(value);
    console.log(value);
  };

  return (
    <div className={className}>
      <Renderer
        permissions={
          permissions.tripInformation.TES
            ? [permissions.tripInformation.TES]
            : []
        }
      >
        <Menu handleAction={handleAction} actions={getActions(t)} />
      </Renderer>
      <Modal
        activeModal={
          select === "expense" ||
          select === "oil-expenses" ||
          select === "trip-log"
        }
        onClose={() => setSelect(null)}
        labelClass="hidden"
        title={
          (select === "expense" && t("tripInformationPage.trip_expense")) ||
          (select === "oil-expenses" && t("tripInformationPage.oil_expense")) ||
          (select === "trip-log" && t("tripInformationPage.trip_log"))
        }
        centered
        className="max-w-5xl rounded-2xl"
      >
        {select === "expense" && (
          <AddExpense
            data={data}
            handleReload={handleReload}
            onClose={() => setSelect(null)}
          />
        )}
        {select === "oil-expenses" && (
          <AddOilExp
            handleReload={handleReload}
            onClose={() => setSelect(null)}
            data={data}
          />
        )}
        {/*{select === "trip-log" && <AddClintBill />}*/}
      </Modal>
    </div>
  );
}
