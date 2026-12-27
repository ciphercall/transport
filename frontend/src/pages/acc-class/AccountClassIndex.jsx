// General imports
import React, { useState, useMemo, useEffect } from 'react';
import Card from '@/components/ui/Card';
import Icon from '@/components/ui/Icon';
import Tooltip from '@/components/ui/Tooltip';
import Modal from '@/components/ui/Modal';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import Textinput from '@/components/ui/Textinput';
import Fileinput from '@/components/ui/Fileinput';
import Button from '@/components/ui/Button';
import Loading from '@/components/Loading';
import Alert from '@/components/ui/Alert';
import Checkbox from '@/components/ui/Checkbox';
import { toast } from 'react-toastify';
import EffectModal from '@/components/ui/EffectModal';

// New data table
import DataTable from 'react-data-table-component';

import { useSelector } from 'react-redux';
// For custom dark theme
import initTheme from '@/components/ui/data-table-component/CustomTheme';
//  for CSV
import ExportCSV from '@/components/ui/data-table-component/ExportCSV';
// for custom styles
import customStyles from '@/components/ui/data-table-component/CustomStyles';

// Services
import AccountClassService from '@/services/AccountClassService';

//specific
import Renderer from '@/components/ui/authorization/Renderer';
import permissions from '@/constant/permissions';
import { useTranslation } from 'react-i18next';

const AccountClassIndex = () => {
  const { t } = useTranslation('translation', {
    keyPrefix: 'accountClassPage',
  });

  // Columns for showing data
  const COLUMNS = [
    {
      name: t('id'),
      selector: (row) => row?.id,
      sortable: true,
      width: '4.5rem',
    },
    {
      name: t('className'),
      selector: (row) => row?.name,
      sortable: true,
      width: '12rem',
    },
    {
      name: t('description'),
      selector: (row) => row?.description,
      sortable: true,
      wrap: true,
    },
  ]?.map((item) => ({ ...item, center: true }));

  const columns = COLUMNS;

  // accClass list
  const [aclass, setAccountClass] = useState([]);

  const [getLoading, setGetLoading] = useState(false);

  const { darkMode } = useSelector((state) => state.layout);

  //  Call init theme like this
  initTheme();

  async function getAll() {
    setGetLoading(true);
    try {
      const data = await new AccountClassService().getAll();
      setAccountClass(data);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }

  // Runs once, to get data
  useEffect(() => {
    getAll();
  }, []);

  const data = useMemo(
    () =>
      aclass?.map((ac) => ({
        ...ac,
        action: ac?.id,
      })),
    [aclass]
  );

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);

  // UX state, for alerts and others
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});

  async function handleCreate(e) {
    e.preventDefault();

    setLoading(true);
    try {
      setSuccess('');
      setError('');
      setValMsgs({});

      const payload = new FormData();
      payload.append('name', name);
      payload.append('description', description);

      const data = await new AccountClassService().create(payload);

      const msg = t('createdSuccess');
      setSuccess(msg);
      await getAll();
      setShowCreateModal(false);
      toast.success(msg);

      setName('');
      setDescription('');
    } catch (err) {
      console.log(err);
      setError(t('somethingWentWrong'));
      setValMsgs(err?.response?.data?.errors);
    }
    setLoading(false);
  }
  return (
    <div>
      <h4>{t('accountClass')}</h4>
      <div className='flex justify-end my-2'>
        <Renderer permissions={[permissions.accClass.create]}>
          <Modal
            title={t('addAccountClass')}
            label={t('addAccountClass')}
            className='max-w-xl'
            themeClass='bg-primary-500'
            activeModal={showCreateModal}
            setActiveModal={() => setShowCreateModal(true)}
            onClose={() => setShowCreateModal(false)}
          >
            <form
              className='text-base text-slate-600 dark:text-slate-300'
              onSubmit={handleCreate}
            >
              <Textinput
                label={t('className')}
                placeholder={t('enterClassName')}
                type='text'
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Textarea
                label={t('description')}
                placeholder={t('descriptionPlaceholder')}
                type='text'
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              {success ? (
                <Alert label={success} className='alert-success my-2' />
              ) : null}
              {error ? (
                <Alert label={error} className='alert-danger my-2' />
              ) : null}

              <div className='flex justify-end'>
                <Button
                  className='my-2 btn-primary'
                  type='submit'
                  isLoading={loading}
                >
                  {t('create')}
                </Button>
              </div>
            </form>
          </Modal>
        </Renderer>
      </div>
      {getLoading ? (
        <Loading />
      ) : (
        <Card>
          <ExportCSV data={aclass} label={t('export')} />

          <DataTable
            // Must use the name solarzied
            theme={darkMode ? 'solarized' : 'default'}
            title={t('manageAccountClass')}
            columns={columns}
            // These two lines for fixed header and scroll size

            fixedHeader
            fixedHeaderScrollHeight='800px'
            data={data}
            // custom styles, imported above
            customStyles={customStyles}
            pagination
          />
        </Card>
      )}
    </div>
  );
};

export default AccountClassIndex;
