import Menu from "@/pages/Trips/model/Menu.jsx";
import AddClintBill from "@/pages/Trips/from/AddClintBill.jsx";
import Modal from "@/components/ui/Modal.jsx";
import React, { useState } from "react";
import AddPayBill from "@/pages/Trips/from/AddPayBill.jsx";
import EditSupplier from "@/pages/Trips/from/EditSupplier.jsx";
import AddSupplierBill from "@/pages/Trips/from/AddSupplierBill.jsx";
import Renderer from "@/components/ui/authorization/Renderer.jsx";
import permissions from "@/constant/permissions.js";
import { useTranslation } from "react-i18next";

const getActions = (t) => [
  {
    name: t("tripInformationPage.add_bill"),
    icon: "heroicons:plus",
    value: "add-bill",
    permission: "tripInformation.TSA",
  },
  // {
  //   name: "payment bill",
  //   icon: "heroicons-outline:cash",
  //   value: "payment-bill",
  // },
  {
    name: t("tripInformationPage.edit"),
    icon: "heroicons:pencil-square",
    value: "edit",
    permission: "tripInformation.TSE",
  },
];

export default function SupplierModal({ className, data, handleReload }) {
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
          permissions.tripInformation.TSMS
            ? [permissions.tripInformation.TSMS]
            : []
        }
      >
        <Menu actions={getActions(t)} handleAction={handleAction} />
      </Renderer>
      <Modal
        activeModal={
          select === "add-bill" ||
          // select === "payment-bill" ||
          select === "edit"
        }
        onClose={() => setSelect(null)}
        labelClass="hidden"
        title={
          (select === "add-bill" &&
            t("tripInformationPage.add_supplier_bill")) ||
          (select === "payment-bill" &&
            t("tripInformationPage.payment_supplier_bill")) ||
          (select === "edit" && t("tripInformationPage.edit_supplier"))
        }
        centered
        className="max-w-4xl rounded-xl"
      >
        {select === "add-bill" && (
          <AddSupplierBill
            data={data}
            handleReload={handleReload}
            onClose={() => setSelect(null)}
          />
        )}
        {/*{select === "payment-bill" && <AddPayBill />}*/}
        {select === "edit" && (
          <EditSupplier
            data={data}
            handleReload={handleReload}
            onClose={() => setSelect(null)}
          />
        )}
      </Modal>
    </div>
  );
}
