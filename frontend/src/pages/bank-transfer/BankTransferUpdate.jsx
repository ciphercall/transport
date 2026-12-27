import { useEffect, useState } from 'react';
import Select from '../../components/ui/Select';
import Textinput from '../../components/ui/Textinput';
import Fileinput from '@/components/ui/Fileinput';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import Loading from '@/components/Loading';
import Alert from '@/components/ui/Alert';
import DealerService from '@/services/DealerService';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Icon from '@/components/ui/Icon';
import Card from '@/components/ui/Card';
import Checkbox from '@/components/ui/Checkbox';
//import FlockService from '@/services/FlockService';
import Select2 from 'react-select';
import CompanyService from '@/services/CompanyService';
import SectorService, { sectorLabel } from '@/services/SectorService';
import BankListService from '@/services/BankListService';
import BankTransferInfoService from '@/services/BankTransferInfoService';
import AccountLedgerNameService from '@/services/AccountLedgerNameService';
import { useTranslation } from 'react-i18next';

const BankTransferUpdate = () => {
  const { t } = useTranslation('translation', { keyPrefix: 'bankTransferPage' });
  const navigate = useNavigate();
  const params = useParams();
  const id = params.id;
  //const { id } = params;

  const [details, setDetails] = useState(null);

  // Supplementary form states
  const [companies, setCompanies] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [banks, setBanks] = useState([]);
  const [banklists, setBankLists] = useState([]);
  const [heads, setHeads] = useState([]);

  // Form state
  const [btrId, setBtrId] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [sectorId, setSectorId] = useState('');
  const [headId, setHeadId] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [bankIdFrom, setBankIdFrom] = useState('');
  const [bankIdTo, setBankIdTo] = useState('');
  const [transactionDate, setTransactionDate] = useState('');
  const [transferType, setTransferType] = useState('');
  const [trPurpose, setTrPurpose] = useState('');
  const [modeOfTransfer, setModeOfTransfer] = useState('');
  const [amount, setAmount] = useState('');
  const [chequeNo, setChequeNo] = useState('');
  const [chequeDate, setChequeDate] = useState('');
  const [note, setNote] = useState('');
  const [entryBy, setEntryBy] = useState('');
  const [appBy, setAppBy] = useState('');
  const [status, setStatus] = useState('');
  const [toBankBalance, setToBankBalance] = useState(0);
  const [fromBankBalance, setFromBankBalance] = useState(0);
  const [bankToOptions, setBankToOptions] = useState('');
  const [transferId, setTransferId] = useState('');

  useEffect(() => {
    if (details) {
      setBtrId(details.btrId || '');
      setCompanyId(details.company?.id || '');
      setSectorId(details.sector?.id || '');
      setBankIdTo(details.bankTo?.id || '');
      setBankIdFrom(details.bankFrom?.id || '');
      setHeadId(details.accountLedgerName?.id || '');
      setTransactionId(details.transactionId || '');
      setTransactionDate(details.transactionDate || '');
      setTransferType(details.transferType || '');
      setTrPurpose(details.trPurpose || '');
      setModeOfTransfer(details.modeOfTransfer || '');
      setAmount(details.amount || '');
      setChequeNo(details.chequeNo || '');
      setChequeDate(details.chequeDate || '');
      setNote(details.note || '');
      setEntryBy(details.entryBy || '');
      setAppBy(details.appBy || '');
      setStatus(details.status || '');

      setToBankBalance(details.toBankBalance || '');
      setFromBankBalance(details.fromBankBalance || '');
      setBankToOptions(details.bankToOptions || '');
      setTransferId(details.transferId || '');
    }
  }, [details]);

  // UX state
  const [success, setSuccess] = useState('');
  const [readLoading, setReadLoading] = useState(false);
  const [uLoading, setULoading] = useState(false);
  const [error, setError] = useState('');
  const [valMsgs, setValMsgs] = useState({});
  const [loading, setLoading] = useState(false);

  async function handleUpdate(e) {
    e.preventDefault();

    setULoading(true);
    try {
      setSuccess('');
      setError('');

      const payload = new FormData();
      payload.append('_method', 'PATCH');
      payload.append('companyId', companyId);
      payload.append('sectorId', sectorId);
      payload.append('headId', headId);
      payload.append('transactionId', transactionId);
      payload.append('bankIdFrom', bankIdFrom);
      payload.append('bankIdTo', bankIdTo);
      payload.append('transactionDate', transactionDate);
      payload.append('transferType', transferType);
      payload.append('trPurpose', trPurpose);
      payload.append('modeOfTransfer', modeOfTransfer);
      payload.append('amount', amount);
      payload.append('chequeNo', chequeNo);
      payload.append('chequeDate', chequeDate);
      payload.append('note', note);
      payload.append('entryBy', entryBy);
      payload.append('appBy', appBy);
      payload.append('status', status);

      const svc = new BankTransferInfoService();
      const data = await svc.update(details?.id, payload);
      const msg = t('messages.updated');
      setSuccess(msg);
      toast.success(msg);
      navigate('/bt-infos');
    } catch (err) {
      setError(t('messages.error'));
      console.log(err);
      setValMsgs(err?.response?.data?.errors);
    }
    setULoading(false);
  }

  async function getOne(id) {
    setReadLoading(true);
    try {
      const data = await new BankTransferInfoService().getOne(id);
      setDetails(data);
    } catch (err) {
      console.log(err);
    }
    setReadLoading(false);
  }
  // Helper data
  async function getSupplements() {
    try {
      const comData = await new CompanyService().getAll();
      const secData = await new SectorService().getSecList();
      const bankData = await new BankListService().getBankList();
      const bankListData = await new BankListService().getBankList();
      const headData = await new AccountLedgerNameService().getAll();

      console.log('companyId', companyId);
      console.log('comData', comData);
      console.log('secData', secData);
      console.log('Bank Data:', bankData);
      console.log('Bank list', bankListData);

      const coms = comData?.map((com) => ({
        label: com?.nameEn,
        value: com?.id,
      }));

      const secs = secData?.map((sec) => ({
        // `Name (code)` — sectorCode is read-only (HRM sync).
        label: `${sectorLabel(sec)} (${ 
          !!Number(sec?.isSalesPoint) ? t('supplements.salesPoint') : t('supplements.notSalesPoint')
        })`,
        value: sec?.id,
        code: sec?.sectorCode ?? '',
      }));

      const bans = bankData?.map((ban) => ({
        label: ban?.bankName,
        value: ban?.id,
        // comId: ban?.company?.id,
      }));

      const banls = bankListData?.map((banl) => ({
        label: banl?.bankName,
        value: banl?.id,
        // comFId: banl?.company?.id,
      }));

      const ahds = headData?.map((ahd) => ({
        label: ahd?.name,
        value: ahd?.id,
      }));

      setCompanies(coms);
      setSectors(secs);
      setBanks(bans);
      setBankLists(banls);
      setHeads(ahds);
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(() => {
    getOne(id);
    getSupplements();
  }, []);

  //
  // useEffect(() => {
  //   const data = banklists?.filter((c) => c?.comFId === parseInt(companyId));
  //   console.log('dddd', data);

  //   const filtered = data?.filter((c) => c?.value !== parseInt(bankIdFrom));

  //   // Set an empty option followed by the filtered options
  //   setBankToOptions(filtered);

  //   console.log('filtered', filtered);
  // }, [banklists, bankIdFrom]);

  //without company validation
  useEffect(() => {
    const filtered = banklists?.filter(
      (c) => c?.value !== parseInt(bankIdFrom)
    );
    setBankToOptions(filtered);

    console.log('Filtered Banks:', filtered);
  }, [banklists, bankIdFrom]);

  if (readLoading) return <Loading />;

  return (
    <>
      <div className='flex justify-end my-2 gap-4'>
        <Link to='/bt-infos'>
          <Button
            text={t('actions.goBack')}
            icon='heroicons:arrow-left'
            className='btn-sm bg-primary-500'
          />
        </Link>
      </div>
      <div>
        <Card title={t('update.title')}>
          <div>
            <div className='conten-box'>
              <form onSubmit={handleUpdate}>
                <div>
                  <div className='grid md:grid-cols-4 grid-cols-1 gap-5 pt-10'>
                    <Textinput
                      label={t('create.fields.btrId')}
                      disabled={true}
                      placeholder={t('create.fields.btrId')}
                      type='text'
                      value={btrId}
                      onChange={(e) => setBtrId(e.target.value)}
                    />
                    <Textinput
                      label={t('create.fields.transferDate')}
                      placeholder={t('create.fields.transferDate')}
                      type='date'
                      value={transactionDate}
                      onChange={(e) => setTransactionDate(e.target.value)}
                      required
                    />
                    {/* <Select
                      label='Company'
                      placeholder='Company'
                      options={companies}
                      value={companyId}
                      onChange={(e) => setCompanyId(e.target.value)}
                    />
                    <Select
                      label='Sector'
                      placeholder='Sector'
                      options={sectors}
                      value={sectorId}
                      onChange={(e) => setSectorId(e.target.value)}
                    />
                    <Select
                      label='Head'
                      placeholder='Head'
                      options={heads}
                      value={headId}
                      onChange={(e) => setHeadId(e.target.value)}
                    /> */}

                    <Select
                      label={t('create.fields.fromBank')}
                      placeholder={t('create.placeholders.fromBank')}
                      options={banklists}
                      value={bankIdFrom}
                      onChange={(e) => setBankIdFrom(e.target.value)}
                    />
                    <Textinput
                      label={t('create.fields.balance')}
                      disabled={true}
                      placeholder={t('create.placeholders.balance')}
                      type='text'
                      value={fromBankBalance}
                    />
                    <Select
                      label={t('create.fields.toBank')}
                      placeholder={t('create.placeholders.toBank')}
                      options={bankToOptions}
                      value={bankIdTo}
                      onChange={(e) => setBankIdTo(e.target.value)}
                    />
                    <Textinput
                      label={t('create.fields.balance')}
                      disabled={true}
                      placeholder={t('create.placeholders.balance')}
                      type='text'
                      value={toBankBalance}
                      // onChange={(e) => setToBankBalance(e.target.value)}
                    />
                    <Select
                      label={t('create.fields.transferPurpose')}
                      placeholder={t('create.placeholders.transferPurpose')}
                      options={[
                        { label: t('purposes.Salary'), value: 'Salary' },
                        { label: t('purposes.Personal'), value: 'Personal' },
                      ]}
                      value={trPurpose}
                      onChange={(e) => setTrPurpose(e.target.value)}
                    />

                    <Select
                      label={t('create.fields.transferMode')}
                      placeholder={t('create.placeholders.transferMode')}
                      options={[
                        { label: t('transferModes.Cash'), value: 'Cash' },
                        { label: t('transferModes.Online Banking'), value: 'Online Banking' },
                        {
                          label: t('transferModes.Online Transfer'),
                          value: 'Online Transfer',
                        },
                        { label: t('transferModes.Mobile Banking'), value: 'Mobile Banking' },
                        { label: t('transferModes.Pay Order'), value: 'Pay Order' },
                        { label: t('transferModes.Check'), value: 'Check' },
                        { label: t('transferModes.DD'), value: 'DD' },
                        { label: t('transferModes.TT'), value: 'TT' },
                      ]}
                      value={modeOfTransfer}
                      onChange={(e) => {
                        setModeOfTransfer(e.target.value);
                      }}
                    />
                    <Select
                      label={t('create.fields.transferType')}
                      placeholder={t('create.placeholders.transferType')}
                      options={[
                        {
                          label: t('transferTypes.Salary Transfer'),
                          value: 'Salary Transfer',
                        },
                        { label: t('transferTypes.Fee Payment'), value: 'Fee Payment' },
                        {
                          label: t('transferTypes.Interbank Transfer'),
                          value: 'Interbank Transfer',
                        },
                      ]}
                      value={transferType}
                      onChange={(e) => setTransferType(e.target.value)}
                    />
                    <Textinput
                      label={t('create.fields.transactionId')}
                      placeholder={t('create.placeholders.transactionId')}
                      type='text'
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                    />
                    <Textinput
                      label={t('create.fields.chequeNo')}
                      placeholder={t('create.placeholders.chequeNo')}
                      type='text'
                      value={chequeNo}
                      onChange={(e) => setChequeNo(e.target.value)}
                    />
                    <Textinput
                      label={t('create.fields.chequeDate')}
                      placeholder={t('create.placeholders.chequeDate')}
                      type='date'
                      value={chequeDate}
                      onChange={(e) => setChequeDate(e.target.value)}
                    />
                    <Textinput
                      label={t('create.fields.amount')}
                      placeholder={t('create.placeholders.amount')}
                      type='number'
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                    <Textarea
                      label={t('create.fields.note')}
                      placeholder={t('create.placeholders.note')}
                      row={2}
                      type='text'
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className=''
                    />
                  </div>
                </div>
                <div className='flex justify-end my-2'>
                  <Button
                    text={'update'}
                    isLoading={uLoading}
                    disabled={uLoading}
                    className='btn-dark'
                    type='submit'
                  />
                </div>
              </form>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
};

export default BankTransferUpdate;
