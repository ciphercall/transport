import { useEffect } from "react";
import { InputField, LabelField, SelectField } from "@/components/ui/FromField";
import { dealerGroup } from "@/data/selectDemoData.js";
import { useTranslation } from "react-i18next";

export default function AddNewSupplierForm({
  poweredBy,
  newSupplier,
  setNewSupplier,
}) {
  const { t } = useTranslation("translation", { keyPrefix: "tripBookingPage" });
  const partnerGroupOptions = dealerGroup.map((option) => ({
    ...option,
    label: t(`partnerGroups.${String(option.value).toLowerCase()}`, { defaultValue: option.label }),
  }));
  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewSupplier((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ Auto-select partnerGroup based on poweredBy
  useEffect(() => {
    if (poweredBy === "supplier" || poweredBy === "customer") {
      setNewSupplier((prev) => ({
        ...prev,
        partnerGroup: poweredBy,
      }));
    }
  }, [poweredBy, setNewSupplier]);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

      <div className="w-full">
        <LabelField htmlFor="name_bangla">{t("nameBangla")}</LabelField>
        <InputField
          type="text"
          placeholder={t("enterBanglaName")}
          name="name_bangla"
          value={newSupplier.name_bangla}
          onChange={handleChange}
          className="w-full"
        />
      </div>

      <div className="w-full">
        <LabelField htmlFor="name_english">{t("nameEnglish")}</LabelField>
        <InputField
          type="text"
          placeholder={t("enterEnglishName")}
          name="name_english"
          value={newSupplier.name_english}
          onChange={handleChange}
          className="w-full"
        />
      </div>

      <div className="w-full">
        <LabelField htmlFor="contactPerson">{t("contactPerson")}</LabelField>
        <InputField
          type="text"
          placeholder={t("enterContactPerson")}
          name="contactPerson"
          value={newSupplier.contactPerson}
          onChange={handleChange}
          className="w-full"
        />
      </div>

      <div className="w-full">
        <LabelField htmlFor="phone">{t("phone")}</LabelField>
        <InputField
          type="text"
          placeholder={t("enterPhone")}
          name="phone"
          value={newSupplier.phone}
          onChange={handleChange}
          className="w-full"
        />
      </div>

      <div className="w-full">
        <LabelField htmlFor="partnerGroup">{t("partnerGroup")}</LabelField>
        <SelectField
          name="partnerGroup"
          value={newSupplier.partnerGroup}
          options={partnerGroupOptions}
          onChange={handleChange}
          disabled={poweredBy === "supplier" || poweredBy === "customer"}
          className="w-full"
        />
      </div>

      {/* Full width field */}
      <div className="w-full sm:col-span-2">
        <LabelField htmlFor="shippingAddress">{t("shippingAddress")}</LabelField>
        <InputField
          type="text"
          placeholder={t("enterShippingAddress")}
          name="shippingAddress"
          value={newSupplier.shippingAddress}
          onChange={handleChange}
          className="w-full"
        />
      </div>

    </div>
  );
}
