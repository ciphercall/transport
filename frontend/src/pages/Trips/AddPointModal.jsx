import { useState } from "react";
import { toast } from "react-toastify";
import Modal from "@/components/ui/Modal";
import { PlusIcon } from "@heroicons/react/16/solid";
import LoadUnloadFrom from "@/pages/Trips/from/LoadUnloadFrom";
import SettingAreaService from "@/services/SettingAreaService";
import { useTranslation } from "react-i18next";

const settingAreaService = new SettingAreaService();

export default function AddPointModal({
  type, // "load" | "unload"
  onPointAdded, // callback(newPoint) after success
}) {
  const { t, i18n } = useTranslation("translation", { keyPrefix: "tripBookingPage" });
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pointName, setPointName] = useState({
    tradeNameEnglish: "",
    tradeNameBangla: "",
    phone: "",
    dealerGroup: "",
    divisionId: "",
    districtId: "",
    upazilaId: "",
    shippingAddress: "",
  });

  const pointHandleChange = (e) => {
    const { name, value, type: inputType } = e.target;
    setPointName((prev) => ({
      ...prev,
      [name]: inputType === "number" ? Number(value) : value,
    }));
  };

  const handleSubmit = async () => {
    if (
      !pointName.tradeNameEnglish.trim() &&
      !pointName.tradeNameBangla.trim()
    ) {
      toast.error(t("enterPointNameError"));
      return;
    }

    const payload = {
      area_name_en: pointName.tradeNameEnglish || null,
      area_name_bn: pointName.tradeNameBangla || null,
      phone: pointName.phone || null,
      dealer_group: pointName.dealerGroup || null,
      division_id: pointName.divisionId || null,
      district_id: pointName.districtId || null,
      upazila_id: pointName.upazilaId || null,
      address: pointName.shippingAddress || null,
    };

    setLoading(true);
    try {
      const response = await settingAreaService.create(payload);
      const created = response?.data?.data || {};

      const newPoint = {
        value: created.id,
        label:
          i18n.resolvedLanguage === "bn"
            ? created.area_name_bn || pointName.tradeNameBangla || created.area_name_en || pointName.tradeNameEnglish
            : created.area_name_en || pointName.tradeNameEnglish || created.area_name_bn || pointName.tradeNameBangla,
      };

      // ✅ Notify parent: new point created, parent reloads areas & auto-selects
      onPointAdded(newPoint);

      toast.success(t("pointAddedSuccess"));
      handleClose();
    } catch (error) {
      console.error("Error adding point:", error);
      toast.error(t("pointAddError"));
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setShowModal(false);
    setPointName({
      tradeNameEnglish: "",
      tradeNameBangla: "",
      phone: "",
      dealerGroup: "",
      divisionId: "",
      districtId: "",
      upazilaId: "",
      shippingAddress: "",
    });
  };

  return (
    <>
      {/* ✅ Plus button to open modal */}
      <div
        onClick={() => setShowModal(true)}
        className="cursor-pointer rounded border border-green-500 bg-green-500 hover:bg-green-600"
        title={type === "load" ? t("addLoadPoint") : t("addUnloadPoint")}
      >
        <PlusIcon className="h-[38px] w-8 p-1 text-white" />
      </div>

      <Modal
        activeModal={showModal}
        onClose={handleClose}
        title={type === "load" ? t("addLoadPoint") : t("addUnloadPoint")}
        labelClass="hidden"
        themeClass="bg-slate-900 dark:bg-slate-800 dark:border-b dark:border-slate-700"
        centered
        className="max-w-3xl rounded-xl"
      >
        <LoadUnloadFrom
          showModal={type}
          pointName={pointName}
          pointHandleChange={pointHandleChange}
        />

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="float-end mt-6 block rounded bg-green-600 px-4 py-1 text-white hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? t("adding") : t("add")}
        </button>
      </Modal>
    </>
  );
}
