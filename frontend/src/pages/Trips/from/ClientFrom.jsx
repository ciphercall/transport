import { useState, useEffect } from "react";
import {
  LabelField,
  SelectField,
  TextareaField,
  InputField,
} from "@/components/ui/FromField.jsx";
import { clients } from "@/data/selectDemoData";
import BillFrom from "@/pages/Trips/from/BillFrom.jsx";
import Card from "@/pages/Trips/Card.jsx";
import { PlusIcon, TrashIcon } from "@heroicons/react/16/solid";
import { toast } from "react-toastify";
import Modal from "@/components/ui/Modal";
import AddSupplierAndCustomer from "@/pages/Trips/from/AddSupplierAndCustomer.jsx";
import { useGlobalData } from "@/context/GlobalDataContext.jsx";
import LoadUnloadPoints from "@/pages/Trips/LoadUnloadPoints.jsx";
import Error from "@/pages/Trips/from/Error.jsx";
import clsx from "clsx";
import DealerService from "@/services/DealerService.js";
import { useTranslation } from "react-i18next";

const todayDate = new Date().toISOString().split("T")[0];

export default function ClientFrom({
  clientFromData,
  setClientFromData,
  isReset,
  heads,
  onDelete,
  showDelete,
  tripFromData,
  isFirstClient,
  validation,
  index = 0,
  model,
}) {
  const { t } = useTranslation("translation", { keyPrefix: "tripBookingPage" });
  const [showModal, setShowModal] = useState(false);
  const [addedClients, setAddedClients] = useState([]);
  const [dealerList, setDealerList] = useState([]);

  const { customerData, fetchData } = useGlobalData();

  useEffect(() => {
    if (customerData.length === 0) fetchData("customers");
  }, []);

  const allClients = [...clients, ...addedClients];

  const [billForms, setBillForms] = useState(
    clientFromData.ClientBill?.length > 0
      ? clientFromData.ClientBill
      : [
          {
            head_id: "",
            date: todayDate,
            voucher_number: "",
            amount: "",
          },
        ],
  );

  useEffect(() => {
    if (clientFromData.ClientBill && clientFromData.ClientBill.length > 0) {
      setBillForms(clientFromData.ClientBill);
    } else {
      setBillForms([
        {
          head_id: "",
          date: todayDate,
          voucher_number: "",
          amount: "",
        },
      ]);
    }
  }, [clientFromData.ClientBill]);

  const updateBillForms = (newBills) => {
    setBillForms(newBills);
    setClientFromData((prev) => ({
      ...prev,
      ClientBill: newBills,
    }));
  };

  const handleBillChange = (index, updatedData) => {
    const newBills = [...billForms];
    newBills[index] = updatedData;
    updateBillForms(newBills);
  };

  const handleAddBill = () => {
    const lastBill = billForms[billForms.length - 1];
    if (!lastBill.head_id || !lastBill.voucher_number || !lastBill.amount) {
      toast.error(t("fillRequiredBeforeBill"));
      return;
    }

    updateBillForms([
      ...billForms,
      {
        head_id: "",
        date: todayDate,
        voucher_number: "",
        amount: "",
      },
    ]);
  };

  const handleDeleteBill = (index) => {
    updateBillForms(billForms.filter((_, i) => i !== index));
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;

    if (name === "customerId") {
      const selectedDealer = dealerList.find((d) => d.id === Number(value));

      setClientFromData((prev) => ({
        ...prev,
        customerId: Number(value),
        referenceName: selectedDealer?.tradeName || "",
        referencePhone: selectedDealer?.phone || "",
      }));
    } else {
      setClientFromData((prev) => ({
        ...prev,
        [name]: type === "number" ? Number(value) : value,
      }));
    }
  };

  const handleAddClient = (clientLabel) => {
    const maxValue = allClients.reduce(
      (max, client) => (client.value > max ? client.value : max),
      0,
    );

    const newClient = {
      value: maxValue + 1,
      label: clientLabel,
    };

    setAddedClients((prev) => [...prev, newClient]);
    setClientFromData((prev) => ({
      ...prev,
      customerId: newClient.value,
    }));
  };

  useEffect(() => {
    const fetchDealers = async () => {
      try {
        const res = await new DealerService().getCustomerPartnerDealList();
        setDealerList(res || []);
      } catch (err) {
        console.error(err);
      }
    };

    fetchDealers();
  }, []);

  return (
    <div className="md:bg-green-500/10 shadow-lg">
      <div className="relative rounded-lg md:border border-gray-500 md:p-5">
        {showDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="absolute right-3 top-3 z-10 rounded-full bg-red-500 p-1 px-2 text-sm text-white hover:bg-red-600"
          >
            {t("deleteCustomer")}
          </button>
        )}

        {/* ✅ Global "at least 1 customer" error — show on first card only */}
        {index === 0 && validation?.clients && (
          <Error error={validation.clients} />
        )}

        <div
          className={clsx(
            model
              ? "grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
              : "grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4",
          )}
        >
          {/* Customer Select */}
          <div>
            <LabelField htmlFor="customerId">{t("selectCustomer")}</LabelField>
            <div className="flex items-center justify-between gap-2">
              <SelectField
                name="customerId"
                options={customerData}
                placeholder={t("selectClient")}
                className="w-full"
                value={clientFromData.customerId || ""}
                onChange={handleChange}
              />
              <div
                onClick={() => setShowModal(true)}
                className="cursor-pointer rounded border border-green-500 bg-green-500 hover:bg-green-600"
              >
                <PlusIcon className="h-[38px] w-8 p-1 text-white" />
              </div>
            </div>
            {validation?.[`client_${index}_customerId`] && (
              <Error error={validation[`client_${index}_customerId`]} />
            )}
          </div>

          {/* Load & Unload Points */}
          <LoadUnloadPoints
            tripFromData={clientFromData}
            setTripFromData={setClientFromData}
            index={index}
            validation={validation}
            disabled={isFirstClient}
            model={model}
          />

          {/* Reference Name */}
          <div>
            <LabelField htmlFor="referenceName">{t("referenceName")}</LabelField>
            <InputField
              type="text"
              name="referenceName"
              value={clientFromData.referenceName || ""}
              onChange={handleChange}
              placeholder={t("referenceName")}
            />
            {validation?.[`client_${index}_referenceName`] && (
              <Error error={validation[`client_${index}_referenceName`]} />
            )}
          </div>

          {/* Trip Type */}
          <div>
            <LabelField htmlFor="tripType">{t("tripType")}</LabelField>
            <SelectField
              name="tripType"
              options={[
                { value: "up", label: t("up") },
                { value: "down", label: t("down") },
              ]}
              placeholder={t("selectTripType")}
              value={clientFromData.tripType || ""}
              onChange={handleChange}
            />
            {validation?.[`client_${index}_tripType`] && (
              <Error error={validation[`client_${index}_tripType`]} />
            )}
          </div>

          {/* Reference Phone */}
          <div>
            <LabelField htmlFor="referencePhone">{t("referencePhone")}</LabelField>
            <InputField
              type="text"
              name="referencePhone"
              value={clientFromData.referencePhone || ""}
              onChange={handleChange}
              placeholder={t("referencePhone")}
            />
          </div>

          {/* Notes */}
          <div>
            <LabelField htmlFor="note">{t("notes")}</LabelField>
            <TextareaField
              name="note"
              value={clientFromData.note || ""}
              onChange={handleChange}
              placeholder={t("notes")}
            />
          </div>
        </div>

        {/* ✅ Bill forms — use billIndex to avoid shadowing outer index */}
        {billForms.map((billData, billIndex) => (
          <div key={billIndex} className="relative">
            {billForms.length > 1 && (
              <button
                type="button"
                onClick={() => handleDeleteBill(billIndex)}
                className="absolute right-5 top-5 z-10 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
              >
                <TrashIcon className="h-5 w-5" />
              </button>
            )}

            {billIndex === billForms.length - 1 && (
              <button
                type="button"
                onClick={handleAddBill}
                className="absolute right-5 top-5 z-10 flex gap-1 rounded-full bg-green-500 p-1 px-2 text-sm text-white hover:bg-green-600"
              >
                <span className="hidden md:block">{t("addBill")}</span> <PlusIcon className="h-5 w-5" />
              </button>
            )}

            {/* ✅ At least 1 bill error */}
            {validation?.[`client_${index}_bill`] && billIndex === 0 && (
              <Error error={validation[`client_${index}_bill`]} />
            )}

            <BillFrom
              title={`${billIndex + 1}. ${t("billingHead")}`}
              billFromData={billData}
              setBillFromData={(data) => handleBillChange(billIndex, data)}
              type="client"
              heads={heads}
              // ✅ pass bill-level errors down
              validation={{
                head_id:
                  validation?.[`client_${index}_bill_${billIndex}_head_id`],
                voucher_number:
                  validation?.[
                    `client_${index}_bill_${billIndex}_voucher_number`
                  ],
                phone: validation?.[`client_${index}_bill_${billIndex}_phone`],
                amount:
                  validation?.[`client_${index}_bill_${billIndex}_amount`],
              }}
            />
          </div>
        ))}

        <Modal
          activeModal={showModal}
          onClose={() => setShowModal(false)}
          title={t("addNewClient")}
          labelClass="hidden"
          centered
          className="max-w-xl rounded-xl"
        >
          <AddSupplierAndCustomer
            onClose={() => setShowModal(false)}
            onAdd={handleAddClient}
            poweredBy="customer"
          />
        </Modal>
      </div>
    </div>
  );
}
