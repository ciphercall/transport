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
import SubCategoryService from "@/services/SubCategoryService";
import ChildCategoryService from "@/services/ChildCategoryService";

// specific components
import ChildCategoryDetails from "@/components/encaps/child-categories/ChildCategoryDetails";
import UpdateChildCategoryModal from "@/components/encaps/child-categories/UpdateChildCategoryModal";
import DeleteChildCategoryDialog from "@/components/encaps/child-categories/DeleteChildCategoryDialog";
import UpdateChildCategoryStatus from "@/components/encaps/child-categories/UpdateChildCategoryStatus";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import { useTranslation } from "react-i18next";

const ChildCategoryIndex = () => {
  const { t } = useTranslation("translation", {
    keyPrefix: "childCategoryPage",
  });
  // Columns for showing data
  const COLUMNS = [
    {
      name: t("id"),
      selector: (row) => row?.id,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("childCategoryName"),
      selector: (row) => row?.childCategoryName,
      sortable: true,
      wrap: true,
    },
    {
      name: t("prefix"),
      selector: (row) => row?.chPrefix,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("subCategory"),
      selector: (row) => row?.subCategory,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("description"),
      selector: (row) => row?.description,
      sortable: true,
      wrap: true,
    },
    {
      name: t("authBy"),
      cell: (row) => (
        <div>
          <span className="text-purple-700 dark:text-purple-400">
            C: {row?.crBy}
          </span>
          <br />
          <span className="text-green-700 dark:text-green-400">
            A: {row?.appBy}
          </span>
        </div>
      ),
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("status"),
      selector: (row) => row?.status,
      cell: (row) => {
        //  child category details
        const [details, setDetails] = useState(null);

        // Get details
        async function getOne(id) {
          try {
            const data = await new ChildCategoryService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }

        return (
          <Renderer
            permissions={[permissions.childCategory.approved]}
            status={row?.status?.status}
          >
            <UpdateChildCategoryStatus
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
            const data = await new ChildCategoryService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }

        // EffectModal is for showing details

        return (
          <div className="flex space-x-3 rtl:space-x-reverse">
            <Renderer permissions={[permissions.childCategory.read]}>
              <EffectModal
                title={t("childCategoryDetails")}
                label={t("details")}
                labelClass="btn-success"
                onOpen={() => getOne(id)}
              >
                <ChildCategoryDetails details={details} />
              </EffectModal>
            </Renderer>
            <Renderer permissions={[permissions.childCategory.update]}>
              <UpdateChildCategoryModal
                onOpen={() => getOne(id)}
                details={details}
                onSuccess={getAll}
              />
            </Renderer>
            <Renderer permissions={[permissions.childCategory.delete]}>
              <DeleteChildCategoryDialog id={id} onSuccess={getAll} name={""} />
            </Renderer>
          </div>
        );
      },
    },
  ]?.map((item) => ({ ...item, center: true }));

  const columns = COLUMNS;
  const [prefixError, setPrefixError] = useState("");

  // childCategory list
  const [childcategories, setChildCategories] = useState([]);

  const [getLoading, setGetLoading] = useState(false);
  const { darkMode } = useSelector((state) => state.layout);

  //  Call init theme like this
  initTheme();

  // Supplementary form states
  const [subcategories, setSubCategories] = useState([]);

  async function getAll() {
    setGetLoading(true);
    try {
      const data = await new ChildCategoryService().getAll();
      setChildCategories(data);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }
  // Helper data
  async function getSupplements() {
    try {
      // const subData = await new SubCategoryService().getAll();
      const subData = await new SubCategoryService().getSubActiveList();

      const subs = subData?.map((sub) => ({
        // label: `${sub?.subCategoryName} (${sub?.category?.name})`,
        label: `${sub?.subCategoryName} (${sub?.name})`,
        value: sub?.id,
      }));

      setSubCategories(subs);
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
      childcategories?.map((chi) => ({
        ...chi,
        //subCategory: chi?.subCategory?.subCategoryName,
        subCategory: `${chi?.subCategory?.subCategoryName} (${
          chi?.subCategory?.name || ""
        })`,

        action: chi?.id,
        status: {
          id: chi?.id,
          status: chi?.status,
        },
      })),
    [childcategories],
  );

  // Form state
  const [childCategoryName, setChildCategoryName] = useState("");
  const [subCategoryId, setSubCategoryId] = useState("");
  const [chPrefix, setChPrefix] = useState("");
  const [description, setDescription] = useState("");
  const [crBy, setCrBy] = useState("");
  const [appBy, setAppBy] = useState("");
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
      payload.append("childCategoryName", childCategoryName);
      payload.append("subCategoryId", subCategoryId);
      payload.append("chPrefix", chPrefix);
      payload.append("description", description);
      payload.append("crBy", crBy);
      payload.append("appBy", appBy);
      payload.append("status", status);

      const data = await new ChildCategoryService().create(payload);

      const msg = t("createdSuccess");
      setSuccess(msg);
      await getAll();
      setShowCreateModal(false);
      toast.success(msg);

      setChildCategoryName("");
      setSubCategoryId("");
      setChPrefix("");
      setDescription("");
      setCrBy("");
      setAppBy("");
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
      <h4>{t("childCategory")}</h4>
      <div className="my-2 flex justify-end">
        <Renderer permissions={[permissions.childCategory.create]}>
          <Modal
            title={t("addChildCategory")}
            label={t("addChildCategory")}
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
                label={t("childCategoryName")}
                placeholder={t("enterChildCategoryName")}
                type="text"
                value={childCategoryName}
                onChange={(e) => setChildCategoryName(e.target.value)}
                required
              />
              <Textinput
                label={t("childCategoryPrefix")}
                placeholder={t("enterChildCategoryPrefix")}
                type="text"
                value={chPrefix}
                onChange={(e) => {
                  const value = e.target.value;

                  if (value.length > 3) {
                    setPrefixError(t("prefixMaxError"));
                    return; // Input stop
                  }

                  setChPrefix(value);
                  setPrefixError("");
                }}
                required
              />
              {/* 🔻 error message UI */}
              {prefixError && (
                <p className="mt-1 text-sm text-red-500">{prefixError}</p>
              )}

              {/* 🔻 Backend validation error */}
              {valMsgs?.sPrefix && (
                <p className="mt-1 text-sm text-red-500">
                  {valMsgs.sPrefix[0]}
                </p>
              )}
              <Select
                label={t("subCategory")}
                placeholder={t("selectSubCategory")}
                options={subcategories}
                value={subCategoryId}
                onChange={(e) => setSubCategoryId(e.target.value)}
                required
              />
              <Textarea
                label={t("description")}
                placeholder={t("descriptionPlaceholder")}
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
          <ExportCSV data={childcategories} />

          <DataTable
            // Must use the name solarzied
            theme={darkMode ? "solarized" : "default"}
            title={t("manageChildCategory")}
            columns={columns}
            // These two lines for fixed header and scroll size

            fixedHeader
            fixedHeaderScrollHeight="800px"
            data={data}
            paginationRowsPerPageOptions={[25, 50, 100]}
            paginationPerPage={25} // Setting the initial page size to 10
            customStyles={customStyles}
            pagination
          />
        </Card>
      )}
    </div>
  );
};
export default ChildCategoryIndex;
