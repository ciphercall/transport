import { useTranslation } from "react-i18next";
import { useState } from 'react';
import DeleteDialog from '../../ui/DeleteDialog';

import UserService from '@/services/UserService';

const DeleteUserDialog = ({ name, id, onSuccess }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  async function onConfirm() {
    try {
      const svc = new UserService();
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
      title={t("userPage.delete")}
      label={t("userPage.delete")}
      onConfirm={onConfirm}
      message={t("userPage.deleteMessage")}
      confirmText={t("userPage.yes")}
      cancelText={t("userPage.no")}
      tooltipText={t("userPage.delete")}
      successMessage={t("userPage.deleted")}
      errorMessage={t("userPage.error")}
    ></DeleteDialog>
  );
};

export default DeleteUserDialog;
