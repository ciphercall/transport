import Menu from "@/pages/Trips/model/Menu.jsx";
import React, { useState } from "react";
import AddClintBill from "@/pages/Trips/from/AddClintBill.jsx";
import Modal from "@/components/ui/Modal.jsx";
import EditClint from "@/pages/Trips/from/EditClint.jsx";
import EditVehicle from "@/pages/Trips/from/EditVehicle.jsx";
import Renderer from "@/components/ui/authorization/Renderer.jsx";
import permissions from "@/constant/permissions";
import { useTranslation } from "react-i18next";

const getActions = (t) => [
  // {
  //   name: "add bill",
  //   icon: "heroicons:plus",
  //   value: "add-bill",
  // },
  // {
  //   name: "receive bill",
  //   icon: "heroicons-outline:arrow-down-on-square",
  //   value: "receive-bill",
  // },
  {
    name: t("tripInformationPage.edit"),
    icon: "heroicons:pencil-square",
    value: "edit",
    permission: "tripInformation.TVE",
  },
];

export default function VehicleModal({
  className,
  data,
  handleReload,
  onClose,
}) {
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
          permissions.tripInformation.TVE
            ? [permissions.tripInformation.TVE]
            : []
        }
      >
        <Menu actions={getActions(t)} handleAction={handleAction} />
      </Renderer>

      <Modal
        activeModal={
          select === "add-bill" ||
          // select === "receive-bill" ||
          select === "edit"
        }
        onClose={() => setSelect(null)}
        labelClass="hidden"
        title={
          (select === "add-bill" &&
            t("tripInformationPage.add_customer_bill")) ||
          (select === "receive-bill" &&
            t("tripInformationPage.receive_customer_bill")) ||
          (select === "edit" && t("tripInformationPage.edit_vehicle"))
        }
        centered
        className="max-w-4xl rounded-xl"
      >
        {/*{select === "add-bill" && <AddClintBill data={data} />}*/}
        {/*{select === "receive-bill" && <AddRecBill />}*/}
        {select === "edit" && (
          <EditVehicle
            data={data}
            handleReload={handleReload}
            onClose={() => setSelect(null)}
          />
        )}
      </Modal>
    </div>
  );
}
