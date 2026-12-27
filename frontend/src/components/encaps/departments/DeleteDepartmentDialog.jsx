import { useTranslation } from "react-i18next";
import { useState } from 'react';
import DeleteDialog from '@/components/ui/DeleteDialog';
import DepartmentService from '@/services/DepartmentService';

const DeleteDepartmentDialog = ({ name, id, onSuccess }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  async function onConfirm() {
    try {
      const svc = new DepartmentService();
      const data = await svc.delete(id);

      await onSuccess();
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  return (
    <DeleteDialog
      confirmText={t("departmentPage.yes")}
      cancelText={t("departmentPage.no")}
      tooltipText={t("departmentPage.delete")}
      successMessage={t("departmentPage.deleted")}
      errorMessage={t("departmentPage.error")}
      open={open}
      setOpen={setOpen}
      title={t("departmentPage.delete")}
      label={t("departmentPage.delete")}
      labelClass='btn-danger'
      onConfirm={onConfirm}
      message={t("departmentPage.deleteMessage")}
    ></DeleteDialog>
  );
};

export default DeleteDepartmentDialog;
