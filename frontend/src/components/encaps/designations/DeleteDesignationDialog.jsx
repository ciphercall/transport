import { useTranslation } from "react-i18next";
import { useState } from 'react';
import DeleteDialog from '@/components/ui/DeleteDialog';
import DesignationService from '@/services/DesignationService';

const DeleteDesignationDialog = ({ name, id, onSuccess }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  async function onConfirm() {
    try {
      const svc = new DesignationService();
      const data = await svc.delete(id);

      await onSuccess();
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  return (
    <DeleteDialog
      confirmText={t("designationPage.yes")}
      cancelText={t("designationPage.no")}
      tooltipText={t("designationPage.delete")}
      successMessage={t("designationPage.deleted")}
      errorMessage={t("designationPage.error")}
      open={open}
      setOpen={setOpen}
      title={t("designationPage.delete")}
      label={t("designationPage.delete")}
      labelClass='btn-danger'
      onConfirm={onConfirm}
      message={t("designationPage.deleteMessage")}
    ></DeleteDialog>
  );
};

export default DeleteDesignationDialog;
