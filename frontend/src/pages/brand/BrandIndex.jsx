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

//specific
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";
import BrandService from "@/services/BrandService";

const BrandIndex = () => {
  const { t } = useTranslation("translation", { keyPrefix: "brandPage" });

  // Columns for showing data
  const COLUMNS = [
    {
      name: t("id"),
      selector: (row) => row?.id,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("brandName"),
      selector: (row) => row?.name,
      sortable: true,
      width: "12rem",
    },
    {
      name: t("contactNumber"),
      selector: (row) => row?.contactNumber,
      sortable: true,
      width: "10rem",
    },
    {
      name: t("description"),
      selector: (row) => row?.description,
      sortable: true,
      wrap: true,
    },
  ]?.map((item) => ({ ...item, center: true }));

  const columns = COLUMNS;

  // brand list
  const [brands, setBrands] = useState([]);

  const [getLoading, setGetLoading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);

  //  Call init theme like this
  initTheme();

  async function getAll() {
    setGetLoading(true);
    try {
      const data = await new BrandService().getAll();
      setBrands(data);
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
      brands?.map((bn) => ({
        ...bn,
        action: bn?.id,
      })),
    [brands],
  );

  // Form state
  const [name, setName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [description, setDescription] = useState("");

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
      payload.append("contactNumber", contactNumber);
      payload.append("description", description);

      await new BrandService().create(payload);

      const msg = t("createdSuccess");
      setSuccess(msg);
      await getAll();
      setShowCreateModal(false);
      toast.success(msg);

      setName("");
      setContactNumber("");
      setDescription("");
    } catch (err) {
      console.log(err);
      setError(t("somethingWentWrong"));
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }
  return (
    <div>
      <h4>{t("brand")}</h4>
      <div className="my-2 flex justify-end">
        <Renderer permissions={[permissions.brand.create]}>
          <Modal
            title={t("addBrand")}
            label={t("addBrand")}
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
                label={t("brandName")}
                placeholder={t("enterBrandName")}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Textinput
                label={t("contactNumber")}
                placeholder={t("enterContactNumber")}
                type="tel"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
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
          <ExportCSV data={brands} />

          <DataTable
            // Must use the name solarzied
            theme={darkMode ? "solarized" : "default"}
            title={t("manageBrand")}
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

export default BrandIndex;
