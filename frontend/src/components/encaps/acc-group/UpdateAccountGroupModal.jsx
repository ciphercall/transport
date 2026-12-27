import { useEffect, useState } from 'react';
import UpdateModal from '../../ui/UpdateModal';
import Textinput from '../../ui/Textinput';
import Fileinput from '../../ui/Fileinput';
import Checkbox from '@/components/ui/Checkbox';
import Select from '@/components/ui/Select';
// Alerts
import Alert from '../../ui/Alert';
import { toast } from 'react-toastify';
import Textarea from '@/components/ui/Textarea';
import AccountGroupService from '@/services/AccountGroupService';
import AccountClassService from '@/services/AccountClassService';
import { useTranslation } from 'react-i18next';

const UpdateAccountGroupModal = ({ details, onSuccess, onOpen }) => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'accountGroupPage',
  });
  const [open, setOpen] = useState(false);

  // Supplementary form states
  const [aclass, setAccountClass] = useState([]);

  // Form state
  const [name, setName] = useState('');
  const [classId, setClassId] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (details) {
      setName(details.name || '');
      setClassId(details.accountClass?.id || '');
      setDescription(details.description || '');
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

      const payload = new FormData();
      payload.append('_method', 'PATCH');
      payload.append('name', name);
      payload.append('classId', classId);
      payload.append('description', description);

      const svc = new AccountGroupService();
      const data = await svc.update(details?.id, payload);

      setOpen(false);
      const msg = t('updatedSuccess');
      setSuccess(msg);
      await onSuccess();
      toast.success(msg);
    } catch (err) {
      setError(t('somethingWentWrong'));
      console.log(err);
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }

  // Helper data
  async function getSupplements() {
    try {
      const classData = await new AccountClassService().getAll();

      const cls = classData?.map((acl) => ({
        label: acl?.name,
        value: acl?.id,
      }));

      setAccountClass(cls);
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(() => {
    if (open) {
      onOpen();
      getSupplements();
    }
  }, [open]);

  return (
    <UpdateModal
      className='max-w-xl'
      open={open}
      setOpen={setOpen}
      onConfirm={onConfirm}
      loading={loading}
      title={t('updateAccountGroup')}
      label={t('update')}
    >
      <form className='text-base text-slate-600 dark:text-slate-300'>
        <Textinput
          label={t('groupName')}
          placeholder={t('enterGroupName')}
          type='text'
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Select
          label={t('accountClass')}
          placeholder={t('selectClass')}
          options={aclass}
          value={classId}
          onChange={(e) => setClassId(e.target.value)}
          required
        />
        <Textarea
          label={t('description')}
          placeholder={t('descriptionPlaceholder')}
          type='text'
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </form>
    </UpdateModal>
  );
};

export default UpdateAccountGroupModal;
