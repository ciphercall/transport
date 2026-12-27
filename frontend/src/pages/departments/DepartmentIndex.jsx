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
import DepartmentService from "@/services/DepartmentService";

// specific components
import UpdateDepartmentModal from "@/components/encaps/departments/UpdateDepartmentModal";
import DeleteDepartmentDialog from "@/components/encaps/departments/DeleteDepartmentDialog";
import DepartmentDetails from "@/components/encaps/departments/DepartmentDetails";
import UpdateDepartmentStatus from "@/components/encaps/departments/UpdateDepartmentStatus";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";

const DepartmentIndex = () => {
  const { t } = useTranslation();
  // Columns for showing data
  const COLUMNS = [
    {
      name: t("departmentPage.id"),
      selector: (row) => row?.id,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("departmentPage.departmentName"),
      selector: (row) => row?.name,
      sortable: true,
      wrap: true,
    },
    {
      name: t("departmentPage.location"),
      selector: (row) => row?.depLocation,
      sortable: true,
      wrap: true,
    },
    {
      name: t("departmentPage.description"),
      selector: (row) => row?.description,
      sortable: true,
      wrap: true,
    },
    {
      name: t("departmentPage.status"),
      selector: (row) => row?.status,
      cell: (row) => {
        //  department details
        const [details, setDetails] = useState(null);

        // Get details
        async function getOne(id) {
          try {
            const data = await new DepartmentService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }

        return (
          <Renderer
            permissions={[permissions.department.approved]}
            status={row?.status?.status}
          >
            <UpdateDepartmentStatus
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
      name: t("departmentPage.action"),
      selector: (row) => row?.action, // Action is id
      cell: (row) => {
        const [details, setDetails] = useState(null);

        const { id } = row;

        async function getOne(id) {
          try {
            const data = await new DepartmentService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }
        // EffectModal is for showing details
        return (
          <div className="flex space-x-3 rtl:space-x-reverse">
            <Renderer permissions={[permissions.department.read]}>
              <EffectModal
                tooltipText={t("departmentPage.view")}
                title={t("departmentPage.detailsTitle")}
                label={t("departmentPage.details")}
                labelClass="btn-success"
                onOpen={() => getOne(id)}
              >
                <DepartmentDetails details={details} />
              </EffectModal>
            </Renderer>
            <Renderer permissions={[permissions.department.update]}>
              <UpdateDepartmentModal
                onOpen={() => getOne(id)}
                details={details}
                onSuccess={getAll}
              />
            </Renderer>
            <Renderer permissions={[permissions.department.delete]}>
              <DeleteDepartmentDialog id={id} onSuccess={getAll} name={""} />
            </Renderer>
          </div>
        );
      },
    },
  ]?.map(item => ({ ...item, center: true }));

  const columns = COLUMNS;

  // Sector list
  const [departments, setDepartments] = useState([]);

  const [getLoading, setGetLoading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);

  //  Call init theme like this
  initTheme();

  async function getAll() {
    setGetLoading(true);
    try {
      const data = await new DepartmentService().getAll();
      setDepartments(data);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }

  // Runs once, to get data
  useEffect(() => {
    getAll();
  }, []);

  const data = useMemo(
    () =>
      departments?.map((dep) => ({
        ...dep,
        action: dep?.id,
        status: {
          id: dep?.id,
          status: dep?.status,
        },
      })),
    [departments]
  );

  // Form state
  const [name, setName] = useState("");
  const [depLocation, setDepLocation] = useState("");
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
      payload.append("name", name);
      payload.append("depLocation", depLocation);
      payload.append("description", description);
      payload.append("status", status);

      const data = await new DepartmentService().create(payload);

      const msg = t("departmentPage.created");
      setSuccess(msg);
      await getAll();
      setShowCreateModal(false);
      toast.success(msg);

      setName("");
      setDepLocation("");
      setDescription("");
      setStatus("");
    } catch (err) {
      console.log(err);
      setError(t("departmentPage.error"));
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }

  return (
    <div>
      <h4>{t("departmentPage.department")}</h4>
      <div className="flex justify-end my-2">
        <Renderer permissions={[permissions.department.create]}>
          <Modal
            title={t("departmentPage.addTitle")}
            label={t("departmentPage.add")}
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
                label={t("departmentPage.name")}
                placeholder={t("departmentPage.namePlaceholder")}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Textinput
                label={t("departmentPage.departmentLocation")}
                placeholder={t("departmentPage.locationPlaceholder")}
                type="text"
                value={depLocation}
                onChange={(e) => setDepLocation(e.target.value)}
              />
              <Textarea
                label={t("departmentPage.description")}
                placeholder={t("departmentPage.descriptionPlaceholder")}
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
                  {t("departmentPage.create")}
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
          <ExportCSV data={departments} label={t("departmentPage.export")} />

          <DataTable
            // Must use the name solarzied
            theme={darkMode ? "solarized" : "default"}
            title={t("departmentPage.title")}
            columns={columns}
            // These two lines for fixed header and scroll size

            fixedHeader
            fixedHeaderScrollHeight="800px"
            data={data}
            paginationRowsPerPageOptions={[25, 50, 100]}
              paginationPerPage={25} // Setting the initial page size to 10
            customStyles={customStyles}
            pagination
            noDataComponent={t("departmentPage.noData")}
            paginationComponentOptions={{
              rowsPerPageText: t("departmentPage.rowsPerPage"),
              rangeSeparatorText: t("departmentPage.of"),
              selectAllRowsItemText: t("departmentPage.all"),
            }}
          />
        </Card>
      )}
    </div>
  );
};
export default DepartmentIndex;
