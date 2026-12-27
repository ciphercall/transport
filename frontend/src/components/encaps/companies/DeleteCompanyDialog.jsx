import { useTranslation } from "react-i18next";
import { useState } from 'react';
import CompanyService from '@/services/CompanyService';
import DeleteDialog from '@/components/ui/DeleteDialog';

const DeleteCompanyDialog = ({ name, id, onSuccess }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  async function onConfirm() {
    try {
      const svc = new CompanyService();
      const data = await svc.delete(id);

      await onSuccess();
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  return (
    <DeleteDialog
      confirmText={t("companyPage.yes")}
      cancelText={t("companyPage.no")}
      tooltipText={t("companyPage.delete")}
      successMessage={t("companyPage.deleted")}
      errorMessage={t("companyPage.error")}
      open={open}
      setOpen={setOpen}
      title={t("companyPage.delete")}
      label={t("companyPage.delete")}
      labelClass='btn-danger'
      onConfirm={onConfirm}
      message={t("companyPage.deleteMessage")}
    ></DeleteDialog>
  );
};

export default DeleteCompanyDialog;
