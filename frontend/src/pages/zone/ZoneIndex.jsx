// General imports
import React, { useState, useMemo, useEffect } from "react";
import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import Tooltip from "@/components/ui/Tooltip";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import Textinput from "@/components/ui/Textinput";
import Fileinput from "@/components/ui/Fileinput";
import Button from "@/components/ui/Button";
import Loading from "@/components/Loading";
import Alert from "@/components/ui/Alert";
import Checkbox from "@/components/ui/Checkbox";
import { toast } from "react-toastify";
import EffectModal from "@/components/ui/EffectModal";
import { Link } from "react-router-dom";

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
import ZoneService from "@/services/ZoneService";
import LocationService from "@/services/LocationService";
import Select2 from "react-select";

//specific
import DeleteZoneDialog from "@/components/encaps/zones/DeleteZoneDialog";
import ZoneDetails from "@/components/encaps/zones/ZoneDetails";
import UpdateZoneModal from "@/components/encaps/zones/UpdateZoneModal";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import QSURL from "@/services/QSURL";
import { useTranslation } from "react-i18next";

const ZoneIndex = () => {
  const { t } = useTranslation("translation", { keyPrefix: "zonePage" });
  // Columns for showing data
  const COLUMNS = [
    {
      name: t("id"),
      selector: (row) => row?.id,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("district"),
      selector: (row) => row?.districts,
      sortable: true,
      wrap: true,
    },
    {
      name: t("zoneName"),
      selector: (row) => row?.zoneName,
      sortable: true,
    },
    {
      name: t("zonalInCharge"),
      selector: (row) => row?.zonalInCharge,
      sortable: true,
    },
    {
      name: t("note"),
      selector: (row) => row?.note,
      sortable: true,
      wrap: true,
    },

    // {
    //   name: 'Status',
    //   selector: row => row?.status,
    //   cell: row => {
    //     //  zone details
    //     const [details, setDetails] = useState(null);

    //     // Get details
    //     async function getOne(id) {
    //       try {
    //         const data = await new ZoneService().getOne(id);
    //         setDetails(data);
    //       } catch (err) {
    //         console.log(err);
    //       }
    //     }

    //     return (
    //       <Renderer
    //         permissions={[permissions.zone.approved]}
    //         status={row?.status?.status}
    //       >
    //         <ZoneStatusUpdate
    //           onOpen={() => getOne(row?.status?.id)}
    //           label={row?.status?.status}
    //           details={details}
    //           onSuccess={getAll}
    //         />
    //       </Renderer>
    //     );
    //   }
    // },
    {
      name: t("action"),
      selector: (row) => row?.action, // Action is id
      cell: (row) => {
        const [details, setDetails] = useState(null);

        const { id } = row;

        async function getOne(id) {
          try {
            const data = await new ZoneService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }

        // EffectModal is for showing details
        return (
          <div className="flex space-x-3 rtl:space-x-reverse">
            <Renderer permissions={[permissions.zone.read]}>
              <EffectModal
                title={t("zoneDetails")}
                label={t("details")}
                labelClass="btn-success"
                onOpen={() => getOne(id)}
              >
                <ZoneDetails details={details} />
              </EffectModal>
            </Renderer>
            <Renderer permissions={[permissions.zone.update]}>
              <UpdateZoneModal
                onOpen={() => getOne(id)}
                details={details}
                onSuccess={getAll}
              />
            </Renderer>
            <Renderer permissions={[permissions.zone.delete]}>
              <DeleteZoneDialog id={row?.action} onSuccess={getAll} name={""} />
            </Renderer>
          </div>
        );
      },
    },
  ]?.map((item) => ({ ...item, center: true }));

  const columns = COLUMNS;

  // zone list
  const [zones, setZones] = useState([]);

  const [getLoading, setGetLoading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);

  //  Call init theme like this
  initTheme();

  // Form state
  const [zoneName, setZoneName] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [zonalInCharge, setZonalInCharge] = useState("");
  const [note, setNote] = useState("");

  // sup
  const [district, setDistrict] = useState(null);
  const [selectedDistricts, setSelectedDistricts] = useState([]);
  const [districts, setDistricts] = useState([]);

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);

  // UX state, for alerts and others
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});
  const [districtMap, setDistrictMap] = useState(null);

  // Filtering state
  const [filterZoneName, setFilterZoneName] = useState("");
  const [filterZonalInCharge, setFilterZonalInCharge] = useState("");

  async function getAll(filterZoneName, filterZonalInCharge) {
    setGetLoading(true);
    try {
      const data = await new ZoneService().getAll(
        filterZoneName,
        filterZonalInCharge,
      );
      setZones(data);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }

  async function getSupplements() {
    try {
      const disData = await new LocationService().getDistricts();

      const dis = disData?.map((dis) => ({
        label: dis?.name,
        value: dis?.id,
      }));

      setDistricts(dis);
    } catch (err) {
      console.log(err);
    }
  }

  // Runs once, to get data
  useEffect(() => {
    getAll();
    getSupplements();
  }, []);

  // Expensive calculation, runs only when employees state changes
  const data = useMemo(
    () =>
      zones?.map((zn) => ({
        ...zn,
        action: zn?.id,
        districts: zn?.districts?.map((dis) => dis?.name)?.join(", "),

        // status: {
        //   id: zn?.id,
        //   status: zn?.status
        // }
      })),
    [zones],
  );

  async function handleCreate(e) {
    e.preventDefault();

    setLoading(true);
    try {
      setSuccess("");
      setError("");
      setValMsgs({});

      if (selectedDistricts.length === 0) {
        throw new Error(t("selectDistrictError"));
      }

      const payload = new FormData();
      payload.append("zoneName", zoneName);

      selectedDistricts.forEach((dis) => {
        payload.append("districtIds[]", dis?.value);
      });

      payload.append("zonalInCharge", zonalInCharge);
      payload.append("note", note);

      const data = await new ZoneService().create(payload);

      const msg = t("createdSuccess");
      setSuccess(msg);
      await getAll();
      setShowCreateModal(false);
      toast.success(msg);

      setZoneName("");
      setDistrictId("");
      setZonalInCharge("");
      setNote("");
    } catch (err) {
      console.log(err);
      setError(err?.message || t("somethingWentWrong"));
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }
  return (
    <div>
      <h4>{t("searchZone")}</h4>
      <div className="my-4 grid grid-cols-1 gap-2 rounded-xl border-[1px] border-primary-500 p-4 shadow-neutral-400 md:grid-cols-2">
        <Textinput
          label={t("zoneName")}
          type="text"
          placeholder={t("zoneName")}
          value={filterZoneName}
          onChange={(e) => setFilterZoneName(e.target.value)}
        />
        <Textinput
          label={t("zonalInCharge")}
          type="text"
          placeholder={t("zonalInCharge")}
          value={filterZonalInCharge}
          onChange={(e) => setFilterZonalInCharge(e.target.value)}
        />

        <div className="flex items-end">
          <Button
            className="btn btn-primary btn-sm"
            isLoading={getLoading}
            disabled={getLoading}
            onClick={() => getAll(filterZoneName, filterZonalInCharge)}
          >
            {t("search")}
          </Button>
        </div>
      </div>

      <div className="my-2 flex justify-end gap-4">
        <Renderer permissions={[permissions.zone.print]}>
          <Link
            to={new QSURL("/_print/zone-print")
              .append("filterZoneName", filterZoneName)
              .append("filterZonalInCharge", filterZonalInCharge)
              .get()}
          >
            <Button
              text={t("print")}
              icon={"heroicons:printer"}
              className="btn-sm bg-success-600"
              textColor="text-black"
            />
          </Link>
        </Renderer>

        <Renderer permissions={[permissions.zone.create]}>
          <Modal
            title={t("addZone")}
            label={t("addZone")}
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
                label={t("zone")}
                placeholder={t("enterZoneName")}
                type="text"
                value={zoneName}
                onChange={(e) => setZoneName(e.target.value)}
                required
              />
              <div className="my-2">
                <label className="form-label">{t("districts")}</label>
                <Select2
                  className="react-select"
                  classNamePrefix="select"
                  options={districts}
                  value={selectedDistricts}
                  onChange={setSelectedDistricts}
                  isMulti
                  placeholder={t("selectDistricts")}
                />
              </div>
              <Textinput
                label={t("zonalInCharge")}
                placeholder={t("zonalInCharge")}
                type="text"
                value={zonalInCharge}
                onChange={(e) => setZonalInCharge(e.target.value)}
              />
              <Textarea
                label={t("note")}
                placeholder={t("notePlaceholder")}
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              {success ? (
                <Alert label={success} className="alert-success my-2" />
              ) : null}
              {error ? (
                <Alert label={error} className="alert-danger my-2" />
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
          <ExportCSV data={zones} />

          <DataTable
            // Must use the name solarzied
            theme={darkMode ? "solarized" : "default"}
            title={t("manageZone")}
            columns={columns}
            // These two lines for fixed header and scroll size

            fixedHeader
            fixedHeaderScrollHeight="800px"
            data={data}
            // custom styles, imported above
            customStyles={customStyles}
            pagination
            paginationRowsPerPageOptions={[25, 50, 75, 100]}
            paginationPerPage={25}
          />
        </Card>
      )}
    </div>
  );
};

export default ZoneIndex;
