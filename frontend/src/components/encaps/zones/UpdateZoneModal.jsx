import { useEffect, useState } from 'react';
import UpdateModal from '../../ui/UpdateModal';
import Textinput from '../../ui/Textinput';
import Fileinput from '../../ui/Fileinput';
import Checkbox from '@/components/ui/Checkbox';
import Select from '@/components/ui/Select';
import Select2 from 'react-select';

// Alerts
import Alert from '../../ui/Alert';
import { toast } from 'react-toastify';
import Textarea from '@/components/ui/Textarea';
import ZoneService from '@/services/ZoneService';
import LocationService from '@/services/LocationService';
import { useTranslation } from 'react-i18next';

const UpdateZoneModal = ({ details, onSuccess, onOpen }) => {
  const { t } = useTranslation('translation', { keyPrefix: 'zonePage' });
  const [open, setOpen] = useState(false);
  // sup
  const [district, setDistrict] = useState(null);
  const [selectedDistricts, setSelectedDistricts] = useState([]);
  const [districts, setDistricts] = useState([]);

  // Form state
  const [zoneName, setZoneName] = useState('');
  const [zonalInCharge, setZonalInCharge] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (details) {
      setZoneName(details.zoneName || '');
      setDistrict(
        districts?.find((dis) => dis?.value === details?.district?.id) || null
      );
      setZonalInCharge(details.zonalInCharge || '');
      setNote(details.note || '');
    }
  }, [details, districts]);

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

      if (selectedDistricts.length === 0) {
        throw new Error(t('selectDistrictError'));
      }

      const payload = new FormData();
      payload.append('_method', 'PATCH');
      payload.append('zoneName', zoneName);

      selectedDistricts.forEach((dis) => {
        payload.append('districtIds[]', dis?.value);
      });

      payload.append('zonalInCharge', zonalInCharge);
      payload.append('note', note);

      const svc = new ZoneService();
      const data = await svc.update(details?.id, payload);

      setOpen(false);
      const msg = t('updatedSuccess');
      setSuccess(msg);
      await onSuccess();
      toast.success(msg);
    } catch (err) {
      setError(err?.message || t('somethingWentWrong'));
      console.log(err);
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }

  async function getSupplements() {
    try {
      const disData = await new LocationService().getDistricts();

      const dis = disData?.map((dis) => ({
        label: dis?.name,
        value: dis?.id,
      }));

      setDistricts(dis);
    } catch (err) {
      console.log(err);
    }
  }

  // populate selected districts from details
  function popSelectedDistricts(data) {
    const tempDistricts = data?.districts?.map((dis) => ({
      value: dis?.id,
      label: dis?.name,
    }));

    setSelectedDistricts(tempDistricts);
  }

  useEffect(() => {
    if (open) {
      onOpen();
      getSupplements();
    }
  }, [open]);

  useEffect(() => {
    popSelectedDistricts(details);
  }, [details]);

  return (
    <UpdateModal
      className='max-w-xl'
      open={open}
      setOpen={setOpen}
      onConfirm={onConfirm}
      loading={loading}
      title={t('updateZone')}
      label={t('update')}
    >
      <form className='text-base text-slate-600 dark:text-slate-300'>
        <Textinput
          label={t('zone')}
          placeholder={t('enterZoneName')}
          type='text'
          value={zoneName}
          onChange={(e) => setZoneName(e.target.value)}
          required
        />
        <div className='my-2'>
          <label className='form-label'>{t('districts')}</label>
          <Select2
            className='react-select'
            classNamePrefix='select'
            options={districts}
            value={selectedDistricts}
            onChange={setSelectedDistricts}
            isMulti
            placeholder={t('selectDistricts')}
          />
        </div>
        <Textinput
          label={t('zonalInCharge')}
          placeholder={t('zonalInCharge')}
          type='text'
          value={zonalInCharge}
          onChange={(e) => setZonalInCharge(e.target.value)}
        />
        <Textarea
          label={t('note')}
          placeholder={t('notePlaceholder')}
          type='text'
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </form>
    </UpdateModal>
  );
};

export default UpdateZoneModal;
