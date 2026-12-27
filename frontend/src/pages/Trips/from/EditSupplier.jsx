import {
  SelectField,
  LabelField,
  InputField,
  TextareaField,
} from "@/components/ui/FromField.jsx";
import { useEffect, useState } from "react";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import TripServices from "@/services/TripServices.js";
import { useTranslation } from "react-i18next";

const tripServices = new TripServices();

export default function EditSupplier({ data = [], onClose, handleReload }) {
  const { t } = useTranslation();
  const [fromData, setFromData] = useState([]);
  const [loading, setLoading] = useState(false);

  console.log("data", data.suppliers);

  const { expensesAllData, suppliersData, fetchData } = useGlobalData();

  useEffect(() => {
    if (expensesAllData.length === 0) fetchData("expenseNames");
    if (suppliersData.length === 0) fetchData("suppliers");
  }, []);

  useEffect(() => {
    if (!data?.suppliers?.length) return;

    const mapped = data.suppliers.map((item) => ({
      id: item.id,
      tripId: data.id,
      supplierId: item.supplier.id,
      accountLedgerId: item.accountLedgerName.id,
      voucher_number: item.voucher_number,
      date: item.date,
      amount: item.amount,
      note: item.note,
    }));

    setFromData(mapped);
  }, [data]);

  const handleChange = (index, e) => {
    const { name, value } = e.target;

    setFromData((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [name]: value,
      };
      return updated;
    });
  };

  const handleSubmit = async () => {
    const payload = {
      items: { ...fromData },
    };

    try {
      setLoading(true);
      const res = await tripServices.SingleSupplierBillUpdate(payload);
      console.log("res", res);
      onClose();
      handleReload();
      setLoading(false);
    } catch (err) {
      console.log("err", err);
    }
  };

  return (
    <div>
      {fromData?.map((item, index) => (
        <div key={item.id} className="rounded border-b bg-green-500/10 p-2">
          <p className="mb-2 border-b border-gray-500 pb-1 text-xl font-bold">
            {t("tripInformationPage.supplier")}: {index + 1}
          </p>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Supplier */}
            <div>
              <LabelField>{t("tripInformationPage.supplier")}</LabelField>
              <SelectField
                name="supplierId"
                options={suppliersData}
                value={item.supplierId}
                onChange={(e) => handleChange(index, e)}
                placeholder={t("tripInformationPage.select_supplier")}
              />
            </div>

            {/* Account Ledger */}
            <div>
              <LabelField>{t("tripInformationPage.bill_type")}</LabelField>
              <SelectField
                name="accountLedgerId"
                options={expensesAllData}
                value={item.accountLedgerId}
                onChange={(e) => handleChange(index, e)}
                placeholder={t("tripInformationPage.select_bill_type")}
              />
            </div>

            {/* Voucher */}
            <div>
              <LabelField>{t("tripInformationPage.voucher_number")}</LabelField>
              <InputField
                name="voucher_number"
                value={item.voucher_number}
                onChange={(e) => handleChange(index, e)}
              />
            </div>

            {/* Date */}
            <div>
              <LabelField>{t("tripInformationPage.date")}</LabelField>
              <InputField
                name="date"
                type="date"
                value={item.date}
                onChange={(e) => handleChange(index, e)}
              />
            </div>

            {/* Amount */}
            <div>
              <LabelField>{t("tripInformationPage.amount")}</LabelField>
              <InputField
                type="number"
                name="amount"
                value={item.amount}
                onChange={(e) => handleChange(index, e)}
              />
            </div>

            {/* Note */}
            <div>
              <LabelField>{t("tripInformationPage.note")}</LabelField>
              <TextareaField
                name="note"
                value={item.note}
                onChange={(e) => handleChange(index, e)}
              />
            </div>
          </div>
        </div>
      ))}

      <div className="mt-4 flex justify-end border-t border-slate-200 p-4 dark:border-slate-700">
        <button
          className="mx-auto mt-6 flex items-center justify-center gap-2 rounded bg-blue-500 px-4 py-2 text-white disabled:opacity-70"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
          )}
          {loading
            ? t("tripInformationPage.updating")
            : t("tripInformationPage.update")}
        </button>
      </div>
    </div>
  );
}
