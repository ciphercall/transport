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
import CategoryService from "@/services/CategoryService";

//specific
import DeleteCategoryDialog from "@/components/encaps/categories/DeleteCategoryDialog";
import CategoryDetails from "@/components/encaps/categories/CategoryDetails";
import UpdateCategoryModal from "@/components/encaps/categories/UpdateCategoryModal";
import UpdateCategoryStatus from "@/components/encaps/categories/UpdateCategoryStatus";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import CompanyService from "@/services/CompanyService";
import { useTranslation } from "react-i18next";

const CategoryIndex = () => {
  const { t } = useTranslation("translation", { keyPrefix: "categoryPage" });
  // Columns for showing data
  const COLUMNS = [
    {
      name: t("id"),
      selector: (row) => row?.id,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("categoryName"),
      selector: (row) => row?.name,
      sortable: true,
    },
    {
      name: t("prefix"),
      selector: (row) => row?.cPrefix,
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
      name: t("note"),
      selector: (row) => row?.note,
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
        //  category details
        const [details, setDetails] = useState(null);

        // Get details
        async function getOne(id) {
          try {
            const data = await new CategoryService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }

        return (
          <Renderer
            permissions={[permissions.category.approved]}
            status={row?.status?.status}
          >
            <UpdateCategoryStatus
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
            const data = await new CategoryService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }

        // EffectModal is for showing details
        return (
          <div className="flex space-x-3 rtl:space-x-reverse">
            <Renderer permissions={[permissions.category.read]}>
              <EffectModal
                title={t("categoryDetails")}
                label={t("details")}
                labelClass="btn-success"
                onOpen={() => getOne(id)}
              >
                <CategoryDetails details={details} />
              </EffectModal>
            </Renderer>
            <Renderer permissions={[permissions.category.update]}>
              <UpdateCategoryModal
                onOpen={() => getOne(id)}
                details={details}
                onSuccess={getAll}
              />
            </Renderer>
            <Renderer permissions={[permissions.category.delete]}>
              <DeleteCategoryDialog id={id} onSuccess={getAll} name={""} />
            </Renderer>
          </div>
        );
      },
    },
  ]?.map((item) => ({ ...item, center: true }));

  const columns = COLUMNS;
  const [prefixError, setPrefixError] = useState("");

  // Category list
  const [categories, setCategories] = useState([]);

  const [getLoading, setGetLoading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);

  //  Call init theme like this
  initTheme();

  // Supplementary form states
  const [companies, setCompanies] = useState([]);

  async function getAll() {
    setGetLoading(true);
    try {
      const data = await new CategoryService().getAll();
      setCategories(data);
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

  const data = useMemo(
    () =>
      categories?.map((cat) => ({
        ...cat,
        company: cat?.company?.nameEn,
        action: cat?.id,
        status: {
          id: cat?.id,
          status: cat?.status,
        },
      })),
    [categories],
  );

  // Form state
  const [name, setName] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [cPrefix, setCPrefix] = useState("");
  const [note, setNote] = useState("");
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
      payload.append("name", name);
      payload.append("companyId", companyId);
      payload.append("cPrefix", cPrefix);
      payload.append("note", note);
      payload.append("crBy", crBy);
      payload.append("appBy", appBy);
      payload.append("status", status);

      const data = await new CategoryService().create(payload);

      const msg = t("createdSuccess");
      setSuccess(msg);
      await getAll();
      setShowCreateModal(false);
      toast.success(msg);

      setName("");
      setCompanyId("");
      setCPrefix("");
      setNote("");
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
      <h4>{t("category")}</h4>
      <div className="my-2 flex justify-end">
        <Renderer permissions={[permissions.category.create]}>
          <Modal
            title={t("addCategory")}
            label={t("addCategory")}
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
                label={t("categoryName")}
                placeholder={t("enterCategoryName")}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Textinput
                label={t("categoryPrefix")}
                placeholder={t("enterCategoryPrefix")}
                type="text"
                value={cPrefix}
                onChange={(e) => {
                  const value = e.target.value;

                  if (value.length > 3) {
                    setPrefixError(t("prefixMaxError"));
                    return; // Input stop
                  }

                  setCPrefix(value);
                  setPrefixError("");
                }}
                required
              />
              {/* 🔻 error message UI */}
              {prefixError && (
                <p className="mt-1 text-sm text-red-500">{prefixError}</p>
              )}

              {/* 🔻 Backend validation error */}
              {valMsgs?.cPrefix && (
                <p className="mt-1 text-sm text-red-500">
                  {valMsgs.cPrefix[0]}
                </p>
              )}
              <Select
                label={t("company")}
                placeholder={t("selectCompany")}
                options={companies}
                value={companyId}
                onChange={(e) => setCompanyId(e.target.value)}
                required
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
          <ExportCSV data={categories} />

          <DataTable
            // Must use the name solarzied
            theme={darkMode ? "solarized" : "default"}
            title={t("manageCategory")}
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

export default CategoryIndex;
