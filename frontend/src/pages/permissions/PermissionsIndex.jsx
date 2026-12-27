import NotificationTable from './NotificationTable';
import { notificationPermission } from '@/constant/notificationPermissions';
import { useTranslation } from 'react-i18next';
// General imports
import React, { useState, useMemo, useEffect } from 'react';
import GlobalFilter from '../table/react-tables/GlobalFilter';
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
import {
  useTable,
  useRowSelect,
  useSortBy,
  useGlobalFilter,
  usePagination
} from 'react-table';
import { toast } from 'react-toastify';
import UpdatePermissionStatus from '@/components/encaps/permissions/UpdatePermissionStatus';
import EffectModal from '@/components/ui/EffectModal';
import PermissionDetails from '@/components/encaps/permissions/PermissionDetails';
import DeletePermissionDialog from '@/components/encaps/permissions/DeletePermissionDialog';
import UpdatePermissionModal from '@/components/encaps/permissions/UpdatePermissionModal';
import PermissionService from '@/services/PermissionService';

const IndeterminateCheckbox = React.forwardRef(
  ({ indeterminate, ...rest }, ref) => {
    const defaultRef = React.useRef();
    const resolvedRef = ref || defaultRef;

    React.useEffect(() => {
      resolvedRef.current.indeterminate = indeterminate;
    }, [resolvedRef, indeterminate]);

    return (
      <>
        <input
          type='checkbox'
          ref={resolvedRef}
          {...rest}
          className='table-checkbox'
        />
      </>
    );
  }
);

const PermissionsIndex = () => {
  const { t } = useTranslation();
  const COLUMNS = [
    {
      Header: t('permissionPage.id'),
      accessor: 'id',
      Cell: row => <span>{row?.cell?.value}</span>
    },
    {
      Header: t('permissionPage.name'),
      accessor: 'name',
      Cell: row => <span>{row?.cell?.value}</span>
    },
    {
      Header: t('permissionPage.description'),
      accessor: 'description',
      Cell: row => <span>{row?.cell?.value}</span>
    },
    // {
    //   Header: 'Status',
    //   accessor: 'status',
    //   Cell: row => {
    //     // One employee details
    //     const [details, setDetails] = useState(null);

    //     // Get details
    //     async function getOne(id) {
    //       try {
    //       } catch (err) {
    //         console.log(err);
    //       }
    //     }

    //     return (

    //       <UpdatePermissionStatus
    //         onOpen={() => getOne(row?.cell?.value?.id)}
    //         label={row?.cell?.value?.status}
    //         details={details}
    //         onSuccess={getAll}
    //       />
    
    //     );
    //   }
    // },
    {
      Header: t('permissionPage.action'),
      accessor: 'action',
      Cell: row => {
        const [details, setDetails] = useState(null);

        const { id, name, description } = row.cell.value;

        async function getOne(id) {
          try {
            setDetails(null);
          } catch (err) {
            console.log(err);
          }
        }

        // EffectModal is for showing details

        return (
          <div className='flex space-x-3 rtl:space-x-reverse'>
            <EffectModal
              tooltipText={t('permissionPage.view')}
              title={t('permissionPage.detailsTitle')}
              label={t('permissionPage.details')}
              labelClass='btn-success'
              onOpen={() => getOne(id)}
            >
              <PermissionDetails
                details={{
                  id,
                  name,
                  description
                }}
              />
            </EffectModal>
            <UpdatePermissionModal
              onOpen={() => getOne(id)}
              details={{
                id,
                name,
                description
              }}
              onSuccess={getAll}
            />

            <DeletePermissionDialog id={id} onSuccess={getAll} name={''} />
          </div>
        );
      }
    }
  ];

  const columns = useMemo(() => COLUMNS, [t]);

  const [permissions, setPermissions] = useState([]);

  const existingNotifications = new Set(
    permissions.map(item => notificationPermission(item.permissionName)?.name).filter(Boolean)
  );

  const [getLoading, setGetLoading] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  // UX state, for alerts and others
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [valMsgs, setValMsgs] = useState({});

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);

  async function getAll() {
    setGetLoading(true);
    try {
      const list = await new PermissionService().getAll();
      setPermissions(list);
    } catch (err) {
      console.log(err);
    }
    setGetLoading(false);
  }

  async function handleCreate(e) {
    e.preventDefault();

    if (existingNotifications.has(notificationPermission(name)?.name)) {
      setError('This notification permission already exists.');
      return;
    }
    setSuccess('');
    setError('');
    setLoading(true);

    try {
      const payload = new FormData();
      payload.append('name', name);
      payload.append('description', description);

      await new PermissionService().create(payload);

      await getAll();

      setShowCreateModal(false);

      // Reset
      setName('');
      setDescription('');

      const msg = t('permissionPage.created');
      setSuccess(msg);
      toast.success(msg);
    } catch (err) {
      console.log(err);
      setError(t('permissionPage.error'));
    }
    setLoading(false);
  }

  // Runs once, to get data
  useEffect(() => {
    getAll();
  }, []);

  // Expensive calculation, runs only when employees state changes
  const data = useMemo(
    () =>
      permissions?.map(item => ({
        id: item?.permissionId,
        name: item?.permissionName,
        description: t('permissionPage.descriptionUnavailable'),
        action: {
          id: item?.permissionId,
          name: item?.permissionName,
          description: t('permissionPage.descriptionUnavailable')
        }
      })),
    [permissions, t]
  );

  // Table instance for data table
  const tableInstance = useTable(
    {
      columns,
      data,
      initialState: { pageSize: 50 }
    },

    useGlobalFilter,
    useSortBy,
    usePagination,
    useRowSelect,

    hooks => {
      hooks.visibleColumns.push(columns => [
        {
          id: 'selection',
          Header: ({ getToggleAllRowsSelectedProps }) => (
            <div>
              <IndeterminateCheckbox {...getToggleAllRowsSelectedProps()} />
            </div>
          ),
          Cell: ({ row }) => (
            <div>
              <IndeterminateCheckbox {...row.getToggleRowSelectedProps()} />
            </div>
          )
        },
        ...columns
      ]);
    }
  );

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    footerGroups,
    page,
    nextPage,
    previousPage,
    canNextPage,
    canPreviousPage,
    pageOptions,
    state,
    gotoPage,
    pageCount,
    setPageSize,
    setGlobalFilter,
    prepareRow
  } = tableInstance;

  const { globalFilter, pageIndex, pageSize } = state;

  return (
    <div>
      <h4>{t('permissionPage.permission')}</h4>

      <div className='flex justify-end my-2'>
        <Modal
          title={t('permissionPage.addTitle')}
          label={t('permissionPage.add')}
          className='max-w-xl'
          themeClass='bg-primary-500'
          activeModal={showCreateModal}
          setActiveModal={() => {
            setName('');
            setDescription('');
            setError('');
            setSuccess('');
            setShowCreateModal(true);
          }}
          onClose={() => setShowCreateModal(false)}
        >
          <form
            className='text-base text-slate-600 dark:text-slate-300'
            onSubmit={handleCreate}
          >
            <Textinput
              label={t('permissionPage.permissionName')}
              placeholder={t('permissionPage.permissionName')}
              type='text'
              value={name}
              onChange={e => setName(e.target.value)}
            />
            <Textarea
              label={t('permissionPage.description')}
              placeholder={t('permissionPage.description')}
              value={description}
              onChange={e => setDescription(e.target.value)}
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
                {t('permissionPage.create')}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
      <NotificationTable permissions={permissions} loading={getLoading || loading} refresh={getAll} />
      {getLoading ? (
        <Loading />
      ) : (
        <Card>
          <div className='md:flex justify-between items-center mb-6'>
            <h4 className='card-title'>{t('permissionPage.title')}</h4>
            <div>
              <GlobalFilter placeholder={t('permissionPage.search')} filter={globalFilter} setFilter={setGlobalFilter} />
            </div>
          </div>
          <div className='overflow-x-auto -mx-6'>
            <div className='inline-block min-w-full align-middle'>
              <div className='overflow-hidden '>
                <table
                  className='min-w-full divide-y divide-slate-100 table-fixed dark:divide-slate-700'
                  {...getTableProps}
                >
                  <thead className='bg-slate-200 dark:bg-slate-700'>
                    {headerGroups.map(headerGroup => (
                      <tr {...headerGroup.getHeaderGroupProps()}>
                        {headerGroup.headers.map(column => (
                          <th
                            {...column.getHeaderProps(
                              column.getSortByToggleProps()
                            )}
                            scope='col'
                            className=' table-th '
                          >
                            {column.render('Header')}
                            <span>
                              {column.isSorted
                                ? column.isSortedDesc
                                  ? ' 🔽'
                                  : ' 🔼'
                                : ''}
                            </span>
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  <tbody
                    className='bg-white divide-y divide-slate-100 dark:bg-slate-800 dark:divide-slate-700'
                    {...getTableBodyProps}
                  >
                    {page.map(row => {
                      prepareRow(row);
                      return (
                        <tr {...row.getRowProps()}>
                          {row.cells.map(cell => {
                            return (
                              <td {...cell.getCellProps()} className='table-td'>
                                {cell.render('Cell')}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div className='md:flex md:space-y-0 space-y-5 justify-between mt-6 items-center'>
            <div className=' flex items-center space-x-3 rtl:space-x-reverse'>
              <select
                className='form-control py-2 w-max'
                value={pageSize}
                onChange={e => setPageSize(Number(e.target.value))}
              >
                {[50, 100, 150].map(pageSize => (
                  <option key={pageSize} value={pageSize}>
                    {t('permissionPage.show', { count: pageSize })}
                  </option>
                ))}
              </select>
              <span className='text-sm font-medium text-slate-600 dark:text-slate-300'>
                {t('permissionPage.page', { current: pageIndex + 1, total: pageOptions.length })}
              </span>
            </div>
            <ul className='flex items-center  space-x-3  rtl:space-x-reverse'>
              <li className='text-xl leading-4 text-slate-900 dark:text-white rtl:rotate-180'>
                <button
                  className={` ${
                    !canPreviousPage ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  onClick={() => gotoPage(0)}
                  disabled={!canPreviousPage}
                >
                  <Icon icon='heroicons:chevron-double-left-solid' />
                </button>
              </li>
              <li className='text-sm leading-4 text-slate-900 dark:text-white rtl:rotate-180'>
                <button
                  className={` ${
                    !canPreviousPage ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  onClick={() => previousPage()}
                  disabled={!canPreviousPage}
                >
                  {t('permissionPage.prev')}
                </button>
              </li>
              {pageOptions.map((page, pageIdx) => (
                <li key={pageIdx}>
                  <button
                    href='#'
                    aria-current='page'
                    className={` ${
                      pageIdx === pageIndex
                        ? 'bg-slate-900 dark:bg-slate-600  dark:text-slate-200 text-white font-medium '
                        : 'bg-slate-100 dark:bg-slate-700 dark:text-slate-400 text-slate-900  font-normal  '
                    }    text-sm rounded leading-[16px] flex h-6 w-6 items-center justify-center transition-all duration-150`}
                    onClick={() => gotoPage(pageIdx)}
                  >
                    {page + 1}
                  </button>
                </li>
              ))}
              <li className='text-sm leading-4 text-slate-900 dark:text-white rtl:rotate-180'>
                <button
                  className={` ${
                    !canNextPage ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  onClick={() => nextPage()}
                  disabled={!canNextPage}
                >
                  {t('permissionPage.next')}
                </button>
              </li>
              <li className='text-xl leading-4 text-slate-900 dark:text-white rtl:rotate-180'>
                <button
                  onClick={() => gotoPage(pageCount - 1)}
                  disabled={!canNextPage}
                  className={` ${
                    !canNextPage ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  <Icon icon='heroicons:chevron-double-right-solid' />
                </button>
              </li>
            </ul>
          </div>
        </Card>
      )}
    </div>
  );
};

export default PermissionsIndex;
