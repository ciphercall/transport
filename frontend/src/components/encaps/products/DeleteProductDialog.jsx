import { useState } from "react";
import DeleteDialog from "../../ui/DeleteDialog";
import ProductService from "@/services/ProductService";
import { useTranslation } from "react-i18next";

const DeleteProductDialog = ({ name, id, onSuccess }) => {
  const { t } = useTranslation("translation", { keyPrefix: "productPage" });
  const [open, setOpen] = useState(false);

  async function onConfirm() {
    try {
      const svc = new ProductService();
      const data = await svc.delete(id);

      await onSuccess();
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  return (
    <DeleteDialog
      open={open}
      setOpen={setOpen}
      title={t("delete")}
      label={t("delete")}
      onConfirm={onConfirm}
      message={t("delete_confirmation")}
    ></DeleteDialog>
  );
};

export default DeleteProductDialog;
