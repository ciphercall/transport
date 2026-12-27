import Card from "@/pages/Trips/Card";
import {
  LabelField,
  SelectField,
  InputField,
  TextareaField,
} from "@/components/ui/FromField";
import RequestedParts from "../RequestedParts";
import { issueTypes } from "@/data/selectDemoData.js";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import React, { useEffect, useState } from "react";
import TVMaintenanceRequestService from "@/services/TVMaintenanceRequestService.js";
import Modal from "@/components/ui/Modal.jsx";
import ViewLast from "@/pages/tMaintenanceRequest/ViewLast.jsx";
import { PlusIcon } from "@heroicons/react/16/solid/index";
import Create from "@/pages/tMaintenanceIssueTypes/Create.jsx";
import { useTranslation } from "react-i18next";

export default function CreateFrom({ fromData, setFromData, id }) {
  const { t } = useTranslation();
  const {
    employeesData,
    vehiclesData,
    workshopsData,
    issueTypesData,
    fetchData,
    lastData,
  } = useGlobalData();
  const [show, setShow] = useState("");
  const [issueReload, setIssueReload] = useState(false);
  const [reload, setReload] = useState(false);

  // useEffect(() => {
  //   if (employeesData.length === 0) fetchData("employees");
  //   if (vehiclesData.length === 0) fetchData("vehicles");
  //   if (workshopsData.length === 0) fetchData("workshops");
  //   if (issueTypesData.length === 0) fetchData("issueTypes");
  // }, [reload]);

  useEffect(() => {
    if (!reload) return;

    const loadData = async () => {
      await Promise.all([
        fetchData("employees"),
        fetchData("vehicles"),
        fetchData("workshops"),
        fetchData("issueTypes"),
      ]);

      setReload(false);
    };

    loadData();
  }, [reload]);

  useEffect(() => {
    if (issueReload) {
      fetchData("issueTypes");
      setIssueReload(false);
    }
  }, [issueReload]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFromData((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  return (
    <Card
      title={t(
        id
          ? "maintenanceRequest.update_title"
          : "maintenanceRequest.create_title",
      )}
      loader="ture"
      reload={reload}
      setReload={setReload}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        <div>
          <LabelField htmlFor="request_date">
            {t("maintenanceRequest.request_date")}
          </LabelField>
          <InputField
            type="date"
            name="request_date"
            value={fromData?.request_date}
            onChange={handleChange}
          />
        </div>

        <div className="">
          <LabelField htmlFor="issue_type">
            {t("maintenanceRequest.issue_type")}
          </LabelField>

          <div className="flex items-center gap-2">
            <div className="flex-1">
              <SelectField
                name="issue_type"
                value={fromData?.issue_type}
                placeholder={t("maintenanceRequest.select_issue_types")}
                onChange={handleChange}
                options={issueTypesData}
                isClearable
                isMultiple
              />
            </div>

            <button
              type="button"
              onClick={() => setShow("issueType")}
              title={t("maintenanceRequest.add_issue_type")}
              aria-label={t("maintenanceRequest.add_issue_type")}
              className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-500 text-white transition-colors hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
            >
              <PlusIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* vehicle_id */}
        <div>
          <LabelField htmlFor="vehicle_id">
            {t("maintenanceRequest.vehicle")}
          </LabelField>
          <SelectField
            name="vehicle_id"
            value={fromData?.vehicle_id}
            placeholder={t("maintenanceRequest.select_vehicle")}
            onChange={handleChange}
            options={vehiclesData}
          />

          {/* alert */}
          {lastData?.isTrue && id && (
            <p className="mt-1 text-xs text-red-500">
              {t("maintenanceRequest.duplicate_request_date")}
            </p>
          )}
        </div>

        {/* driver_id */}
        <div>
          <LabelField htmlFor="driver_id">
            {t("maintenanceRequest.driver")}
          </LabelField>
          <SelectField
            name="driver_id"
            value={fromData?.driver_id}
            placeholder={t("maintenanceRequest.select_driver")}
            onChange={handleChange}
            options={employeesData}
          />
        </div>

        {/* workshop_id */}
        <div>
          <LabelField htmlFor="workshop_id">
            {t("maintenanceRequest.workshop")}
          </LabelField>
          <SelectField
            name="workshop_id"
            value={fromData?.workshop_id}
            placeholder={t("maintenanceRequest.select_workshop")}
            onChange={handleChange}
            options={workshopsData}
          />
        </div>

        <div>
          <LabelField htmlFor="priority">
            {t("maintenanceRequest.priority")}
          </LabelField>
          <SelectField
            name="priority"
            placeholder={t("maintenanceRequest.select_priority")}
            options={[
              { label: t("maintenanceRequest.low"), value: "low" },
              { label: t("maintenanceRequest.medium"), value: "medium" },
              { label: t("maintenanceRequest.high"), value: "high" },
            ]}
            value={fromData?.priority}
            onChange={handleChange}
          />
        </div>

        <div>
          <LabelField htmlFor="estimated_cost">
            {t("maintenanceRequest.estimated_cost")}
          </LabelField>
          <InputField
            type="number"
            placeholder={t("maintenanceRequest.enter_estimated_cost")}
            name="estimated_cost"
            value={fromData?.estimated_cost}
            onChange={handleChange}
          />
        </div>

        <div>
          <LabelField htmlFor="approval_note">
            {t("maintenanceRequest.approval_note")}
          </LabelField>
          <InputField
            type="text"
            placeholder={t("maintenanceRequest.enter_approval_note")}
            name="approval_note"
            value={fromData?.approval_note}
            onChange={handleChange}
          />
        </div>

        {/* maintenanceOdometer */}
        <div>
          <LabelField htmlFor="maintenanceOdometer">
            {t("maintenanceRequest.maintenance_odometer")}
          </LabelField>
          <InputField
            type="text"
            name="maintenanceOdometer"
            placeholder={t("maintenanceRequest.enter_maintenance_odometer")}
            value={fromData.maintenanceOdometer}
            onChange={handleChange}
          />
        </div>

        <div className="col-span-full">
          <LabelField htmlFor="description">
            {t("maintenanceRequest.description")}
          </LabelField>
          <TextareaField
            name="description"
            placeholder={t("maintenanceRequest.enter_description")}
            value={fromData?.description}
            onChange={handleChange}
          />
        </div>
      </div>
      {/* Requested Parts */}
      <RequestedParts fromData={fromData} setFromData={setFromData} />

      <Modal
        activeModal={show === "viewList" || show === "issueType"}
        onClose={() => setShow("")}
        title={
          show === "viewList"
            ? t("maintenanceRequest.previous_maintenance_requests")
            : t("maintenanceRequest.add_issue_type")
        }
        centered
        className="max-w-2xl rounded-xl md:max-w-4xl xl:max-w-6xl"
        labelClass="hidden"
      >
        {show === "issueType" && (
          <Create setShow={setShow} handleReload={() => setIssueReload(true)} />
        )}
      </Modal>
    </Card>
  );
}
