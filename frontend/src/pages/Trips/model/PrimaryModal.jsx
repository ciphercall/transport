import Menu from "@/pages/Trips/model/Menu.jsx";
import Modal from "@/components/ui/Modal.jsx";
import EditPrimaryInfo from "@/pages/Trips/from/EditPrimaryInfo.jsx";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import TripServices from "@/services/TripServices";
import TripStausUpdateFrom from "@/pages/Trips/from/TripStausUpdateFrom.jsx";
import permissions from "@/constant/permissions.js";
import Renderer from "@/components/ui/authorization/Renderer.jsx";
import { useTranslation } from "react-i18next";

const getActions = (t) => [
  {
    name: t("tripInformationPage.status"),
    icon: "ph:paper-plane-right",
    value: "status",
    permission: permissions.tripInformation.status,
  },
  {
    name: t("tripInformationPage.view"),
    icon: "heroicons-outline:eye",
    value: "view",
    permission: permissions.tripInformation.view,
  },
  {
    name: t("tripInformationPage.edit"),
    icon: "heroicons:pencil-square",
    value: "edit",
    permission: permissions.tripInformation.update,
  },
  // {
  //   name: "delete",
  //   icon: "heroicons-outline:trash",
  //   value: "delete",
  // },
];

export default function PrimaryModal({ className, data, handleReload }) {
  const { t } = useTranslation();
  const statusOptions = [
    { label: t("tripInformationPage.draft"), value: "draft" },
    { label: t("tripInformationPage.booked"), value: "booked" },
    { label: t("tripInformationPage.in_transit"), value: "inTransit" },
    { label: t("tripInformationPage.delivered"), value: "delivered" },
    { label: t("tripInformationPage.cancelled"), value: "cancelled" },
    { label: t("tripInformationPage.archived"), value: "archived" },
  ];
  const [select, setSelect] = useState(null);
  const navigate = useNavigate();

  const handleAction = (action) => {
    if (action === "view") {
      navigate(`/trip-view/${data.id}`);
    }

    // setSelected({ data: data, action: action });

    console.log("action", action);
    setSelect(action);
  };

  return (
    <div className={className}>
      <Renderer
        permissions={
          permissions.tripInformation.TPMS
            ? [permissions.tripInformation.TPMS]
            : []
        }
      >
        <Menu actions={getActions(t)} handleAction={handleAction} />
      </Renderer>

      <Modal
        activeModal={select === "edit" || select === "status"}
        onClose={() => setSelect(null)}
        labelClass="hidden"
        title={
          select === "edit"
            ? t("tripInformationPage.edit_primary_info")
            : t("tripInformationPage.status_update")
        }
        centered
        className="max-w-4xl rounded-xl"
      >
        {select === "edit" && (
          <EditPrimaryInfo
            handleReload={handleReload}
            onClose={() => setSelect(null)}
            data={data}
          />
        )}
        {select === "status" && (
          <TripStausUpdateFrom
            onClose={() => setSelect(null)}
            handleReload={handleReload}
            statusOptions={statusOptions}
            data={data}
          />
        )}
      </Modal>
    </div>
  );
}
