import { useTranslation } from "react-i18next";
// General imports
import React, { useState, useMemo, useEffect } from "react";
import GlobalFilter from "../table/react-tables/GlobalFilter";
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
import { toast } from "react-toastify";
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
import UpdateUserStatusModal from "@/components/encaps/users/UpdateUserStatusModal";
import UserService from "@/services/UserService";
import DeleteUserDialog from "@/components/encaps/users/DeleteUserDialog";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import defaultVector from "../../assets/images/avatar/no-image.svg";
import EmployeeService from "@/services/EmployeeService";
import ReactSelect from "react-select";
import CategoryService from "@/services/CategoryService";
import RoleService from "@/services/RoleService";
import SectorService, { sectorLabel } from "@/services/SectorService";
import QSURL from "@/services/QSURL";

const UserImage = ({ imageUrl }) => {
  const handleImageError = (e) => {
    // Set the src to the default vector image URL
    e.target.src = defaultVector;
  };

  return (
    <div className="inline-flex items-center">
      <img
        src={imageUrl}
        className="h-8 w-8 flex-none rounded bg-slate-600 ltr:mr-3 rtl:ml-3"
        alt="User"
        onError={handleImageError}
      />
    </div>
  );
};

const SignatureImage = ({ imageUrl }) => {
  const handleImageError = (e) => {
    // Set the src to the default vector image URL
    e.target.src = defaultVector;
  };

  return (
    <div className="inline-flex items-center">
      <img
        src={imageUrl}
        className="h-8 w-8 flex-none rounded bg-slate-600 ltr:mr-3 rtl:ml-3"
        alt="Signature"
        onError={handleImageError}
      />
    </div>
  );
};

const UsersIndex = () => {
  const { t } = useTranslation();
  const COLUMNS = [
    {
      name: t("userPage.id"),
      selector: (row) => row?.id,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("userPage.name"),
      selector: (row) => row?.name,
      sortable: true,
      wrap: true,
    },
    {
      name: t("userPage.username"),
      selector: (row) => row?.username,
      sortable: true,
      wrap: true,
      width: "8.5rem",
    },
    {
      name: t("userPage.image"),
      selector: (row) => <UserImage imageUrl={row?.user?.image} />,
    },
    {
      name: t("userPage.email"),
      selector: (row) => row?.email,
      sortable: true,
      wrap: true,
    },
    {
      name: t("userPage.superAdmin"),
      selector: (row) => row?.isSuperAdmin,
      sortable: true,
      width: "8.5rem",
    },
    {
      name: t("userPage.admin"),
      selector: (row) => row?.isAdmin,
      sortable: true,
    },
    {
      name: t("userPage.banned"),
      selector: (row) => row?.isBanned,
      sortable: true,
    },
    {
      name: t("userPage.userType"),
      selector: (row) => row?.userType,
      sortable: true,
      wrap: true,
    },
    {
      name: t("userPage.employeeName"),
      selector: (row) => row?.employeeName,
      sortable: true,
      wrap: true,
      width: "8.5rem",
    },
    {
      name: t("userPage.company"),
      selector: (row) => row?.company,
      sortable: true,
      width: "8.5rem",
    },
    {
      name: t("userPage.department"),
      selector: (row) => row?.department,
      sortable: true,
      width: "8.5rem",
    },
    {
      name: t("userPage.designation"),
      selector: (row) => row?.designation,
      sortable: true,
      width: "8.5rem",
    },
    {
      name: t("userPage.sectors"),
      selector: (row) => row?.sectors,
      sortable: true,
      wrap: true,
      width: "8.5rem",
    },
    {
      name: t("userPage.categories"),
      selector: (row) => row?.categories,
      sortable: true,
      wrap: true,
      width: "8.5rem",
    },
    {
      name: t("userPage.roles"),
      selector: (row) => row?.roles,
      sortable: true,
      wrap: true,
    },
    {
      name: t("userPage.signature"),
      selector: (row) => (
        <SignatureImage imageUrl={row?.signatureImg?.signature} />
      ),
    },
    {
      name: t("userPage.ipAddress"),
      selector: (row) => row?.ipAddress,
      sortable: true,
      wrap: true,
    },
    {
      name: t("userPage.note"),
      selector: (row) => row?.note,
      sortable: true,
      wrap: true,
    },
    {
      name: t("userPage.status"),
      selector: (row) => row?.status,
      cell: (row) => {
        const { id, status } = row?.status;

        return (
          <Renderer permissions={[permissions.user.approved]}>
            <UpdateUserStatusModal
              onOpen={() => {}}
              label={!!Number(status) ? t("userPage.active") : t("userPage.inactive")}
              details={{ id, status }}
              onSuccess={getAll}
            />
          </Renderer>
        );
      },
    },
    {
      name: t("userPage.action"),
      selector: (row) => row?.action, // Action is id
      cell: (row) => {
        //const id = row.cell.value;
        const { id } = row;
        return (
          <div className="flex space-x-3 rtl:space-x-reverse">
            <Renderer permissions={[permissions.user.read]}>
              <Link to={`/user-details/${id}`}>
                <Tooltip
                  content={t("userPage.view")}
                  placement="top"
                  arrow
                  animation="shift-away"
                  theme="success"
                >
                  <button type="button" className={`action-btn bg-success-600`}>
                    <Icon icon="heroicons:eye" />
                  </button>
                </Tooltip>
              </Link>
            </Renderer>
            <Renderer permissions={[permissions?.user.update]}>
              <Link to={`/update-user/${id}`}>
                <Tooltip
                  content={t("userPage.update")}
                  placement="top"
                  arrow
                  animation="shift-away"
                  theme="warning"
                >
                  <button type="button" className={`action-btn bg-warning-600`}>
                    <Icon icon="heroicons:pencil-square" />
                  </button>
                </Tooltip>
              </Link>
            </Renderer>

            <Renderer permissions={[permissions.user.delete]}>
              <DeleteUserDialog id={id} onSuccess={getAll} name={""} />
            </Renderer>
          </div>
        );
      },
    },
  ]?.map((item) => ({ ...item, center: true }));
  const columns = COLUMNS;

  const [users, setUsers] = useState([]);

  const [getLoading, setGetLoading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);

  //  Call init theme like this
  initTheme();

  //option state
  // Options states
  const [roles, setRoles] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [categories, setCategories] = useState([]);

  const [selectedRoles, setSelectedRoles] = useState([]);
  const [selectedSectors, setSelectedSectors] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedCategories, setSelectedCategories] = useState([]);
  // Filtering state
  const [filterUserName, setFilterUserName] = useState("");
  const [filterEmail, setFilterEmail] = useState("");
  const [filterEmployee, setFilterEmployee] = useState(null);

  // UX state, for alerts and others
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);

  async function getAll(filterUserName, filterEmail, filterEmployee) {
    setGetLoading(true);
    try {
      const list = await new UserService().getAll(
        filterUserName,
        filterEmail,
        filterEmployee,
      );
      setUsers(list);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }

  async function getSupplements() {
    try {
      const sectorsList = await new SectorService().options();
      const rolesList = await new RoleService().options();
      const empData = await new EmployeeService().getSalesEmpList();
      const categoryList = await new CategoryService().options();

      // console.log("sectors:", sectorsList);
      // console.log('roles:', rolesList);

      const emps = empData?.map((emp) => ({
        label: `${emp?.employeeName}`,
        value: emp?.employeeId,
      }));

      setEmployees(emps);
      setRoles(rolesList);
      setSectors(sectorsList);
      setCategories(categoryList);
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
      users?.map((user) => ({
        id: user?.id,
        name: user?.name,
        username: user?.username,
        email: user?.email,
        isSuperAdmin: !!Number(user?.isSuperAdmin) ? t("userPage.yes") : t("userPage.no"),
        isAdmin: !!Number(user?.isAdmin) ? t("userPage.yes") : t("userPage.no"),
        isBanned: !!Number(user?.isBanned) ? t("userPage.yes") : t("userPage.no"),
        userType: user?.employeeId ? t("userPage.employee") : t("userPage.systemAdministrator"),
        employeeName: user?.employeeName || t("userPage.na"),
        company: user?.employee?.company?.name || t("userPage.na"),
        department: user?.employee?.department?.name || t("userPage.na"),
        designation: user?.employee?.designation?.name || t("userPage.na"),
        // `Name (code)` per sector — sectorCode is read-only (HRM sync).
        sectors:
          user?.sectors
            ?.map((sector) => sectorLabel(sector))
            .filter(Boolean)
            .join(", ") || t("userPage.na"),
        categories:
          user?.categories?.map((category) => category?.name).join(", ") ||
          t("userPage.na"),
        roles: user?.roles?.map((role) => role?.roleName).join(", ") || t("userPage.na"),
        user: {
          image: user?.image,
        },
        signatureImg: {
          signature: user?.signature,
        },
        ipAddress: user?.ipAddress,
        note: user?.note,
        status: {
          id: user?.id,
          status: user?.status,
        },
        action: user?.id,
      })),
    [users, t],
  );

  return (
    <div>
      <h4>{t("userPage.searchTitle")}</h4>
      <div className="my-4 grid grid-cols-1 gap-2 rounded-xl border-[1px] border-primary-500 p-4 shadow-neutral-400 md:grid-cols-3">
        <Textinput
          label={t("userPage.userName")}
          type="text"
          placeholder={t("userPage.userName")}
          value={filterUserName}
          onChange={(e) => setFilterUserName(e.target.value)}
        />
        <Textinput
          label={t("userPage.email")}
          type="text"
          placeholder={t("userPage.email")}
          value={filterEmail}
          onChange={(e) => setFilterEmail(e.target.value)}
        />
        <div>
          <label className="form-label">{t("userPage.employee")}</label>
          <ReactSelect
            className="react-select"
            classNamePrefix="select"
            placeholder={t("userPage.selectEmployee")}
            noOptionsMessage={() => t("userPage.noOptions")}
            options={employees}
            value={filterEmployee}
            onChange={setFilterEmployee}
          />
        </div>
        <div className="flex items-end">
          <Button
            className="btn btn-primary btn-sm"
            isLoading={getLoading}
            disabled={getLoading}
            onClick={() =>
              getAll(filterUserName, filterEmail, filterEmployee?.value)
            }
          >
            {t("userPage.search")}
          </Button>
        </div>
      </div>
      <div className="my-2 flex justify-end gap-4">
        <Renderer permissions={[permissions.user.print]}>
          {/* <Link to='/_print/userprint'>
            <Button
              text={'print'}
              icon={'heroicons:printer'}
              className='bg-success-600 btn-sm'
              textColor='text-black'
            />
          </Link> */}
          <Link
            to={new QSURL("/_print/userprint")
              .append("filterUserName", filterUserName)
              .append("filterEmail", filterEmail)
              .append("filterEmployee", filterEmployee?.value)
              .get()}
          >
            <Button
              text={t("userPage.print")}
              icon={"heroicons:printer"}
              className="btn-sm bg-success-600"
              textColor="text-black"
            />
          </Link>
        </Renderer>
        <Renderer permissions={[permissions.user.create]}>
          <Link to="/create-user">
            <Button
              text={t("userPage.add")}
              icon={"heroicons:plus"}
              className="btn-sm bg-primary-500"
            />
          </Link>
        </Renderer>
      </div>
      {getLoading ? (
        <Loading />
      ) : (
        <Card>
          <ExportCSV data={users} label={t("userPage.export")} />

          <DataTable
            // Must use the name solarzied
            theme={darkMode ? "solarized" : "default"}
            title={t("userPage.title")}
            noDataComponent={t("userPage.noData")}
            paginationComponentOptions={{
              rowsPerPageText: t("userPage.rowsPerPage"),
              rangeSeparatorText: t("userPage.rangeSeparator"),
              selectAllRowsItemText: t("userPage.all"),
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

export default UsersIndex;
