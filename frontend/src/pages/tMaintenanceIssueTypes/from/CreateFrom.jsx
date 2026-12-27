import Card from "@/pages/Trips/Card";
import {
  LabelField,
  SelectField,
  InputField,
  TextareaField,
} from "@/components/ui/FromField";
import { IusseTypeCategory } from "@/data/selectDemoData.js";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function CreateFrom({ fromData, setFromData }) {
  const { t } = useTranslation();
  const {
    companiesData,
    fetchData,
  } = useGlobalData();

  useEffect(() => {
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
          <LabelField htmlFor="name">{t("issueTypePage.issue_name")}</LabelField>
          <InputField
            type="text"
            name="name"
            value={fromData?.name}
            onChange={handleChange}
            placeholder={t("issueTypePage.enter_issue_name")}
          />
        </div>

        {/* category */}
        <div>
          <LabelField htmlFor="category">{t("issueTypePage.category")}</LabelField>
          <SelectField
            name="category"
            value={fromData?.category}
            placeholder={t("issueTypePage.select_category")}
            onChange={handleChange}
            options={IusseTypeCategory.map((option) => ({
              ...option,
              label: t("issueTypePage." + option.value),
            }))}
          />
        </div>

        {/* company_id */}
        <div>
          <LabelField htmlFor="company_id">{t("issueTypePage.company")}</LabelField>
          <SelectField
            name="company_id"
            value={fromData?.company_id}
            placeholder={t("issueTypePage.select_company")}
            onChange={handleChange}
            options={companiesData}
          />
        </div>

        {/* sort_order */}
        {/*<div>*/}
        {/*  <LabelField htmlFor="sort_order">sort order</LabelField>*/}
        {/*  <SelectField*/}
        {/*    name="sort_order"*/}
        {/*    value={fromData?.sort_order}*/}
        {/*    placeholder={t("issueTypePage.select_company")}*/}
        {/*    onChange={handleChange}*/}
        {/*    options={issueTypesData}*/}
        {/*  />*/}
        {/*</div>*/}

        <div className="md:col-span-3">
          <LabelField htmlFor="description">{t("issueTypePage.description")}</LabelField>
          <TextareaField
            name="description"
            placeholder={t("issueTypePage.enter_description")}
            value={fromData?.description}
            onChange={handleChange}
          />
        </div>
      </div>
    </Card>
  );
}
