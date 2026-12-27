import { useTranslation } from "react-i18next";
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
import Checkbox from "@/components/ui/Checkbox";
import Button from "@/components/ui/Button";
import Loading from "@/components/Loading";
import Alert from "@/components/ui/Alert";
import { toast } from "react-toastify";
import ReactSelect from "react-select";
import EffectModal from "@/components/ui/EffectModal";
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
import DesignationService from "@/services/DesignationService";
import DepartmentService from "@/services/DepartmentService";

// specific components
import DesignationDetails from "@/components/encaps/designations/DesignationDetails";
import UpdateDesignationModal from "@/components/encaps/designations/UpdateDesignationModal";
import DeleteDesignationDialog from "@/components/encaps/designations/DeleteDesignationDialog";
import UpdateDesignationStatus from "@/components/encaps/designations/UpdateDesignationStatus";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";

const DesignationIndex = () => {
  const { t } = useTranslation();
  // Columns for showing data
  const COLUMNS = [
    {
      name: t("designationPage.id"),
      selector: (row) => row?.id,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("designationPage.name"),
      selector: (row) => row?.name,
      sortable: true,
      wrap: true,
    },
    {
      name: t("designationPage.department"),
      selector: (row) => row?.department,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("designationPage.leaveColumn"),
      selector: (row) => row?.leaveCount,
      sortable: true,
      wrap: true,
    },
    {
      name: t("designationPage.description"),
      selector: (row) => row?.description,
      sortable: true,
      wrap: true,
    },
    {
      name: t("designationPage.status"),
      selector: (row) => row?.status,
      cell: (row) => {
        //  designation details
        const [details, setDetails] = useState(null);

        // Get details
        async function getOne(id) {
          try {
            const data = await new DesignationService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }

        return (
          <Renderer
            permissions={[permissions.designation.approved]}
            status={row?.status?.status}
          >
            <UpdateDesignationStatus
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
      name: t("designationPage.action"),
      selector: (row) => row?.action, // Action is id
      cell: (row) => {
        const [details, setDetails] = useState(null);

        const { id } = row;

        async function getOne(id) {
          try {
            const data = await new DesignationService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }

        // EffectModal is for showing details

        return (
          <div className="flex space-x-3 rtl:space-x-reverse">
            <Renderer permissions={[permissions.designation.read]}>
              <EffectModal
                tooltipText={t("designationPage.view")}
                title={t("designationPage.detailsTitle")}
                label={t("designationPage.details")}
                labelClass="btn-success"
                onOpen={() => getOne(id)}
              >
                <DesignationDetails details={details} />
              </EffectModal>
            </Renderer>
            <Renderer permissions={[permissions.designation.update]}>
              <UpdateDesignationModal
                onOpen={() => getOne(id)}
                details={details}
                onSuccess={getAll}
              />
            </Renderer>
            <Renderer permissions={[permissions.designation.delete]}>
              <DeleteDesignationDialog id={id} onSuccess={getAll} name={""} />
            </Renderer>
          </div>
        );
      },
    },
  ]?.map((item) => ({ ...item, center: true }));

  const columns = COLUMNS;

  // Guest list
  const [designations, setDesignations] = useState([]);

  const [getLoading, setGetLoading] = useState(false);
  const { darkMode } = useSelector((state) => state.layout);

  //  Call init theme like this
  initTheme();

  // Supplementary form states
  const [departments, setDepartments] = useState([]);

  async function getAll(filterName, department) {
    setGetLoading(true);
    try {
      const data = await new DesignationService().getAll(
        filterName,
        department
      );
      setDesignations(data);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }
  // Helper data
  async function getSupplements() {
    try {
      const depData = await new DepartmentService().getAll();

      const deps = depData?.map((dep) => ({
        label: dep?.name,
        value: dep?.id,
      }));

      setDepartments(deps);
    } catch (err) {
      console.log(err);
    }
  }

  // Runs once, to get data
  useEffect(() => {
    getAll();
    getSupplements();
  }, []);

  const data = useMemo(
    () =>
      designations?.map((deg) => ({
        ...deg,
        department: deg?.department?.name,
        action: deg?.id,
        status: {
          id: deg?.id,
          status: deg?.status,
        },
      })),
    [designations]
  );

  // Form state
  const [name, setName] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [leaveCount, setLeaveCount] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("");

  // Filtering state
  const [filterName, setFilterName] = useState("");
  const [department, setDepartment] = useState(null);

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
      payload.append("departmentId", departmentId);
      payload.append("leaveCount", leaveCount);
      payload.append("description", description);
      payload.append("status", status);

      const data = await new DesignationService().create(payload);

      const msg = t("designationPage.created");
      setSuccess(msg);
      await getAll();
      setShowCreateModal(false);
      toast.success(msg);

      setName("");
      setDepartmentId("");
      setLeaveCount("");
      setDescription("");
      setStatus("");
    } catch (err) {
      console.log(err);
      setError(t("designationPage.error"));
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }

  return (
    <div>
      <h4>{t("designationPage.searchTitle")}</h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 rounded-xl p-4  shadow-neutral-400 my-4 border-[1px] border-primary-500">
        <Textinput
          label={t("designationPage.designationName")}
          type="text"
          placeholder={t("designationPage.designationName")}
          value={filterName}
          onChange={(e) => setFilterName(e.target.value)}
        />
        <div className="z-10">
          <label className="form-label">{t("designationPage.department")}</label>
          <ReactSelect
            placeholder={t("designationPage.selectDepartment")}
            noOptionsMessage={() => t("designationPage.noOptions")}
            className="react-select"
            classNamePrefix="select"
            options={departments}
            value={department}
            onChange={setDepartment}
          />
        </div>
        <div className="flex items-end">
          <Button
            className="btn btn-primary btn-sm"
            isLoading={getLoading}
            disabled={getLoading}
            onClick={() => getAll(filterName, department?.value)}
          >
            {t("designationPage.search")}
          </Button>
        </div>
      </div>
      <div className="flex justify-end my-2">
        <Renderer permissions={[permissions.designation.create]}>
          <Modal
            title={t("designationPage.addTitle")}
            label={t("designationPage.add")}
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
                label={t("designationPage.designationName")}
                placeholder={t("designationPage.namePlaceholder")}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Select
                label={t("designationPage.department")}
                placeholder={t("designationPage.selectDepartment")}
                options={departments}
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                required
              />
              <Textinput
                label={t("designationPage.leaveDays")}
                placeholder={t("designationPage.leavePlaceholder")}
                type="text"
                value={leaveCount}
                onChange={(e) => setLeaveCount(e.target.value)}
                required
              />
              <Textarea
                label={t("designationPage.description")}
                placeholder={t("designationPage.descriptionPlaceholder")}
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              {success ? (
                <Alert label={success} className="alert-success my-2" />
              ) : null}
              {error ? (
                <Alert label={error} className="alert-danger my-2" />
              ) : null}

              <div className="flex justify-end">
                <Button
                  className="my-2 btn-primary"
                  type="submit"
                  isLoading={loading}
                >
                  {t("designationPage.create")}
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
          <ExportCSV data={designations} label={t("designationPage.export")} />

          <DataTable
            // Must use the name solarzied
            theme={darkMode ? "solarized" : "default"}
            title={t("designationPage.title")}
            columns={columns}
            // These two lines for fixed header and scroll size

            fixedHeader
            fixedHeaderScrollHeight="800px"
            data={data}
            paginationRowsPerPageOptions={[25, 50, 100]}
            paginationPerPage={25} // Setting the initial page size to 10
            customStyles={customStyles}
            pagination
            noDataComponent={t("designationPage.noData")}
            paginationComponentOptions={{
              rowsPerPageText: t("designationPage.rowsPerPage"),
              rangeSeparatorText: t("designationPage.of"),
              selectAllRowsItemText: t("designationPage.all"),
            }}
          />
        </Card>
      )}
    </div>
  );
};
export default DesignationIndex;
