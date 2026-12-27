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
import Button from "@/components/ui/Button";
import Loading from "@/components/Loading";
import Alert from "@/components/ui/Alert";
import { toast } from "react-toastify";
import EffectModal from "@/components/ui/EffectModal";
import { Link } from "react-router-dom";
import dayjs from "dayjs";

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
import CompanyService from "@/services/CompanyService";
import defaultVector from "../../assets/images/avatar/no-image.svg";

//Company specific components
import UpdateCompanyModal from "@/components/encaps/companies/UpdateCompanyModal";
import DeleteCompanyDialog from "@/components/encaps/companies/DeleteCompanyDialog";
import CompanyDetails from "@/components/encaps/companies/CompanyDetails";
import UpdateCompanyStatus from "@/components/encaps/companies/UpdateCompanyStatus";
import Renderer from "@/components/ui/authorization/Renderer";
import permissions from "@/constant/permissions";

const CompanyImage = ({ imageUrl }) => {
  const { t } = useTranslation();
  const handleImageError = (e) => {
    // Set the src to the default vector image URL
    e.target.src = defaultVector;
  };

  return (
    <div className="inline-flex items-center">
      <img
        src={imageUrl}
        className="w-8 h-8 rounded ltr:mr-3 rtl:ml-3 flex-none bg-slate-600"
        alt={t("companyPage.company")}
        onError={handleImageError}
      />
    </div>
  );
};

const CompanyIndex = () => {
  const { t } = useTranslation();
  // Columns for showing data
  const COLUMNS = [
    {
      name: t("companyPage.id"),
      selector: (row) => row?.id,
      sortable: true,
      width: "4.5rem",
    },
    {
      name: t("companyPage.image"),
      selector: (row) => <CompanyImage imageUrl={row?.company?.image} />,
    },
    {
      name: t("companyPage.nameEn"),
      selector: (row) => row?.nameEn,
      sortable: true,
      wrap: true,
      width: "8.5rem",

    },
    {
      name: t("companyPage.nameBn"),
      selector: (row) => row?.nameBn,
      sortable: true,
      wrap: true,
      width: "8.5rem",
    },
    {
      name: t("companyPage.sloganEn"),
      selector: (row) => row?.sloganEn,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("companyPage.sloganBn"),
      selector: (row) => row?.sloganBn,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("companyPage.mobile"),
      selector: (row) => row?.mobile,
      sortable: true,
      wrap: true,
    },
    {
      name: t("companyPage.phone"),
      selector: (row) => row?.phone,
      sortable: true,
      wrap: true,
    },
    {
      name: t("companyPage.email"),
      selector: (row) => row?.email,
      sortable: true,
      wrap: true,
    },
    {
      name: t("companyPage.website"),
      selector: (row) => row?.website,
      sortable: true,
      wrap: true,
      width: "8.5rem",
    },
    {
      name: t("companyPage.tin"),
      selector: (row) => row?.tin,
      sortable: true,
      wrap: true,
    },
    {
      name: t("companyPage.bin"),
      selector: (row) => row?.bin,
      sortable: true,
      wrap: true,
    },
    {
      name: t("companyPage.addressEn"),
      selector: (row) => row?.addressEn,
      sortable: true,
      wrap: true,
      width: "9rem",
    },
    {
      name: t("companyPage.addressBn"),
      selector: (row) => row?.addressBn,
      sortable: true,
      wrap: true,
      width: "9.5rem",
    },
    {
      name: t("companyPage.others"),
      selector: (row) => row?.comEx,
      sortable: true,
      wrap: true,
    },
    {
      name: t("companyPage.status"),
      selector: (row) => row?.status,
      cell: (row) => {
        //  company details
        const [details, setDetails] = useState(null);

        // Get details
        async function getOne(id) {
          try {
            const data = await new CompanyService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }
        return (
          <Renderer
            permissions={[permissions.company.approved]}
            status={row?.status?.status}
          >
            <UpdateCompanyStatus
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
      name: t("companyPage.action"),
      selector: (row) => row?.action, // Action is id
      cell: (row) => {
        const [details, setDetails] = useState(null);

        const { id } = row;

        async function getOne(id) {
          try {
            const data = await new CompanyService().getOne(id);
            setDetails(data);
          } catch (err) {
            console.log(err);
          }
        }
        // EffectModal is for showing details
        return (
          <div className="flex space-x-3 rtl:space-x-reverse">
            <Renderer permissions={[permissions.company.read]}>
              <EffectModal
                tooltipText={t("companyPage.view")}
                title={t("companyPage.detailsTitle")}
                label={t("companyPage.details")}
                labelClass="btn-success"
                onOpen={() => getOne(id)}
              >
                <CompanyDetails details={details} />
              </EffectModal>
            </Renderer>
            <Renderer permissions={[permissions.company.update]}>
              <UpdateCompanyModal
                onOpen={() => getOne(id)}
                details={details}
                onSuccess={getAll}
              />
            </Renderer>
            <Renderer permissions={[permissions.company.delete]}>
              <DeleteCompanyDialog id={id} onSuccess={getAll} name={""} />
            </Renderer>
          </div>
        );
      },
    },
  ]?.map(item => ({ ...item, center: true }));

  const columns = COLUMNS;

  // Company list
  const [companies, setCompanies] = useState([]);

  const [getLoading, setGetLoading] = useState(false);
  const { darkMode } = useSelector((state) => state.layout);

  //  Call init theme like this
  initTheme();

  async function getAll() {
    setGetLoading(true);
    try {
      const data = await new CompanyService().getAll();
      setCompanies(data);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }

  // Runs once, to get data
  useEffect(() => {
    getAll();
  }, []);

  // Expensive calculation, runs only when company state changes
  const data = useMemo(
    () =>
      companies?.map((com) => ({
        ...com,
        company: {
          image: com?.image,
        },
        action: com?.id,
        status: { id: com?.id, status: com?.status },
      })),
    [companies]
  );

  // Form state
  const [nameEn, setNameEn] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [sloganEn, setSloganEn] = useState("");
  const [sloganBn, setSloganBn] = useState("");
  const [mobile, setMobile] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [image, setImage] = useState(null);
  const [tin, setTin] = useState("");
  const [bin, setBin] = useState("");
  const [addressEn, setAddressEn] = useState("");
  const [addressBn, setAddressBn] = useState("");
  const [comEx, setComEx] = useState("");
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
      payload.append("nameEn", nameEn);
      payload.append("nameBn", nameBn);
      payload.append("sloganEn", sloganEn);
      payload.append("sloganBn", sloganBn);
      payload.append("mobile", mobile);
      payload.append("phone", phone);
      payload.append("email", email);
      payload.append("website", website);
      payload.append("tin", tin);
      payload.append("bin", bin);
      payload.append("addressEn", addressEn);
      payload.append("addressBn", addressBn);
      payload.append("comEx", comEx);
      payload.append("status", status);
      payload.append("image", image);

      const data = await new CompanyService().create(payload);

      const msg = t("companyPage.created");
      setSuccess(msg);
      await getAll();
      setShowCreateModal(false);
      toast.success(msg);

      setNameEn("");
      setNameBn("");
      setSloganEn("");
      setSloganBn("");
      setMobile("");
      setPhone("");
      setEmail("");
      setWebsite("");
      setTin("");
      setBin("");
      setAddressEn("");
      setAddressBn("");
      setComEx("");
      setImage("");
      setStatus("");
    } catch (err) {
      console.log(err);
      setError(t("companyPage.error"));
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }

  return (
    <div>
      <h4>Company</h4>
      <div className="flex justify-end my-2">
        <Renderer permissions={[permissions.company.create]}>
          <Modal
            title={t("companyPage.addTitle")}
            label={t("companyPage.add")}
            className="max-w-5xl"
            themeClass="bg-primary-500"
            activeModal={showCreateModal}
            setActiveModal={() => setShowCreateModal(true)}
            onClose={() => setShowCreateModal(false)}
          >
            <form
              className="text-base text-slate-600 dark:text-slate-300"
              onSubmit={handleCreate}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="">
                  <Textinput
                    label={t("companyPage.nameEn")}
                    placeholder={t("companyPage.nameEnPlaceholder")}
                    type="text"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    required
                  />
                  <Textinput
                    label={t("companyPage.sloganEn")}
                    placeholder={t("companyPage.sloganEnPlaceholder")}
                    type="text"
                    value={sloganEn}
                    onChange={(e) => setSloganEn(e.target.value)}
                    required
                  />
                  <Textinput
                    label={t("companyPage.mobile")}
                    placeholder={t("companyPage.mobilePlaceholder")}
                    type="text"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    required
                  />
                  <Textinput
                    label={t("companyPage.email")}
                    placeholder={t("companyPage.emailPlaceholder")}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <Textinput
                    label={t("companyPage.tin")}
                    placeholder={t("companyPage.tinPlaceholder")}
                    type="text"
                    value={tin}
                    onChange={(e) => setTin(e.target.value)}
                    required
                  />
                  <Textarea
                    label={t("companyPage.addressEn")}
                    placeholder={t("companyPage.addressEnPlaceholder")}
                    type="text"
                    value={addressEn}
                    onChange={(e) => setAddressEn(e.target.value)}
                    required
                  />
                  <Textinput
                    label={t("companyPage.others")}
                    placeholder={t("companyPage.othersPlaceholder")}
                    type="text"
                    value={comEx}
                    onChange={(e) => setComEx(e.target.value)}
                  />
                </div>
                <div className="">
                  <Textinput
                    label={t("companyPage.nameBn")}
                    placeholder={t("companyPage.nameBnPlaceholder")}
                    type="text"
                    value={nameBn}
                    onChange={(e) => setNameBn(e.target.value)}
                  />
                  <Textinput
                    label={t("companyPage.sloganBn")}
                    placeholder={t("companyPage.sloganBnPlaceholder")}
                    type="text"
                    value={sloganBn}
                    onChange={(e) => setSloganBn(e.target.value)}
                  />
                  <Textinput
                    label={t("companyPage.phone")}
                    placeholder={t("companyPage.phonePlaceholder")}
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                  <Textinput
                    label={t("companyPage.website")}
                    placeholder="http://example.com"
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    required
                  />
                  <Textinput
                    label={t("companyPage.bin")}
                    placeholder={t("companyPage.binPlaceholder")}
                    type="text"
                    value={bin}
                    onChange={(e) => setBin(e.target.value)}
                    required
                  />
                  <Textarea
                    label={t("companyPage.addressBn")}
                    placeholder={t("companyPage.addressBnPlaceholder")}
                    type="text"
                    value={addressBn}
                    onChange={(e) => setAddressBn(e.target.value)}
                  />
                  <Fileinput
              placeholder={t("companyPage.file")}
                    preview
                    selectedFile={image}
                    label={image?.name || t("companyPage.image")}
                    className="my-4"
                    onChange={(e) => setImage(e?.target?.files[0])}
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
                  className="my-2 btn-primary"
                  type="submit"
                  isLoading={loading}
                >
                  {t("companyPage.create")}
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
          <ExportCSV data={companies} />

          <DataTable
            // Must use the name solarzied
            theme={darkMode ? "solarized" : "default"}
            title={t("companyPage.title")}
            columns={columns}
            // These two lines for fixed header and scroll size

            fixedHeader
            fixedHeaderScrollHeight="800px"
            data={data}
            // custom styles, imported above
            customStyles={customStyles}
            pagination
            noDataComponent={t("companyPage.noData")}
            paginationComponentOptions={{ rowsPerPageText: t("companyPage.rowsPerPage"), rangeSeparatorText: t("companyPage.of"), selectAllRowsItemText: t("companyPage.all") }}
          />
        </Card>
      )}
    </div>
  );
};

export default CompanyIndex;
