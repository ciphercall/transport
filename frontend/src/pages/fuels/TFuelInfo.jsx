import { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import FuelService from "@/services/FuelService";
import { handleSweetAction } from "@/utils/handleSweetAction.js";
import TailwindPagination from "@/components/common/TailwindPagination.jsx";
import { actions } from "@/pages/fuels/action.js";
import TFuelTable from "@/pages/fuels/TFuelTable.jsx";
import TFuelFrom from "@/pages/fuels/from/TFuelFrom.jsx";
import View from "@/pages/fuels/View.jsx";
import clsx from "clsx";
import PrintTable from "@/pages/tp-vehicle/prints/PrintTable.jsx";
import { PrintColumns } from "./PrintCol";
import SpinnerSquare from "@/components/common/SpinnerSquare.jsx";
import ReloadButton from "@/components/ui/ReloadButton.jsx";
// Redux...Auto Sidebar Collapsed
import { handleSidebarCollapsed } from "@/store/layout";
import { useDispatch } from "react-redux";
import Renderer from "@/components/ui/authorization/Renderer.jsx";
import permissions from "@/constant/permissions.js";
import { useTranslation } from "react-i18next";

const fuelService = new FuelService();

export default function TFuelInfo() {
  const { t } = useTranslation();
  // Auto Sidebar Collapsed
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dispatch = useDispatch();

  const [fuel, setFuel] = useState([]);
  const [reloading, setReloading] = useState(false);
  const [show, setShow] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalContent, setModalContent] = useState(null);
  const [selected, setSelected] = useState({ data: null, action: null });
  const [print, setPrint] = useState(false);

  // 🔹 Fetch data
  const fetchTFuel = async () => {
    try {
      const fuels = await fuelService.getAll();

      console.log("FUELS:", fuels);

      setFuel(fuels);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTFuel();
  }, []);

  // ----------------------------- Reload for data ------------------------
  const handleReload = async () => {
    setReloading(true);
    await fetchTFuel();
    setReloading(false);
  };

  const handleModalAction = async (action, id) => {
    console.log(action, id);

    switch (action) {
      case "delete":
        await handleSweetAction({
          value: "delete",
          service: fuelService,
          id: id?.id,
          onSuccess: ({ id }) => {
            setFuel((prev) => prev.filter((v) => v.id !== id));
          },
        });
        break;

      case "edit":
        setModalTitle(t("fuelPage.edit"));
        setModalContent(
          <TFuelFrom
            handleReload={handleReload}
            setShow={setShow}
            poweredBy="edit"
            data={id}
          />,
        );
        setShow(true);
        break;

      case "view":
        setModalTitle(t("fuelPage.view"));
        setModalContent(<View data={id} />);
        setSelected({ data: id, action });
        setShow(true);
        break;
      default:
        console.warn("Unknown action:", action);
    }
  };

  const handleClick = () => {
    setModalTitle(t("fuelPage.add"));
    setModalContent(
      <TFuelFrom
        handleReload={handleReload}
        setShow={setShow}
        poweredBy="add"
      />,
    );
    setShow(true);
  };

  // --------------------------------------Auto Sidebar Collapsed--------------------------------------------
  useEffect(() => {
    dispatch(handleSidebarCollapsed(true));
    setIsDarkMode(
      window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches,
    );
    return () => {
      dispatch(handleSidebarCollapsed(false));
    };
  }, [dispatch]);

  const handlePrint = () => setPrint(!print);

  return (
    <div>
      {/*  Add + Print Btn*/}
      <div className="mb-4 flex items-center justify-end gap-3">
        <Renderer
          permissions={
            permissions.fuelInfo.print ? [permissions.fuelInfo.print] : []
          }
        >
          <button
            onClick={handlePrint}
            className={`rounded-md px-4 py-2 text-white transition-all duration-200 ${print ? "bg-amber-500 hover:bg-amber-600" : "bg-green-600 hover:bg-green-700"} `}
          >
            {t(print ? "fuelPage.table" : "fuelPage.print")}
          </button>
        </Renderer>
        <Renderer
          permissions={
            permissions.fuelInfo.create ? [permissions.fuelInfo.create] : []
          }
        >
          <button
            onClick={handleClick}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            + {t("fuelPage.add")}
          </button>
        </Renderer>
      </div>

      {/* Reload for data */}
      <div className="flex justify-between">
        <h2 className="mb-4 text-2xl font-semibold">{t("fuelPage.title")}</h2>
        {reloading && <SpinnerSquare />}
        <ReloadButton reloading={reloading} onClick={handleReload} />
      </div>

      {/* 🧾 Table or Print */}
      {print ? (
        <PrintTable
          data={fuel}
          columns={PrintColumns}
          documentTitle={t("fuelPage.list")}
          displayTitle={t("fuelPage.list")}
        />
      ) : (
        <TFuelTable
          actions={actions}
          setShow={setShow}
          poweredBy
          data={fuel}
          handleAction={handleModalAction}
        />
      )}

      {/* 🧩 Modal */}
      <Modal
        activeModal={show}
        onClose={() => setShow(false)}
        title={modalTitle}
        centered
        className={clsx(
          "max-w-xl rounded-xl",
          selected?.action === "view"
            ? "max-w-xl md:max-w-2xl"
            : "max-w-2xl md:max-w-4xl",
        )}
        labelClass="hidden"
      >
        {modalContent}
      </Modal>
    </div>
  );
}
