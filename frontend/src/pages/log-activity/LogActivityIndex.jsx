import { useTranslation } from "react-i18next";
// General imports
import React, { useState, useMemo, useEffect, Suspense } from "react";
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
import ReactSelect from "react-select";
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
import LogActivityService from "@/services/LogActivityService";

// specific components
import { Link } from "react-router-dom";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import UserService from "@/services/UserService";
import { setUser } from "@/store/api/auth/authSlice";
import DeleteLogActivity from "@/components/encaps/log-activity/DeleteLogActivity";
//import dayjs from 'dayjs';
import QSURL from "@/services/QSURL";

const LogActivityIndex = () => {
  const { t } = useTranslation();
  // Columns for showing data
  const COLUMNS = [
    {
      name: t("logActivityPage.id"),
      selector: (row) => row?.id,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("logActivityPage.userId"),
      selector: (row) => row?.user_id,
      sortable: true,
      width: "5rem",
    },
    {
      name: t("logActivityPage.userName"),
      selector: (row) => row?.user_name,
      sortable: true,
      width: "8rem",
    },
    {
      name: t("logActivityPage.subject"),
      selector: (row) => row?.subject,
      sortable: true,
      width: "9rem",
    },
    {
      name: t("logActivityPage.url"),
      selector: (row) => row?.url,
      sortable: true,
      width: "10rem",
      wrap: true,
    },
    {
      name: t("logActivityPage.method"),
      selector: (row) => row?.method,
      sortable: true,
      width: "7rem",
    },
    {
      name: t("logActivityPage.ip"),
      selector: (row) => row?.ip,
      sortable: true,
      width: "7rem",
    },
    {
      name: t("logActivityPage.agent"),
      selector: (row) => row?.agent,
      sortable: true,
      width: "10rem",
      wrap: true,
    },
    {
      name: t("logActivityPage.latitude"),
      selector: (row) => row?.latitude,
      sortable: true,
      width: "10rem",
      wrap: true,
    },
    {
      name: t("logActivityPage.longitude"),
      selector: (row) => row?.longitude,
      sortable: true,
      width: "10rem",
      wrap: true,
    },
    {
      name: t("logActivityPage.createdAt"),
      selector: (row) => row?.created_at,
      sortable: true,
    },
    {
      name: t("logActivityPage.updatedAt"),
      selector: (row) => row?.updated_at,
      sortable: true,
    },
  ]?.map((item) => ({ ...item, center: true }));
  const columns = COLUMNS;

  // log-activity list
  const [logactivities, setLogActivities] = useState([]);
  const [getLoading, setGetLoading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);

  //  Call init theme like this
  initTheme();

  // Supplementary state vars
  const [users, setUsers] = useState([]);

  async function getSupp() {
    try {
      const userOpts = await new UserService().options();
      setUsers(userOpts);
    } catch (err) {
      console.log(err);
    }
  }

  async function getAll(filterUserId, filterUserName) {
    setGetLoading(true);
    try {
      const data = await new LogActivityService().getAll(
        filterUserId,
        filterUserName,
      );
      setLogActivities(data);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }

  // Runs once, to get data
  useEffect(() => {
    getAll();
    getSupp();
  }, []);

  const deleteAllLogActivities = async () => {
    try {
      const res = await new LogActivityService().deleteAll();
      if (res.message === "All Log Activity Deleted Successfully!") {
        toast.success(t("logActivityPage.deleteSuccess"));
        getAll();
      }
    } catch (error) {
      toast.error(t("logActivityPage.deleteError"));
      console.error(error);
    }
  };

  const data = useMemo(
    () =>
      logactivities?.map((logact) => ({
        ...logact,
        user: logact?.user?.name,
        // action: act?.id,
        // status: {
        //   id: act?.id,
        //   status: act?.status,
        // },
      })),
    [logactivities],
  );

  // Filter states
  const [user, setUser] = useState(null);
  const [filterUserId, setFilterUserId] = useState("");
  const [filterUserName, setFilterUserName] = useState("");
  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);

  // UX state, for alerts and others
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});

  // For the delete dialog
  const [delOpen, setDelOpen] = useState(false);

  return (
    <div>
      <h4>{t("logActivityPage.searchTitle")}</h4>
      {/* TODO put filter here with user_id, user_name, module_name,*/}
      <div className="my-4 grid grid-cols-1 gap-2 rounded-xl border-[1px] border-primary-500 p-4 shadow-neutral-400 md:grid-cols-3">
        <div className="my-2">
          <label className="form-label">{t("logActivityPage.user")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            options={users}
            placeholder={t("logActivityPage.selectUser")}
            noOptionsMessage={() => t("logActivityPage.noOptions")}
            value={user}
            onChange={setUser}
          />
        </div>

        <div></div>
        <div></div>

        <div className="flex items-end">
          <Button
            className="btn btn-primary btn-sm"
            isLoading={getLoading}
            disabled={getLoading}
            onClick={() => getAll(user?.value, user?.label)}
          >
            {t("logActivityPage.search")}
          </Button>
        </div>
      </div>
      <div className="my-2 flex justify-end gap-4">
        <Renderer permissions={[permissions.logActivity.print]}>
          <Link
            to={new QSURL("/_print/logaprint")
              .append("user", user?.value)
              .get()}
          >
            <Button
              text={t("logActivityPage.print")}
              icon={"heroicons:printer"}
              className="btn-sm bg-success-600"
              textColor="text-black"
            />
          </Link>
        </Renderer>
        <Renderer permissions={[permissions.logActivity.delete]}>
          <DeleteLogActivity
            open={delOpen}
            setOpen={setDelOpen}
            title={t("logActivityPage.deleteTitle")}
            label={t("logActivityPage.deleteTitle")}
            onConfirm={deleteAllLogActivities}
            message={t("logActivityPage.deleteMessage")}
          />
        </Renderer>
      </div>

      {getLoading ? (
        <Loading />
      ) : (
        <Card>
          <ExportCSV data={logactivities} label={t("logActivityPage.export")} />

          <DataTable
            // Must use the name solarzied
            theme={darkMode ? "solarized" : "default"}
            title={t("logActivityPage.title")}
            noDataComponent={t("logActivityPage.noData")}
            paginationComponentOptions={{
              rowsPerPageText: t("logActivityPage.rowsPerPage"),
              rangeSeparatorText: t("logActivityPage.rangeSeparator"),
              selectAllRowsItemText: t("logActivityPage.selectAllRows"),
            }}
            columns={columns}
            // These two lines for fixed header and scroll size
            paginationRowsPerPageOptions={[30, 50, 100]}
            paginationPerPage={30}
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
export default LogActivityIndex;
