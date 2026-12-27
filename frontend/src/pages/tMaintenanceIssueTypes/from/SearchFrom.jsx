import Card from "@/components/transport/SearchCard.jsx";
import {
  LabelField,
  SelectField,
} from "@/components/ui/FromField.jsx";
import { IusseTypeCategory } from "@/data/selectDemoData.js";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import { useEffect, useState } from "react";
import IssueTypeService from "@/services/IssueTypeService.js"; // you can replace with your actual data
import { useTranslation } from "react-i18next";

export default function SearchFrom({
  handlePrint,
  print,
  fromData,
  setFromData,
  handleSearch,
  handleClick,
  printPermission,
  addPermission,
}) {
  const { t } = useTranslation();
  const {companiesData,  fetchData } = useGlobalData();
  const [data, setData] = useState()

  useEffect(() => {
    if (companiesData.length === 0) fetchData("companies");
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await new IssueTypeService().getAll();
        setData(res.data); // 👈 set API data
      } catch (error) {
        console.error(error);
      }
    };

    fetchData();
  }, []);

  console.log("data", data);

  // Handle select/input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFromData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };


  // Handle date change
  const handleDateChange = (name, value) => {
    setFromData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Reset form
  const handleReset = () => {
    setFromData({
      code: "",
      name: "",
      category: "",
      company_id: ""
    });
  };

  return (
    <Card
      handleSearch={handleSearch}
      print={print}
      handlePrint={handlePrint}
      handleReset={handleReset}
      handleClick={handleClick}
      addBtn={true}
      printBtn={true}
      addPermission={addPermission}
      printPermission={printPermission}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {/* code */}
        <div>
          <LabelField htmlFor="code">{t("issueTypePage.code")}</LabelField>
          <SelectField
            name="code"
            value={fromData?.code}
            placeholder={t("issueTypePage.select_code")}
            onChange={handleChange}
            options={data?.map((item) => ({
              value: item.code,
              label: item.code,
            }))}
          />
        </div>

        {/* name */}
        <div>
          <LabelField htmlFor="name">{t("issueTypePage.name")}</LabelField>
          <SelectField
            name="name"
            value={fromData?.name}
            placeholder={t("issueTypePage.select_name")}
            onChange={handleChange}
            options={data?.map((item) => ({
              value: item.id,
              label: item.name,
            }))}
          />
        </div>

        {/* category */}
        <div>
          <LabelField htmlFor="category">{t("issueTypePage.category")}</LabelField>
          <SelectField
            name="category"
            value={fromData?.category}
            placeholder={t("issueTypePage.select_name")}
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
            placeholder={t("issueTypePage.select_name")}
            onChange={handleChange}
            options={companiesData}
          />
        </div>
      </div>
    </Card>
  );
}
