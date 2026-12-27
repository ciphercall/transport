// General imports
import React, { useState, useMemo, useEffect } from "react";
import Card from "@/components/ui/Card";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import Textarea from "@/components/ui/Textarea";
import Textinput from "@/components/ui/Textinput";
import Checkbox from "@/components/ui/Checkbox";
import Button from "@/components/ui/Button";
import Loading from "@/components/Loading";
import Alert from "@/components/ui/Alert";
import Select from "@/components/ui/Select";
import { toast } from "react-toastify";
import EffectModal from "@/components/ui/EffectModal";

// New data table
import DataTable from "react-data-table-component";

// Services
import SectorService, {
  sectorCodeDisplay,
  sectorCodeOf,
  sectorLabel,
} from "@/services/SectorService";

// specific components
import UpdateSectorModal from "@/components/encaps/sectors/UpdateSectorModal";
import DeleteSectorDialog from "@/components/encaps/sectors/DeleteSectorDialog";
import SectorDetails from "@/components/encaps/sectors/SectorDetails";
import UpdateSectorStatus from "@/components/encaps/sectors/UpdateSectorStatus";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import { useSelector } from "react-redux";
// For custom dark theme
import initTheme from "@/components/ui/data-table-component/CustomTheme";
//  for CSV
import ExportCSV from "@/components/ui/data-table-component/ExportCSV";
// for custom styles
import customStyles from "@/components/ui/data-table-component/CustomStyles";
import CompanyService from "@/services/CompanyService";
import { useTranslation } from "react-i18next";

const SectorIndex = () => {
  const { t } = useTranslation("translation", { keyPrefix: "sectorPage" });
  const localizedType = (value) => {
    const keys = {
      Chicks: "chicks",
      Feed: "feed",
      Egg: "egg",
      "Live Bird": "liveBird",
      "Cull Bird": "cullBird",
      Fertilizer: "fertilizer",
      "Feed And Chicks": "feedAndChicks",
      Vehicle: "vehicle",
      Main: "mainStore",
      Sub: "subStore",
    };
    return keys[value] ? t(keys[value]) : value || "-";
  };
  const isEnabled = (value) =>
    value === true || value === 1 || value === "1" || value === "true";
  // Columns for showing data
  const COLUMNS = [
    {
      name: t("id"),
      selector: (row) => row?.id,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("company"),
      selector: (row) => row?.company,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("sectorName"),
      selector: (row) => row?.name,
      sortable: true,
      wrap: true,
      width: "8.5rem",
    },
    {
      // Read-only code assigned by HRM / the sector sync — never editable here.
      name: t("code", { defaultValue: "Code" }),
      selector: (row) => sectorCodeOf(row),
      sortable: true,
      width: "6rem",
      cell: (row) => (
        <span className="font-mono text-xs">{sectorCodeDisplay(row)}</span>
      ),
    },
    {
      name: t("isFarm"),
      selector: (row) => row?.isFarm,
      sortable: true,
      cell: (row) => (
        <span>{!!parseInt(row?.isFarm) ? t("farm") : t("notFarm")}</span>
      ),
    },
    {
      name: t("salesPoint"),
      selector: (row) => row?.isSalesPoint,
      sortable: true,
      width: "8.5rem",
      cell: (row) => (
        <span>
          {!!parseInt(row?.isSalesPoint)
            ? t("salesPoint")
            : t("notSalesPoint")}
        </span>
      ),
    },

    // {
    //   name: "SalesPoint Type",
    //   selector: (row) => row?.sectorType || "N/A",
    //   sortable: true,
    //   wrap: true,
    //   width: "10.5rem",
    // },

    {
      name: t("type"),
      cell: (row) => (
        <div>
          <span className="">{t("store")}: {localizedType(row?.storeType)}</span>
          <br />
          <span className="">{t("salesPoint")}: {localizedType(row?.sectorType)}</span>
          <br />
          <span className="">
            {t("isMainInventory")}: {isEnabled(row?.isMainInventory)
              ? t("mainInventory")
              : t("notMainInventory")}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "11rem",
    },
    {
      name: t("salesPointName"),
      selector: (row) => row?.salesPointName,
      sortable: true,
      wrap: true,
      width: "10.5rem",
    },
    {
      name: t("depotCosts"),
      cell: (row) => (
        <div>
          <span className="text-green-700 dark:text-green-400">
            {t("feed")}: {row?.feedDepotCost || t("notAvailable")}
          </span>
          <br />
          <span className="text-blue-700 dark:text-blue-400">
            {t("chicks")}: {row?.chicksDepotCost || t("notAvailable")}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("inchargeInfo"),
      cell: (row) => (
        <div>
          <span className="text-green-700 dark:text-green-400">
            {t("name")}: {row?.inchargeName || t("notAvailable")}
          </span>
          <br />
          <span className="text-blue-700 dark:text-blue-400">
            {t("phone")}: {row?.inchargePhone || t("notAvailable")}
          </span>
          <br />
          <span className="text-purple-700 dark:text-purple-400">
            {t("address")}: {row?.inchargeAddress || t("notAvailable")}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("description"),
      selector: (row) => row?.description,
      sortable: true,
      wrap: true,
      width: "8.5rem",
    },
    {
      name: t("status"),
      selector: (row) => row?.status,
      cell: (row) => {
        //  Sector details
        const [details, setDetails] = useState(null);

        // Get details
        async function getOne(id) {
          try {
            const data = await new SectorService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }

        return (
          <Renderer
            permissions={[permissions.sector.approved]}
            status={row?.status?.status}
          >
            <UpdateSectorStatus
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
            const data = await new SectorService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }
        // EffectModal is for showing details
        return (
          <div className="flex space-x-3 rtl:space-x-reverse">
            <Renderer permissions={[permissions.sector.read]}>
              <EffectModal
                title={t("salesPointDetails")}
                label={t("details")}
                className="max-w-4xl"
                labelClass="btn-success"
                onOpen={() => getOne(id)}
              >
                <SectorDetails details={details} />
              </EffectModal>
            </Renderer>
            <Renderer permissions={[permissions.sector.update]}>
              <UpdateSectorModal
                onOpen={() => getOne(id)}
                details={details}
                onSuccess={getAll}
              />
            </Renderer>
            <Renderer permissions={[permissions.sector.delete]}>
              <DeleteSectorDialog
                id={id}
                onSuccess={getAll}
                name={sectorLabel(row)}
                code={sectorCodeOf(row)}
              />
            </Renderer>
          </div>
        );
      },
    },
  ]?.map((item) => ({ ...item, center: true }));

  const columns = COLUMNS;

  // Sector list
  const [sectors, setSectors] = useState([]);

  const [getLoading, setGetLoading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);

  //  Call init theme like this
  initTheme();

  // Supplementary form states
  const [companies, setCompanies] = useState([]);

  const data = useMemo(
    () =>
      sectors?.map((sec) => ({
        ...sec,
        company: sec?.company?.nameEn,
        action: sec?.id,
        sectorCode: sectorCodeOf(sec),
        status: {
          id: sec?.id,
          status: sec?.status,
        },
      })),
    [sectors],
  );

  // Client side search — the sector code (read-only, HRM assigned) is part of
  // the haystack so `1002` finds the sector just like its name does.
  const [search, setSearch] = useState("");

  const filteredData = useMemo(() => {
    const term = String(search || "").trim().toLowerCase();

    if (!term) {
      return data;
    }

    return data.filter((row) => {
      const haystack = [
        row?.name,
        row?.salesPointName,
        row?.company,
        row?.sectorType,
        row?.storeType,
        row?.inchargeName,
        row?.description,
        sectorCodeOf(row),
      ]
        .filter((value) => value !== null && value !== undefined && value !== "")
        .join(" ")
        .toLowerCase();

      return haystack.includes(term);
    });
  }, [data, search]);

  // Explicit, friendly columns for the CSV export (no nested objects/ids).
  const csvColumns = useMemo(
    () => [
      { key: "id", label: t("id") },
      { key: "sectorCode", label: t("code", { defaultValue: "Code" }), value: (row) => sectorCodeOf(row) },
      { key: "company", label: t("company") },
      { key: "name", label: t("sectorName") },
      { key: "salesPointName", label: t("salesPointName") },
      { key: "sectorType", label: t("salesPointType") },
      { key: "storeType", label: t("storeType") },
      {
        key: "isFarm",
        label: t("isFarm"),
        value: (row) => (!!parseInt(row?.isFarm) ? t("farm") : t("notFarm")),
      },
      {
        key: "isSalesPoint",
        label: t("salesPoint"),
        value: (row) =>
          !!parseInt(row?.isSalesPoint) ? t("salesPoint") : t("notSalesPoint"),
      },
      {
        key: "isMainInventory",
        label: t("isMainInventory"),
        value: (row) =>
          isEnabled(row?.isMainInventory)
            ? t("mainInventory")
            : t("notMainInventory"),
      },
      { key: "feedDepotCost", label: t("feedDepotCost") },
      { key: "chicksDepotCost", label: t("chicksDepotCost") },
      { key: "inchargeName", label: t("inchargeName") },
      { key: "inchargePhone", label: t("inchargePhone") },
      { key: "inchargeAddress", label: t("inchargeAddress") },
      { key: "description", label: t("description") },
    ],
    [t],
  );

  // Form state
  const [companyId, setCompanyId] = useState("");
  const [name, setName] = useState("");
  const [isFarm, setIsFarm] = useState(false);
  const [isSalesPoint, setIsSalesPoint] = useState(false);
  const [salesPointName, setSalesPointName] = useState("");
  const [feedDepotCost, setFeedDepotCost] = useState("");
  const [chicksDepotCost, setChicksDepotCost] = useState("");
  const [sectorType, setSectorType] = useState("");
  const [inchargeName, setInchargeName] = useState("");
  const [inchargePhone, setInchargePhone] = useState("");
  const [inchargeAddress, setInchargeAddress] = useState("");
  const [storeType, setStoreType] = useState("");
  const [isMainInventory, setIsMainInventory] = useState(false);
  const [description, setDescription] = useState("");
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
      payload.append("companyId", companyId);
      payload.append("name", name);
      payload.append("isFarm", isFarm ? 1 : 0);
      payload.append("isSalesPoint", isSalesPoint ? 1 : 0);
      payload.append("salesPointName", salesPointName);
      payload.append("feedDepotCost", feedDepotCost);
      payload.append("chicksDepotCost", chicksDepotCost);
      payload.append("sectorType", sectorType);
      payload.append("inchargeName", inchargeName);
      payload.append("inchargePhone", inchargePhone);
      payload.append("inchargeAddress", inchargeAddress);
      payload.append("storeType", storeType);
      payload.append("isMainInventory", isMainInventory ? "true" : "false");
      payload.append("description", description);
      payload.append("status", status);

      const data = await new SectorService().create(payload);

      const msg = t("createdSuccess");
      setSuccess(msg);
      await getAll();
      setShowCreateModal(false);
      toast.success(msg);

      setCompanyId("");
      setName("");
      setIsFarm(false);
      setIsSalesPoint(false);
      setSalesPointName("");
      setFeedDepotCost("");
      setChicksDepotCost("");
      setSectorType("");
      setInchargeName("");
      setInchargePhone("");
      setInchargeAddress("");
      setStoreType("");
      setIsMainInventory(false);
      setDescription("");
      setStatus("");
    } catch (err) {
      console.log(err);
      setError(t("somethingWentWrong"));
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }

  async function getAll() {
    setGetLoading(true);
    try {
      const data = await new SectorService().getAll();
      setSectors(data);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }

  // Helper data
  async function getSupplements() {
    try {
      const comData = await new CompanyService().getAll();

      const coms = comData?.map((com) => ({
        label: com?.nameEn,
        value: com?.id,
      }));

      setCompanies(coms);
    } catch (err) {
      console.log(err);
    }
  }
  // Runs once, to get data
  useEffect(() => {
    getAll();
    getSupplements();
  }, []);

  return (
    <div>
      <h4>{t("salesPoint")}</h4>
      <div className="center my-2 flex justify-end">
        <Renderer permissions={[permissions.sector.create]}>
          <Modal
            title={t("addSector")}
            label={t("add")}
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Select
                    label={t("company")}
                    placeholder={t("selectCompany")}
                    options={companies}
                    value={companyId}
                    onChange={(e) => setCompanyId(e.target.value)}
                  />
                </div>
                <div>
                  <Textinput
                    label={t("name")}
                    placeholder={t("enterName")}
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  {/* Read-only: HRM assigns the code and the sync fills it in. */}
                  <Textinput
                    label={t("code", { defaultValue: "Code" })}
                    placeholder={t("autoAssigned", {
                      defaultValue: "Auto-assigned after HRM sync",
                    })}
                    type="text"
                    value=""
                    disabled
                    readonly
                  />
                  <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                    {t("autoAssigned", {
                      defaultValue: "Auto-assigned by HRM sync",
                    })}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <Checkbox
                    label={t("isFarm")}
                    type="checkbox"
                    value={isFarm}
                    onChange={() => setIsFarm(!isFarm)}
                    activeClass="outline-1 outline-primary-500 bg-primary-500"
                  />
                </div>
                <div>
                  <Checkbox
                    label={t("isSalesPoint")}
                    type="checkbox"
                    value={isSalesPoint}
                    onChange={() => setIsSalesPoint(!isSalesPoint)}
                    activeClass="outline-1 outline-primary-500 bg-primary-500"
                  />
                </div>
                <div>
                  <Checkbox
                    label={t("isMainInventory")}
                    type="checkbox"
                    value={isMainInventory}
                    onChange={() => setIsMainInventory(!isMainInventory)}
                    activeClass="outline-1 outline-primary-500 bg-primary-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <div>
                  <Textinput
                    label={t("salesPointName")}
                    placeholder={t("enterName")}
                    type="text"
                    value={salesPointName}
                    onChange={(e) => setSalesPointName(e.target.value)}
                  />
                </div>
                <div>
                  <Select
                    label={t("salesPointType")}
                    placeholder={t("selectSalesPointType")}
                    options={[
                      {
                        label: t("chicks"),
                        value: "Chicks",
                      },
                      { label: t("feed"), value: "Feed" },
                      { label: t("egg"), value: "Egg" },
                      {
                        label: t("liveBird"),
                        value: "Live Bird",
                      },
                      {
                        label: t("cullBird"),
                        value: "Cull Bird",
                      },
                      {
                        label: t("fertilizer"),
                        value: "Fertilizer",
                      },
                      {
                        label: t("feedAndChicks"),
                        value: "Feed And Chicks",
                      },
                      {
                        label: t("vehicle"),
                        value: "Vehicle",
                      },
                    ]}
                    value={sectorType}
                    onChange={(e) => setSectorType(e.target.value)}
                  />
                </div>
                <div>
                  <Select
                    label={t("storeType")}
                    placeholder={t("selectStoreType")}
                    options={[
                      { label: t("mainStore"), value: "Main" },
                      { label: t("subStore"), value: "Sub" },
                    ]}
                    value={storeType}
                    onChange={(e) => setStoreType(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Textinput
                    label={t("feedDepotCost")}
                    placeholder={t("enterFeedDepotCost")}
                    type="text"
                    value={feedDepotCost}
                    onChange={(e) => setFeedDepotCost(e.target.value)}
                  />
                </div>
                <div>
                  <Textinput
                    label={t("chicksDepotCost")}
                    placeholder={t("enterChicksDepotCost")}
                    type="text"
                    value={chicksDepotCost}
                    onChange={(e) => setChicksDepotCost(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-2">
                <div>
                  <Textinput
                    label={t("inchargeName")}
                    placeholder={t("enterInchargeName")}
                    type="text"
                    value={inchargeName}
                    onChange={(e) => setInchargeName(e.target.value)}
                  />
                </div>
                <div>
                  <Textinput
                    label={t("inchargePhone")}
                    placeholder={t("enterInchargePhone")}
                    type="number"
                    value={inchargePhone}
                    onChange={(e) => setInchargePhone(e.target.value)}
                  />
                </div>
                <div>
                  <Textarea
                    label={t("inchargeAddress")}
                    placeholder={t("enterAddress")}
                    type="text"
                    value={inchargeAddress}
                    onChange={(e) => setInchargeAddress(e.target.value)}
                  />
                </div>
                <div>
                  <Textarea
                    label={t("description")}
                    placeholder={t("enterDescription")}
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </div>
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
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="w-full max-w-xs">
              <Textinput
                type="text"
                label={t("search", { defaultValue: "Search" })}
                placeholder={t("searchPlaceholder", {
                  defaultValue: "Name or code…",
                })}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <ExportCSV
              data={filteredData}
              columns={csvColumns}
              filename="sectors"
              label={t("export")}
            />
          </div>

          <DataTable
            // Must use the name solarzied
            theme={darkMode ? "solarized" : "default"}
            title={t("manageSalesPoints")}
            columns={columns}
            // These two lines for fixed header and scroll size

            fixedHeader
            fixedHeaderScrollHeight="800px"
            data={filteredData}
            // custom styles, imported above
            customStyles={customStyles}
            pagination
          />
        </Card>
      )}
    </div>
  );
};
export default SectorIndex;
