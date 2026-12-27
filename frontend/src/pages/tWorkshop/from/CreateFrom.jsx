import Card from "@/pages/Trips/Card";
import {
  LabelField,
  SelectField,
  InputField,
  TextareaField,
} from "@/components/ui/FromField";
import { workshop } from "@/data/selectDemoData.js";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function CreateFrom({ fromData, setFromData }) {
  const { t } = useTranslation();
  const { suppliersData, transportSector, companiesData, fetchData } =
    useGlobalData();

  useEffect(() => {
    if (suppliersData.length === 0) fetchData("suppliers");
    if (transportSector.length === 0) fetchData("transport-sector");
    if (companiesData.length === 0) fetchData("companies");
  }, []);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFromData((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  return (
    <Card>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        <div>
          <LabelField htmlFor="workshop_name">{t("workshopPage.workshop_name")}</LabelField>
          <InputField
            type="name"
            name="workshop_name"
            value={fromData?.workshop_name}
            onChange={handleChange}
            placeholder={t("workshopPage.enter_name")}
          />
        </div>

        {/* workshop_type */}
        <div>
          <LabelField htmlFor="workshop_type">{t("workshopPage.workshop_type")}</LabelField>
          <SelectField
            name="workshop_type"
            value={fromData?.workshop_type}
            placeholder={t("workshopPage.select_type")}
            onChange={handleChange}
            options={workshop}
          />
        </div>

        {/* company_id */}
        <div>
          <LabelField htmlFor="company_id">{t("workshopPage.company")}</LabelField>
          <SelectField
            name="company_id"
            value={fromData?.company_id}
            placeholder={t("workshopPage.select_company")}
            onChange={handleChange}
            options={companiesData}
          />
        </div>

        {/* sector_id */}
        <div>
          <LabelField htmlFor="sector_id">{t("workshopPage.sector")}</LabelField>
          <SelectField
            name="sector_id"
            value={fromData?.sector_id}
            placeholder={t("workshopPage.select_sector")}
            onChange={handleChange}
            options={transportSector}
          />
        </div>

        {/* partner_id */}
        <div>
          <LabelField htmlFor="partner_id">{t("workshopPage.supplier")}</LabelField>
          <SelectField
            name="partner_id"
            value={fromData?.partner_id}
            placeholder={t("workshopPage.select_supplier")}
            onChange={handleChange}
            options={suppliersData}
          />
        </div>

        {/* <div>
          <LabelField htmlFor="estimated_cost">Estimated Cost</LabelField>
          <InputField
            type="number"
            placeholder="Enter estimated cost..."
            name="estimated_cost"
            value={fromData?.estimated_cost}
            onChange={handleChange}
          />
        </div> */}

        {/* address */}
        <div>
          <LabelField htmlFor="address">{t("workshopPage.address")}</LabelField>
          <InputField
            type="text"
            placeholder={t("workshopPage.enter_address")}
            name="address"
            value={fromData?.address}
            onChange={handleChange}
          />
        </div>

        {/* division_name */}
        <div>
          <LabelField htmlFor="division_name">{t("workshopPage.division")}</LabelField>
          <InputField
            type="text"
            placeholder={t("workshopPage.enter_division")}
            name="division_name"
            value={fromData?.division_name}
            onChange={handleChange}
          />
        </div>

        {/* district_name */}
        <div>
          <LabelField htmlFor="district_name">{t("workshopPage.district")}</LabelField>
          <InputField
            type="text"
            placeholder={t("workshopPage.enter_district")}
            name="district_name"
            value={fromData?.district_name}
            onChange={handleChange}
          />
        </div>

        {/* thana_name */}
        <div>
          <LabelField htmlFor="thana_name">{t("workshopPage.thana")}</LabelField>
          <InputField
            type="text"
            placeholder={t("workshopPage.enter_thana")}
            name="thana_name"
            value={fromData?.thana_name}
            onChange={handleChange}
          />
        </div>

        {/* contact_person */}
        <div>
          <LabelField htmlFor="contact_person">{t("workshopPage.contact_person")}</LabelField>
          <InputField
            type="text"
            placeholder={t("workshopPage.enter_person")}
            name="contact_person"
            value={fromData?.contact_person}
            onChange={handleChange}
          />
        </div>

        {/* contact_phone */}
        <div>
          <LabelField htmlFor="contact_phone">{t("workshopPage.contact_phone")}</LabelField>
          <InputField
            type="text"
            placeholder={t("workshopPage.enter_phone")}
            name="contact_phone"
            value={fromData?.contact_phone}
            onChange={handleChange}
          />
        </div>

        {/* contact_email */}
        <div>
          <LabelField htmlFor="contact_email">{t("workshopPage.contact_email")}</LabelField>
          <InputField
            type="email"
            placeholder={t("workshopPage.enter_email")}
            name="contact_email"
            value={fromData?.contact_email}
            onChange={handleChange}
          />
        </div>

        {/* latitude */}
        <div>
          <LabelField htmlFor="latitude">{t("workshopPage.latitude")}</LabelField>
          <InputField
            type="number"
            placeholder={t("workshopPage.enter_latitude")}
            name="latitude"
            value={fromData?.latitude}
            onChange={handleChange}
          />
        </div>

        {/* Longitude */}
        <div>
          <LabelField htmlFor="longitude">{t("workshopPage.longitude")}</LabelField>
          <InputField
            type="number"
            placeholder={t("workshopPage.enter_longitude")}
            name="longitude"
            value={fromData?.longitude}
            onChange={handleChange}
          />
        </div>

        {/* Longitude */}
        <div>
          <LabelField htmlFor="note">{t("workshopPage.note")}</LabelField>
          <TextareaField
            type="text"
            placeholder={t("workshopPage.enter_note")}
            name="note"
            value={fromData?.note}
            onChange={handleChange}
          />
        </div>
      </div>
    </Card>
  );
}
