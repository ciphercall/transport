import { useEffect } from "react";
import { InputField, LabelField, SelectField } from "@/components/ui/FromField";
import { dealerGroup } from "@/data/selectDemoData.js";
import { useTranslation } from "react-i18next";

export default function AddNewClintForm({ poweredBy, newClint, setNewClint }) {
  const { t } = useTranslation("translation", { keyPrefix: "tripBookingPage" });
  const partnerGroupOptions = dealerGroup.map((option) => ({
    ...option,
    label: t(`partnerGroups.${String(option.value).toLowerCase()}`, { defaultValue: option.label }),
  }));
  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewClint((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ Auto-select partnerGroup based on poweredBy
  useEffect(() => {
    if (poweredBy === "supplier" || poweredBy === "customer") {
      setNewClint((prev) => ({
        ...prev,
        partnerGroup: poweredBy,
      }));
    }
  }, [poweredBy, setNewClint]);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div>
        <LabelField htmlFor="name_bangla">{t("nameBangla")}</LabelField>
        <InputField
          type="text"
          placeholder={t("enterBanglaName")}
          name="name_bangla"
          value={newClint.name_bangla}
          onChange={handleChange}
        />
      </div>

      <div>
        <LabelField htmlFor="name_english">{t("nameEnglish")}</LabelField>
        <InputField
          type="text"
          placeholder={t("enterEnglishName")}
          name="name_english"
          value={newClint.name_english}
          onChange={handleChange}
        />
      </div>

      <div>
        <LabelField htmlFor="phone">{t("phone")}</LabelField>
        <InputField
          type="text"
          placeholder={t("enterPhone")}
          name="phone"
          value={newClint.phone}
          onChange={handleChange}
        />
      </div>

      <div>
        <LabelField htmlFor="partnerGroup">{t("partnerGroup")}</LabelField>
        <SelectField
          name="partnerGroup"
          value={newClint.partnerGroup}
          options={partnerGroupOptions}
          onChange={handleChange}
          disabled={poweredBy === "supplier" || poweredBy === "customer"}
        />
      </div>

      <div>
        <LabelField htmlFor="shippingAddress">{t("shippingAddress")}</LabelField>
        <InputField
          type="text"
          placeholder={t("enterShippingAddress")}
          name="shippingAddress"
          value={newClint.shippingAddress}
          onChange={handleChange}
        />
      </div>

      <div>
        <LabelField htmlFor="contactPerson">{t("contactPerson")}</LabelField>
        <InputField
          type="text"
          placeholder={t("enterContactPerson")}
          name="contactPerson"
          value={newClint.contactPerson}
          onChange={handleChange}
        />
      </div>
    </div>
  );
}
