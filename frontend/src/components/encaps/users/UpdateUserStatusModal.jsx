import { useTranslation } from "react-i18next";
import { useEffect, useState } from 'react';
import Select from '@/components/ui/Select';
import Alert from '../../ui/Alert';
import { toast } from 'react-toastify';
import StatusUpdateModal from '@/components/ui/StatusUpdateDialog'; // Update the import statement

// user service
import RoleService from '@/services/RoleService';
import UserService from '@/services/UserService';

const UpdateUserStatusModal = ({ details, onSuccess, onOpen, label }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  // Form state
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (details) {
      setStatus(details.status || '');
    }
  }, [details]);

  // UX state
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});

  async function onConfirm() {
    setLoading(true);
    try {
      setSuccess('');
      setError('');

      const svc = new UserService();
      const data = await svc.updateStatus(details?.id, status);
      setOpen(false);

      const msg = t("userPage.statusUpdated");
      setSuccess(msg);
      await onSuccess();
      toast.success(msg);
    } catch (err) {
      setError(t("userPage.error"));
      console.log(err);
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (open) {
      onOpen();
    }
  }, [open]);

  return (
    <StatusUpdateModal
      open={open}
      setOpen={setOpen}
      status={Number(details?.status) ? "Active" : "Inactive"}
      tooltipText={t("userPage.changeStatus")}
      onConfirm={onConfirm}
      loading={loading}
      title={t("userPage.update")}
      label={label}
    >
      <form className='text-base text-slate-600 dark:text-slate-300'>
        <Select
          label={t("userPage.status")}
          placeholder={t("userPage.selectStatus")}
          value={status}
          onChange={e => setStatus(e.target.value)}
          options={[
            { label: t("userPage.active"), value: 1 },
            { label: t("userPage.inactive"), value: 0 }
          ]}
          className='my-4'
        />
      </form>
    </StatusUpdateModal>
  );
};

export default UpdateUserStatusModal;
