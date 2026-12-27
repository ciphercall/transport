import { useEffect, useState } from "react";
import Select from "../../components/ui/Select";
import Textinput from "../../components/ui/Textinput";
import Fileinput from "@/components/ui/Fileinput";
import Textarea from "../../components/ui/Textarea";
import Button from "../../components/ui/Button";
import Loading from "@/components/Loading";
import Alert from "@/components/ui/Alert";
import DealerService from "@/services/DealerService";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Icon from "@/components/ui/Icon";
import Card from "@/components/ui/Card";
import Checkbox from "@/components/ui/Checkbox";
import ZoneService from "@/services/ZoneService";
import LocationService from "@/services/LocationService";
import EmployeeService from "@/services/EmployeeService";
import Select2 from "react-select";
import { useTranslation } from "react-i18next";

const DealerUpdate = () => {
  const { t } = useTranslation("translation", { keyPrefix: "dealerPage" });
  const navigate = useNavigate();
  const params = useParams();
  const { id } = params;

  const [details, setDetails] = useState(null);

  // Supplementary form states
  const [zones, setZones] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [upazilas, setUpazilas] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [employee, setEmployee] = useState(null);
  // Form state
  const [tradeName, setTradeName] = useState("");
  const [tradeNameBn, setTradeNameBn] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [address, setAddress] = useState("");
  const [addressBn, setAddressBn] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [upazilaId, setUpazilaId] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [tradeLicenseNo, setTradeLicenseNo] = useState("");
  const [dealerType, setDealerType] = useState("");
  const [isDueable, setIsDueAble] = useState(false);
  const [dueLimit, setDueLimit] = useState("");
  const [referenceBy, setReferenceBy] = useState("");
  const [salesPerson, setSalesPerson] = useState("");
  const [openingBalance, setOpeningBalance] = useState("");
  const [guarantor, setGuarantor] = useState(false);
  const [guarantorPerson, setGuarantorPerson] = useState("");
  // const [guarantorByCheck, setGuarantorByCheck] = useState([]);
  const [dealerGroup, setDealerGroup] = useState("");
  const [crBy, setCrBy] = useState("");
  const [appBy, setAppBy] = useState("");
  const [status, setStatus] = useState("");

  const [bankName, setBankName] = useState("");
  const [checkNumber, setCheckNumber] = useState("");

  useEffect(() => {
    if (details) {
      setTradeName(details.tradeName || "");
      setTradeNameBn(details.tradeNameBn || "");
      setContactPerson(details.contactPerson || "");
      setEmail(details.email || "");
      setPhone(details.phone || "");
      setAddress(details.address || "");
      setAddressBn(details.addressBn || "");
      setShippingAddress(details.shippingAddress || "");
      setZoneId(details.zone?.id || "");
      setDivisionId(details.division?.id);
      setDistrictId(details.district?.id);
      setUpazilaId(details.upazila?.id);
      setTradeLicenseNo(details.tradeLicenseNo || "");
      setDealerType(details.dealerType || "");
      setIsDueAble(details.isDueable);
      setDueLimit(details.dueLimit || "");
      setReferenceBy(details.referenceBy || "");
      if (employees.length > 0) {
        const matchedEmployee = employees.find(
          (emp) => String(emp.value) === String(details?.salesPerson),
        );
        setEmployee(matchedEmployee || null);
      }
      setOpeningBalance(details.openingBalance || "");
      setGuarantor(details.guarantor?.toLowerCase() === "yes");
      setGuarantorPerson(details.guarantorPerson || "");
      setCheckNumber(details?.guarantorByCheck?.checkNumber || "");
      setBankName(details?.guarantorByCheck?.bankName || "");

      setDealerGroup(details.dealerGroup || "");
      setStatus(details.status || "");
    }
  }, [details, employees]);

  // UX state
  const [success, setSuccess] = useState("");
  const [readLoading, setReadLoading] = useState(false);
  const [uLoading, setULoading] = useState(false);
  const [error, setError] = useState("");
  const [valMsgs, setValMsgs] = useState({});
  const [loading, setLoading] = useState(false);

  async function handleUpdate(e) {
    e.preventDefault();

    setULoading(true);
    try {
      setSuccess("");
      setError("");

      const payload = new FormData();
      payload.append("_method", "PATCH");
      payload.append("tradeName", tradeName);
      payload.append("tradeNameBn", tradeNameBn);
      payload.append("contactPerson", contactPerson);
      payload.append("address", address);
      payload.append("addressBn", addressBn);
      payload.append("shippingAddress", shippingAddress);
      payload.append("zoneId", zoneId);
      // payload.append("divisionId", divisionId);
      // payload.append("districtId", districtId);
      // payload.append("upazilaId", upazilaId);
      payload.append("divisionId", divisionId || "");
      payload.append("districtId", districtId || "");
      payload.append("upazilaId", upazilaId || "");
      payload.append("phone", phone);
      payload.append("email", email);
      payload.append("tradeLicenseNo", tradeLicenseNo);
      payload.append("dealerType", dealerType);
      payload.append("isDueable", isDueable ? "Yes" : "No");
      payload.append("dueLimit", dueLimit);
      payload.append("referenceBy", referenceBy);
      payload.append("salesPerson", employee?.value);
      payload.append("openingBalance", openingBalance);
      payload.append("guarantor", guarantor ? "Yes" : "No");
      payload.append("guarantorPerson", guarantorPerson || null);

      if (bankName && checkNumber) {
        payload.append("guarantorByCheck[bankName]", bankName);
        payload.append("guarantorByCheck[checkNumber]", checkNumber);
      }
      payload.append("dealerGroup", dealerGroup);
      payload.append("crBy", crBy);
      payload.append("appBy", appBy);
      payload.append("status", status);

      const svc = new DealerService();
      const data = await svc.update(details?.id, payload);
      const msg = t("updatedSuccess");
      setSuccess(msg);
      toast.success(msg);
      navigate("/dealers");
    } catch (err) {
      setError(err?.message || t("somethingWentWrong"));
      console.log(err);
      setValMsgs(err?.response?.data?.errors);
    }
    setULoading(false);
  }

  async function getOne(id) {
    setReadLoading(true);
    try {
      const data = await new DealerService().getOne(id);
      setDetails(data);
    } catch (err) {
      console.log(err);
    }
    setReadLoading(false);
  }
  // Helper data
  async function getSupplements() {
    try {
      const zonData = await new ZoneService().getAll();
      const divData = await new LocationService().getAllDivisions();
      const empData = await new EmployeeService().getSalesEmpList();

      const zons = zonData?.map((zon) => ({
        label: `${zon?.zoneName}  (${zon?.zonalInCharge})`,
        value: zon?.id,
      }));

      const divs = divData?.map((div) => ({
        label: div?.name,
        value: div?.id,
      }));

      const emps = empData?.map((emp) => ({
        label: `${emp?.employeeName}`,
        value: emp?.employeeId,
      }));

      setZones(zons);
      setDivisions(divs);
      setEmployees(emps);
    } catch (err) {
      console.log(err);
    }
  }

  async function getDistricts(divisionId) {
    try {
      setDistricts([]);
      const disData = await new LocationService().getAllDistricts(divisionId);
      const dis = disData?.map((dis) => ({
        label: dis?.name,
        value: dis?.id,
      }));
      setDistricts(dis);
    } catch (err) {
      console.log(err);
    }
  }
  async function getUpazillas(districtId) {
    try {
      setUpazilas([]);
      const upzData = await new LocationService().getAllUpazilas(districtId);
      const upzs = upzData?.map((upz) => ({
        label: upz?.name,
        value: upz?.id,
      }));
      setUpazilas(upzs);
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(() => {
    getOne(id);
    getSupplements();
  }, [id]);

  useEffect(() => {
    getDistricts(divisionId);
  }, [divisionId]);

  useEffect(() => {
    getUpazillas(districtId);
  }, [districtId]);

  if (readLoading) return <Loading />;

  return (
    <>
      <div className="content-box">
        <form
          className="text-base text-slate-600 dark:text-slate-300"
          onSubmit={handleUpdate}
        >
          <div className="my-2 flex justify-end gap-4">
            <Link to="/dealers">
              <Button
                text={t("back")}
                icon="heroicons:arrow-left"
                className="btn-sm bg-primary-500"
              />
            </Link>
          </div>
          <h4 className="">{t("updatePartner")}</h4>
          <div className="flex min-h-screen flex-col">
            <div className="flex items-center justify-between bg-white p-4 shadow dark:bg-[#0F172A]">
              <div className="flex w-full flex-col gap-x-6 gap-y-4 md:flex-row">
                <div className="flex flex-col gap-2 rounded border-[1px] border-primary-500 p-4 md:w-[60%]">
                  <div className="grid grid-cols-3 gap-2">
                    <Textinput
                      label={t("tradeNameEn")}
                      placeholder={t("tradeNameEnPlaceholder")}
                      type="text"
                      value={tradeName}
                      onChange={(e) => setTradeName(e.target.value)}
                      required
                    />
                    <Textinput
                      label={t("tradeNameBn")}
                      placeholder={t("tradeNameBnPlaceholder")}
                      type="text"
                      value={tradeNameBn}
                      onChange={(e) => setTradeNameBn(e.target.value)}
                    />
                    <Textinput
                      label={t("contactPerson")}
                      placeholder={t("contactPersonPlaceholder")}
                      type="text"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      required
                    />
                    <Textinput
                      label={t("email")}
                      placeholder={t("emailPlaceholder")}
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      error={
                        valMsgs?.email?.length > 0
                          ? { message: valMsgs?.email[0] }
                          : null
                      }
                    />
                    {/* <Textinput
                      label="Phone"
                      placeholder="e.x. 017..."
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      error={
                        valMsgs?.phone?.length > 0
                          ? { message: valMsgs?.phone[0] }
                          : null
                      }
                    /> */}
                    <Textinput
                      label={t("phone")}
                      placeholder={t("phonePlaceholder")}
                      type="text"
                      value={phone}
                      onChange={(e) => {
                        const input = e.target.value;

                        // only number (not alphabet or special char)
                        const numericValue = input.replace(/\D/g, "");

                        // first input 0
                        if (numericValue.length === 1 && numericValue !== "0") {
                          return;
                        }

                        // second input 1
                        if (
                          numericValue.length === 2 &&
                          numericValue !== "01"
                        ) {
                          return;
                        }

                        // 11
                        const limitedValue = numericValue.slice(0, 11);

                        setPhone(limitedValue);

                        // validation
                        let errorMsg = "";
                        if (limitedValue && !limitedValue.startsWith("01")) {
                          errorMsg = t("phoneMustStart");
                        } else if (limitedValue.length > 11) {
                          errorMsg = t("phoneMaxLength");
                        } else if (
                          limitedValue.length < 11 &&
                          limitedValue.length > 0
                        ) {
                          errorMsg = t("phoneIncomplete");
                        }

                        setValMsgs((prev) => ({
                          ...prev,
                          phone: errorMsg ? [errorMsg] : [],
                        }));
                      }}
                      required
                      error={
                        valMsgs?.phone?.length > 0
                          ? { message: valMsgs?.phone[0] }
                          : null
                      }
                    />
                    <Textinput
                      label={t("tradeLicenseNo")}
                      placeholder={t("tradeLicensePlaceholder")}
                      type="text"
                      value={tradeLicenseNo}
                      onChange={(e) => setTradeLicenseNo(e.target.value)}
                    />
                    <Select
                      label={t("partnerType")}
                      placeholder={t("selectPartnerType")}
                      options={[
                        {
                          label: t("regular"),
                          value: "Regular",
                        },
                        { label: t("irregular"), value: "Irregular" },
                        {
                          label: t("others"),
                          value: "Others",
                        },
                      ]}
                      value={dealerType}
                      onChange={(e) => setDealerType(e.target.value)}
                    />
                    <Select
                      label={t("partnerGroup")}
                      placeholder={t("selectPartnerGroup")}
                      options={[
                        { label: t("partner"), value: "Partner" },
                        {
                          label: t("supplier"),
                          value: "Supplier",
                        },
                        { label: t("customer"), value: "Customer" },
                        {
                          label: t("transporter"),
                          value: "Transporter",
                        },
                        {
                          label: t("farmer"),
                          value: "Farmer",
                        },
                        {
                          label: t("service"),
                          value: "Service",
                        },
                      ]}
                      value={dealerGroup}
                      onChange={(e) => setDealerGroup(e.target.value)}
                      required
                      disabled
                    />
                    <Textinput
                      label={t("referenceBy")}
                      placeholder={t("referencePlaceholder")}
                      type="text"
                      value={referenceBy}
                      onChange={(e) => setReferenceBy(e.target.value)}
                    />
                    <div className="">
                      <label className="form-label">{t("salesPerson")}</label>
                      <Select2
                        className="react-select"
                        classNamePrefix="select"
                        options={employees}
                        value={employee}
                        onChange={setEmployee}
                        placeholder={t("selectSalesPerson")}
                      />
                    </div>
                    <Textinput
                      label={t("openingBalance")}
                      placeholder={t("enterOpeningBalance")}
                      type="text"
                      value={openingBalance}
                      onChange={(e) => setOpeningBalance(e.target.value)}
                      // disabled
                    />
                    <Textinput
                      label={t("dueLimit")}
                      placeholder={t("enterDueLimit")}
                      type="text"
                      value={dueLimit}
                      onChange={(e) => setDueLimit(e.target.value)}
                    />
                    <Checkbox
                      label={t("isDueAble")}
                      type="checkbox"
                      value={isDueable}
                      onChange={() => setIsDueAble(!isDueable)}
                      activeClass="outline-1 outline-primary-500 bg-primary-500"
                    />
                    <Checkbox
                      label={t("guarantor")}
                      type="checkbox"
                      value={guarantor}
                      onChange={() => setGuarantor(!guarantor)}
                      activeClass="outline-1 outline-primary-500 bg-primary-500"
                    />
                    {guarantor ? (
                      <>
                        <div>
                          <Textinput
                            label={t("guarantorPerson")}
                            placeholder={t("guarantorPersonPlaceholder")}
                            type="text"
                            value={guarantorPerson}
                            onChange={(e) => setGuarantorPerson(e.target.value)}
                            disabled={!guarantor}
                            required={guarantor}
                          />
                          <p className="text-sm font-bold text-red-500">
                            {!guarantor
                              ? t("enableGuarantor")
                              : null}
                          </p>
                        </div>
                        <div>
                          <Textinput
                            label={t("bankName")}
                            placeholder={t("bankName")}
                            name="bankName"
                            register={() => {}}
                            value={bankName}
                            onChange={(e) => setBankName(e.target.value)}
                            disabled={!guarantor}
                            required={guarantor}
                          />
                        </div>
                        <div>
                          <Textinput
                            label={t("checkNumber")}
                            placeholder="ABC-012546"
                            type="text"
                            name="checkNumber"
                            register={() => {}}
                            value={checkNumber}
                            onChange={(e) => setCheckNumber(e.target.value)}
                            disabled={!guarantor}
                            required={guarantor}
                          />
                        </div>
                      </>
                    ) : null}
                  </div>
                  <div className="grid grid-cols-2 gap-2"></div>
                </div>
                <div className="flex flex-col gap-2 rounded border-[1px] border-primary-500 p-4 md:w-[40%]">
                  <div className="grid grid-cols-2 gap-2">
                    <Select
                      label={t("zone")}
                      placeholder={t("selectZone")}
                      options={zones}
                      value={zoneId}
                      onChange={(e) => setZoneId(e.target.value)}
                    />
                    <Select
                      label={t("division")}
                      placeholder={t("selectDivision")}
                      options={divisions}
                      value={divisionId}
                      onChange={(e) => setDivisionId(e.target.value)}
                    />
                    <Select
                      label={t("district")}
                      placeholder={t("selectDistrict")}
                      options={districts}
                      value={districtId}
                      onChange={(e) => setDistrictId(e.target.value)}
                      disabled={districts.length === 0}
                    />
                    <Select
                      label={t("upazila")}
                      placeholder={t("selectUpazila")}
                      options={upazilas}
                      value={upazilaId}
                      onChange={(e) => setUpazilaId(e.target.value)}
                      disabled={upazilas.length === 0}
                    />
                    <Textarea
                      label={t("address")}
                      placeholder={t("addressPlaceholder")}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      required
                    />
                    <Textarea
                      label={t("addressBn")}
                      placeholder={t("addressBnPlaceholder")}
                      value={addressBn}
                      onChange={(e) => setAddressBn(e.target.value)}
                    />
                    <Textarea
                      label={t("shippingAddress")}
                      placeholder={t("shippingAddressPlaceholder")}
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
            {success ? (
              <Alert label={success} className="alert-success my-2" />
            ) : null}
            {error ? (
              <Alert label={error} className="alert-danger my-2" />
            ) : null}
            <div className="my-2 flex justify-end">
              <Button
                text={t("update")}
                isLoading={uLoading}
                disabled={uLoading}
                className="btn-primary my-2"
                type="submit"
              />
            </div>
          </div>
        </form>
      </div>
    </>
  );
};

export default DealerUpdate;
