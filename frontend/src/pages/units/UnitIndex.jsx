// General imports
import React, { useState, useMemo, useEffect } from "react";
import Card from "@/components/ui/Card";
import Modal from "@/components/ui/Modal";
import Textarea from "@/components/ui/Textarea";
import Textinput from "@/components/ui/Textinput";
import Button from "@/components/ui/Button";
import Loading from "@/components/Loading";
import Alert from "@/components/ui/Alert";
import { toast } from "react-toastify";
import EffectModal from "@/components/ui/EffectModal";
import { useTranslation } from "react-i18next";

// New data table
import DataTable from "react-data-table-component";

import { useSelector } from "react-redux";
// For custom dark theme
import initTheme from "@/components/ui/data-table-component/CustomTheme";
//  for CSV
import ExportCSV from "@/components/ui/data-table-component/ExportCSV";
// for custom styles
import customStyles from "@/components/ui/data-table-component/CustomStyles";

// Services
import UnitService from "@/services/UnitService";

//specific
import DeleteUnitDialog from "@/components/encaps/units/DeleteUnitDialog";
import UnitDetails from "@/components/encaps/units/UnitDetails";
import UpdateUnitModal from "@/components/encaps/units/UpdateUnitModal";
import UpdateUnitStatus from "@/components/encaps/units/UpdateUnitStatus";

import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";

const UnitIndex = () => {
  const { t } = useTranslation("translation", { keyPrefix: "unitPage" });

  // Columns for showing data
  const COLUMNS = [
    {
      name: t("id"),
      selector: (row) => row?.id,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("unitName"),
      selector: (row) => row?.name,
      sortable: true,
    },
    {
      name: t("quantity"),
      selector: (row) => row?.qty,
      sortable: true,
    },
    {
      name: t("note"),
      selector: (row) => row?.note,
      sortable: true,
      wrap: true,
    },
    {
      name: t("status"),
      selector: (row) => row?.status,
      cell: (row) => {
        //  unit details
        const [details, setDetails] = useState(null);

        // Get details
        async function getOne(id) {
          try {
            const data = await new UnitService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }

        return (
          <Renderer
            permissions={[permissions.unit.approved]}
            status={row?.status?.status}
          >
            <UpdateUnitStatus
              onOpen={() => getOne(row?.status?.id)}
              label={row?.status?.status}
              details={details}
              onSuccess={getAll}
            />
          </Renderer>
        );
      },
    },
    {
      name: t("action"),
      selector: (row) => row?.action, // Action is id
      cell: (row) => {
        const [details, setDetails] = useState(null);

        const { id } = row;

        async function getOne(id) {
          try {
            const data = await new UnitService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }

        // EffectModal is for showing details
        return (
          <div className="flex space-x-3 rtl:space-x-reverse">
            <Renderer permissions={[permissions.unit.read]}>
              <EffectModal
                title={t("unitDetails")}
                label={t("details")}
                labelClass="btn-success"
                onOpen={() => getOne(id)}
              >
                <UnitDetails details={details} />
              </EffectModal>
            </Renderer>
            <Renderer permissions={[permissions.unit.update]}>
              <UpdateUnitModal
                onOpen={() => getOne(id)}
                details={details}
                onSuccess={getAll}
              />
            </Renderer>
            <Renderer permissions={[permissions.unit.delete]}>
              <DeleteUnitDialog id={id} onSuccess={getAll} name={""} />
            </Renderer>
          </div>
        );
      },
    },
  ]?.map((item) => ({ ...item, center: true }));

  const columns = COLUMNS;

  // unit list
  const [units, setUnit] = useState([]);

  const [getLoading, setGetLoading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);

  //  Call init theme like this
  initTheme();

  async function getAll() {
    setGetLoading(true);
    try {
      const data = await new UnitService().getAll();
      setUnit(data);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }

  // Runs once, to get data
  useEffect(() => {
    getAll();
  }, []);

  // Expensive calculation, runs only when employees state changes
  const data = useMemo(
    () =>
      units?.map((uni) => ({
        ...uni,
        action: uni?.id,
        status: {
          id: uni?.id,
          status: uni?.status,
        },
      })),
    [units],
  );

  // Form state
  const [name, setName] = useState("");
  const [qty, setQty] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("");

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);

  // UX state, for alerts and others
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});

  async function handleCreate(e) {
    e.preventDefault();

    setLoading(true);
    try {
      setSuccess("");
      setError("");
      setValMsgs({});

      const payload = new FormData();
      payload.append("name", name);
      payload.append("qty", qty);
      payload.append("note", note);
      payload.append("status", status);

      await new UnitService().create(payload);

      const msg = t("createdSuccess");
      setSuccess(msg);
      await getAll();
      setShowCreateModal(false);
      toast.success(msg);

      setName("");
      setQty("");
      setNote("");
      setStatus("");
    } catch (err) {
      console.log(err);
      setError(t("somethingWentWrong"));
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }
  return (
    <div>
      <h4>{t("unit")}</h4>
      <div className="my-2 flex justify-end">
        <Renderer permissions={[permissions.unit.create]}>
          <Modal
            title={t("addUnit")}
            label={t("addUnit")}
            className="max-w-xl"
            themeClass="bg-primary-500"
            activeModal={showCreateModal}
            setActiveModal={() => setShowCreateModal(true)}
            onClose={() => setShowCreateModal(false)}
          >
            <form
              className="text-base text-slate-600 dark:text-slate-300"
              onSubmit={handleCreate}
            >
              <Textinput
                label={t("unitName")}
                placeholder={t("enterUnitName")}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Textinput
                label={t("quantity")}
                placeholder={t("enterQuantity")}
                type="text"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
              />
              <Textarea
                label={t("note")}
                placeholder={t("notePlaceholder")}
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              {success ? (
                <Alert label={success} className='alert-success my-2' />
              ) : null}
              {error ? (
                <Alert label={error} className='alert-danger my-2' />
              ) : null}

              <div className="flex justify-end">
                <Button
                  className="btn-primary my-2"
                  type="submit"
                  isLoading={loading}
                >
                  {t("create")}
                </Button>
              </div>
            </form>
          </Modal>
        </Renderer>
      </div>
      {getLoading ? (
        <Loading />
      ) : (
        <Card>
          <ExportCSV data={units} />

          <DataTable
            // Must use the name solarzied
            theme={darkMode ? "solarized" : "default"}
            title={t("manageUnit")}
            columns={columns}
            // These two lines for fixed header and scroll size

            fixedHeader
            fixedHeaderScrollHeight="800px"
            data={data}
            // custom styles, imported above
            customStyles={customStyles}
            pagination
          />
        </Card>
      )}
    </div>
  );
};

export default UnitIndex;
