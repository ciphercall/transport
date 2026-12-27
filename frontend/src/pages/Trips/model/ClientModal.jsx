import React, { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal.jsx";
import Renderer from "@/components/ui/authorization/Renderer.jsx";
import Menu from "@/pages/Trips/model/Menu.jsx";
import ClientFrom from "@/pages/Trips/from/ClientFrom.jsx";
import Card from "@/pages/Trips/Card.jsx";
import permissions from "@/constant/permissions.js";
import { PencilSquareIcon, TrashIcon } from "@heroicons/react/24/solid";
import { ChevronRightIcon } from "@heroicons/react/16/solid";
import TripServices from "@/services/TripServices.js";
import TripCustomerBillService from "@/services/TripCustomerBillService.js";
import { useTranslation } from "react-i18next";

const tripServices = new TripServices();

// Default empty client
const emptyClient = (tripId = "", customerId = "") => ({
  tripId,
  customerId,
  referenceName: "",
  referencePhone: "",
  tripType: "",
  loadPointIds: [],
  unloadPointIds: [],
  loadPointName: [],
  unloadPointName: [],
  note: "",
  ClientBill: [
    {
      head_id: "",
      date: new Date().toISOString().split("T")[0],
      voucher_number: "",
      phone: "",
      amount: "",
      note: "",
      status: "",
    },
  ],
});

// Normalize client data for form
const normalizeClientForForm = (client) => ({
  ...emptyClient(client.tripId, client.customerId),
  ...client,
  loadPointIds: Array.isArray(client.loadPointIds)
    ? client.loadPointIds.map((i) => Number(i?.value ?? i))
    : [],
  unloadPointIds: Array.isArray(client.unloadPointIds)
    ? client.unloadPointIds.map((i) => Number(i?.value ?? i))
    : [],
  ClientBill:
    client.ClientBill?.map((b) => ({
      id: b.id || null,
      head_id: b.head_id
        ? { value: Number(b.head_id), label: b.head_name }
        : "",
      date: b.date || new Date().toISOString().split("T")[0],
      voucher_number: b.voucher_number || "",
      phone: b.phone || "",
      amount: b.amount || "",
      note: b.note || "",
      status: b.status || "",
    })) || emptyClient().ClientBill,
});

// Prepare client data for backend
const prepareClientForSave = (client) => ({
  tripId: client.tripId || "",
  customerId: client.customerId || "",
  referenceName: client.referenceName || "",
  referencePhone: client.referencePhone || "",
  tripType: client.tripType || "",
  note: client.note || "",
  loadPointIds: client.loadPointIds || [],
  unloadPointIds: client.unloadPointIds || [],
  loadPointName: client.loadPointName || [],
  unloadPointName: client.unloadPointName || [],
  ClientBill: Array.isArray(client.ClientBill)
    ? client.ClientBill.map((b) => ({
        id: b.id || null,
        head_id:
          typeof b.head_id === "object" ? b.head_id.value : b.head_id || "",
        head_name:
          typeof b.head_id === "object" ? b.head_id.label : b.head_name || "",
        date: b.date || new Date().toISOString().split("T")[0],
        voucher_number: b.voucher_number || "",
        phone: b.phone || "",
        amount: Number(b.amount || 0),
        note: b.note || "",
        status: b.status || "",
      }))
    : [],
});

export default function ClientModal({
  className,
  data,
  handleReload,
  dealers,
  heads,
  tripFromData,
}) {
  const { t } = useTranslation();
  const [select, setSelect] = useState(null);
  const [savedClients, setSavedClients] = useState([]);
  const [formClient, setFormClient] = useState(emptyClient(data?.id, ""));
  const [editingIndex, setEditingIndex] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expandedRows, setExpandedRows] = useState({});

  useEffect(() => {
    if (Array.isArray(data?.clients)) setSavedClients(data.clients);
    setFormClient(emptyClient(data?.id, "")); // initialize with current tripId
  }, [data]);

  const handleAction = (value) => setSelect(value);
  const handleModalClose = () => {
    setSelect(null);
    setFormClient(emptyClient(data?.id, ""));
    setEditingIndex(null);
  };

  const toggleRow = (index) =>
    setExpandedRows((prev) => ({ ...prev, [index]: !prev[index] }));

  const handleEdit = (index) => {
    setFormClient(
      JSON.parse(JSON.stringify(normalizeClientForForm(savedClients[index]))),
    );
    setEditingIndex(index);
  };

  const handleDelete = async (index) => {
    const client = savedClients[index];

    try {
      await tripServices.SingleCusmoterBillDelete(data.id, client.customerId);

      // remove client from UI after delete success
      setSavedClients((prev) => prev.filter((_, i) => i !== index));
    } catch (err) {
      console.error("Full error:", err);
      if (err.response) {
        console.error("Server response:", err.response.data);
      }
    }
  };

  const handleFormSubmit = async () => {
    try {
      const payload = prepareClientForSave(formClient);

      console.log("Prepared Payload:", payload);

      if (editingIndex === null) {
        setLoading(true);
        // New client
        const response = await tripServices.SingleCustomerBillCreate(
          data.id,
          payload,
        );
        setSavedClients((prev) => [...prev, response || payload]);
        setLoading(false);
      } else {
        setLoading(true);
        // Edit existing client
        const response = await tripServices.SingleCustomerBillCreate(
          data.id,
          payload,
        );
        setSavedClients((prev) =>
          prev.map((c, i) =>
            i === editingIndex ? response || { ...c, ...payload } : c,
          ),
        );
        setLoading(false);
      }

      setFormClient(emptyClient(data?.id, "")); // reset form with current tripId
      setEditingIndex(null);
      await handleReload?.();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={className}>
      <Renderer
        permissions={
          permissions.tripInformation.TCMS
            ? [permissions.tripInformation.TCMS]
            : []
        }
      >
        <Menu
          actions={[
            {
              name: t("tripInformationPage.add_bill"),
              icon: "heroicons:plus",
              value: "add-bill",
              permission: "tripInformation.TCA",
            },
          ]}
          handleAction={handleAction}
        />
      </Renderer>

      <Modal
        activeModal={select === "add-bill"}
        onClose={handleModalClose}
        title={t("tripInformationPage.customer_management")}
        centered
        className="max-w-5xl rounded-xl"
        labelClass="hidden"
      >
        {select === "add-bill" && (
          <div className="space-y-4">
            {/* Customers Table */}
            <Card className="shadow-lg">
              <div className="mb-4 flex justify-between">
                <h3 className="text-lg font-medium text-gray-700">
                  {t("tripInformationPage.customers")} ({savedClients.length})
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-600 text-xs uppercase">
                      <th className="px-3 py-2">#</th>
                      <th className="px-3 py-2">
                        {t("tripInformationPage.customer")}
                      </th>
                      <th className="px-3 py-2">
                        {t("tripInformationPage.phone")}
                      </th>
                      <th className="px-3 py-2">
                        {t("tripInformationPage.trip")}
                      </th>
                      <th className="px-3 py-2">
                        {t("tripInformationPage.bills")}
                      </th>
                      <th className="px-3 py-2">
                        {t("tripInformationPage.total_amount")}
                      </th>
                      <th className="px-3 py-2 text-right">
                        {t("tripInformationPage.actions")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {savedClients.map((client, idx) => {
                      const total = client.ClientBill?.reduce(
                        (sum, b) => sum + Number(b.amount || 0),
                        0,
                      );
                      return (
                        <React.Fragment key={idx}>
                          <tr className="border-b bg-white hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700">
                            <td
                              className="cursor-pointer px-3 py-2"
                              onClick={() => toggleRow(idx)}
                            >
                              <ChevronRightIcon
                                className={`h-4 w-4 transition-transform ${expandedRows[idx] ? "rotate-90" : ""}`}
                              />
                            </td>
                            <td className="px-3 py-2">
                              {client.referenceName || "—"}
                            </td>
                            <td className="px-3 py-2">
                              {client.referencePhone || "—"}
                            </td>
                            <td className="px-3 py-2">
                              {client.tripType || "—"}
                            </td>
                            <td className="px-3 py-2">
                              {client.ClientBill?.length || 0}
                            </td>
                            <td className="px-3 py-2">
                              {total ? total.toLocaleString() : "—"}
                            </td>
                            <td className="flex justify-end gap-2 px-3 py-2 text-right">
                              <button
                                onClick={() => handleEdit(idx)}
                                className="rounded bg-amber-500 p-1 text-white"
                              >
                                <PencilSquareIcon className="h-4 w-4 transition-transform duration-300 ease-in-out hover:scale-125" />
                              </button>
                              <button
                                onClick={() => handleDelete(idx)}
                                className="rounded bg-red-500 p-1 text-white"
                              >
                                <TrashIcon className="h-4 w-4 transition-transform duration-300 ease-in-out hover:scale-125" />
                              </button>
                            </td>
                          </tr>

                          {/* Nested Bill Table */}
                          {expandedRows[idx] &&
                            client.ClientBill?.length > 0 && (
                              <tr>
                                <td colSpan={7} className="p-0">
                                  <table className="w-full border-t border-gray-300 text-sm">
                                    <thead className="bg-gray-200 text-xs uppercase dark:bg-green-400/20">
                                      <tr>
                                        <th className="px-3 py-2">
                                          {t("tripInformationPage.head")}
                                        </th>
                                        <th className="px-3 py-2">
                                          {t("tripInformationPage.date")}
                                        </th>
                                        <th className="px-3 py-2">
                                          {t(
                                            "tripInformationPage.voucher_number",
                                          )}
                                        </th>
                                        <th className="px-3 py-2">
                                          {t("tripInformationPage.phone")}
                                        </th>
                                        <th className="px-3 py-2">
                                          {t("tripInformationPage.amount")}
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {client.ClientBill.map((bill, bIdx) => (
                                        <tr
                                          key={bIdx}
                                          className="border-b bg-white hover:bg-gray-100 dark:bg-green-400/50"
                                        >
                                          <td className="px-3 py-2">
                                            {bill.head_name ||
                                              bill.head_id ||
                                              "—"}
                                          </td>
                                          <td className="px-3 py-2">
                                            {bill.date || "—"}
                                          </td>
                                          <td className="px-3 py-2">
                                            {bill.voucher_number || "—"}
                                          </td>
                                          <td className="px-3 py-2">
                                            {bill.phone || "—"}
                                          </td>
                                          <td className="px-3 py-2">
                                            {bill.amount?.toLocaleString() ||
                                              "0"}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </td>
                              </tr>
                            )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Form */}
            <Card className="space-y-4 shadow-lg">
              <h3 className="text-xl font-semibold text-gray-600">
                {editingIndex === null
                  ? t("tripInformationPage.add_customer")
                  : t("tripInformationPage.edit_customer")}
              </h3>
              <ClientFrom
                key={editingIndex !== null ? `edit-${editingIndex}` : "new"}
                index={0}
                clientFromData={formClient}
                setClientFromData={setFormClient}
                model={true}
                dealers={dealers}
                heads={heads}
                tripFromData={tripFromData}
                showDelete={false}
                isFirstClient={true}
              />
              <div className="flex justify-end gap-4">
                <button
                  onClick={() => {
                    setFormClient({ ...emptyClient(), ClientBill: [] });
                    setEditingIndex(null);
                  }}
                  className="rounded bg-red-400 px-6 py-2 text-white"
                >
                  {t("tripInformationPage.reset")}
                </button>
                <button
                  onClick={handleFormSubmit}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded bg-green-500 px-6 py-2 text-white disabled:opacity-70"
                >
                  {loading && (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                  )}

                  <span>
                    {loading
                      ? t("tripInformationPage.processing")
                      : editingIndex === null
                        ? t("tripInformationPage.save")
                        : t("tripInformationPage.update")}
                  </span>
                </button>
              </div>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
}
