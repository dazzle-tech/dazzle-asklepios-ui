import MyBadgeStatus from '@/components/MyBadgeStatus/MyBadgeStatus';
import MyButton from '@/components/MyButton/MyButton';
import MyTable from '@/components/MyTable';
import { setDivContent, setPageCode } from '@/reducers/divSlice';
import {
  FollowUpSetup as FollowUpSetupRow,
  useGetFollowUpSetupsQuery,
  useToggleFollowUpSetupActiveMutation
} from '@/services/setup/followUpSetupService';
import { notify } from '@/utils/uiReducerActions';
import PlusIcon from '@rsuite/icons/Plus';
import React, { useEffect, useMemo, useState } from 'react';
import { MdModeEdit, MdToggleOff, MdToggleOn } from 'react-icons/md';
import { useDispatch } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { Form, Panel } from 'rsuite';
import FollowUpSetupModal from './FollowUpSetupModal';
import { BILLING_TYPE_OPTIONS, useFollowUpLookups } from './useFollowUpLookups';

type SortType = 'asc' | 'desc';

const emptyHeaderFilters = { billingType: '', payorId: '', departmentId: '', periodDays: '', isActive: '' };
type HeaderFilterField = keyof typeof emptyHeaderFilters;

const FollowUpSetup: React.FC = () => {
  const dispatch = useDispatch();
  const { pathname } = useLocation();

  const [sortColumn, setSortColumn] = useState('id');
  const [sortType, setSortType] = useState<SortType>('desc');
  const [paginationParams, setPaginationParams] = useState({ page: 0, size: 10, sort: 'id,desc' });

  const [openModal, setOpenModal] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [record, setRecord] = useState<FollowUpSetupRow | null>(null);

  // Header filters: draft values typed in the inputs, applied on Enter / select change (ANDed by the backend)
  const [headerFilters, setHeaderFilters] = useState(emptyHeaderFilters);
  const [appliedFilters, setAppliedFilters] = useState(emptyHeaderFilters);

  const { payorOptions, departmentOptions } = useFollowUpLookups();
  // Header select filters work with string values
  const toFilterOptions = (options: { label: string; value: string | number }[]) =>
    options.map(o => ({ label: o.label, value: String(o.value) }));

  const { data: pageData, isLoading, isFetching, refetch } = useGetFollowUpSetupsQuery({
    page: paginationParams.page,
    size: paginationParams.size,
    sort: paginationParams.sort,
    ...appliedFilters
  });
  const [toggleActive, { isLoading: isToggling }] = useToggleFollowUpSetupActiveMutation();

  const totalCount = pageData?.totalCount ?? 0;
  const tableData: FollowUpSetupRow[] = useMemo(() => pageData?.data ?? [], [pageData?.data]);

  const applyHeaderFilter = (field: HeaderFilterField, value: string) => {
    const next = { ...headerFilters, [field]: value };
    setHeaderFilters(next);
    setAppliedFilters(next);
    setPaginationParams(prev => ({ ...prev, page: 0 }));
  };

  const headerSearch = (field: HeaderFilterField, placeholder?: string) => ({
    searchable: true,
    searchPlaceholder: placeholder,
    searchValue: headerFilters[field],
    onSearchChange: (value: string) => setHeaderFilters(prev => ({ ...prev, [field]: value })),
    onSearchSubmit: (value?: string) => applyHeaderFilter(field, value ?? headerFilters[field])
  });

  const handleToggle = async (row: FollowUpSetupRow) => {
    if (row.id == null) return;
    try {
      await toggleActive({ id: row.id }).unwrap();
      dispatch(
        notify({ msg: row.isActive ? 'Follow up setup deactivated' : 'Follow up setup activated', sev: 'success' })
      );
    } catch (e: any) {
      dispatch(notify({ msg: e?.data?.detail || 'Failed to change status', sev: 'error' }));
    }
  };

  const openAdd = () => {
    setModalMode('add');
    setRecord(null);
    setOpenModal(true);
  };

  const openEdit = (row: FollowUpSetupRow) => {
    setModalMode('edit');
    setRecord(row);
    setOpenModal(true);
  };

  const formatDiscount = (row: FollowUpSetupRow) => {
    if (row.discountType == null || row.discountValue == null) return '';
    return row.discountType === 'PERCENTAGE' ? `${row.discountValue} %` : `${row.discountValue} (Fixed)`;
  };

  // e.g. "#1 Free · #2 50% · #3 Full"
  const formatFees = (row: FollowUpSetupRow) =>
    (row.visitTiers ?? [])
      .map(t => {
        if (t.feeMode === 'FREE') return `#${t.visitNumber} Free`;
        if (t.feeMode === 'DISCOUNT') {
          return `#${t.visitNumber} ${t.discountValue}${t.discountType === 'PERCENTAGE' ? '%' : ' off'}`;
        }
        return `#${t.visitNumber} Full`;
      })
      .join(' · ');

  const columns = [
    {
      key: 'billingType',
      title: 'Type',
      dataKey: 'billingType',
      width: 130,
      ...headerSearch('billingType'),
      searchType: 'select' as const,
      searchOptions: [{ label: 'All', value: '' }, ...BILLING_TYPE_OPTIONS],
      render: (row: FollowUpSetupRow) => (row.billingType === 'INSURANCE' ? 'Insurance' : 'Cash')
    },
    {
      key: 'payorId',
      title: 'Payor',
      dataKey: 'payorName',
      width: 180,
      ...headerSearch('payorId'),
      searchType: 'select' as const,
      searchOptions: [{ label: 'All', value: '' }, ...toFilterOptions(payorOptions)],
      render: (row: FollowUpSetupRow) =>
        row.billingType === 'INSURANCE' ? row.payorName ?? '' : '-'
    },
    {
      key: 'periodDays',
      title: 'Period (Days)',
      dataKey: 'periodDays',
      width: 130,
      ...headerSearch('periodDays', 'Days'),
      render: (row: FollowUpSetupRow) => (row.periodDays != null ? `${row.periodDays} days` : '')
    },
    {
      key: 'departmentId',
      title: 'Department',
      dataKey: 'departmentName',
      width: 180,
      ...headerSearch('departmentId'),
      searchType: 'select' as const,
      searchOptions: [{ label: 'All', value: '' }, ...toFilterOptions(departmentOptions)],
      render: (row: FollowUpSetupRow) => (row.departmentId == null ? 'All Departments' : row.departmentName ?? '')
    },
    {
      key: 'serviceName',
      title: 'Service',
      dataKey: 'serviceName',
      width: 180,
      render: (row: FollowUpSetupRow) => row.serviceName ?? '-'
    },
    {
      key: 'discount',
      title: 'Discount',
      dataKey: 'discountValue',
      width: 130,
      render: formatDiscount
    },
    {
      key: 'maxFollowUps',
      title: 'No. of Follow Ups',
      dataKey: 'maxFollowUps',
      width: 140
    },
    {
      key: 'visitTiers',
      title: 'Follow Up Fees',
      dataKey: 'visitTiers',
      width: 200,
      render: formatFees
    },
    {
      key: 'isActive',
      title: 'Status',
      dataKey: 'isActive',
      width: 120,
      ...headerSearch('isActive'),
      searchType: 'select' as const,
      searchOptions: [
        { label: 'All', value: '' },
        { label: 'Active', value: 'true' },
        { label: 'Inactive', value: 'false' }
      ],
      render: (row: FollowUpSetupRow) => (
        <MyBadgeStatus
          contant={row.isActive ? 'Active' : 'Inactive'}
          color={row.isActive ? '#415be7' : '#b1acacff'}
        />
      )
    },
    {
      key: 'actions',
      title: '',
      width: 100,
      render: (row: FollowUpSetupRow) => (
        <div className="container-of-icons">
          <MdModeEdit title="Edit" size={24} className="icons-style" onClick={() => openEdit(row)} />
          {row.isActive ? (
            <MdToggleOn
              className="icons-style"
              title="Deactivate"
              size={26}
              fill="var(--primary-green, #22a06b)"
              onClick={() => handleToggle(row)}
            />
          ) : (
            <MdToggleOff
              className="icons-style"
              title="Activate"
              size={26}
              fill="var(--primary-gray)"
              onClick={() => handleToggle(row)}
            />
          )}
        </div>
      )
    }
  ];

  useEffect(() => {
    dispatch(setPageCode('Follow_Up_Setup'));
    dispatch(setDivContent('Follow Up Setup'));
    return () => {
      dispatch(setPageCode(''));
      dispatch(setDivContent(''));
    };
  }, [dispatch, pathname]);

  const handleSortChange = (column: string, type: SortType) => {
    // Name columns are resolved by the backend and cannot be sorted in SQL
    const sortable = ['billingType', 'periodDays', 'maxFollowUps', 'isActive', 'id'];
    if (!sortable.includes(column)) return;
    setSortColumn(column);
    setSortType(type);
    setPaginationParams(prev => ({ ...prev, sort: `${column},${type}`, page: 0 }));
  };

  const direction = localStorage.getItem('direction') || 'LTR';
  const dir = direction === 'RTL' ? 'rtl' : 'ltr';

  return (
    <Panel dir={dir}>
      <MyTable
        data={tableData}
        columns={columns}
        tableButtons={
          <Form fluid>
            <div className="bt-div">
              <div className="bt-right">
                <MyButton prefixIcon={() => <PlusIcon />} onClick={openAdd}>
                  Add New
                </MyButton>
              </div>
            </div>
          </Form>
        }
        height={470}
        loading={isLoading || isFetching || isToggling}
        sortColumn={sortColumn}
        sortType={sortType}
        onSortChange={(col, type) => handleSortChange(col, type as SortType)}
        page={paginationParams.page}
        rowsPerPage={paginationParams.size}
        totalCount={totalCount}
        onPageChange={(_: unknown, newPage: number) => setPaginationParams(prev => ({ ...prev, page: newPage }))}
        onRowsPerPageChange={(event: React.ChangeEvent<HTMLInputElement>) =>
          setPaginationParams(prev => ({ ...prev, size: parseInt(event.target.value, 10), page: 0 }))
        }
      />

      <FollowUpSetupModal
        open={openModal}
        setOpen={setOpenModal}
        mode={modalMode}
        record={record}
        onSuccess={() => refetch()}
      />
    </Panel>
  );
};

export default FollowUpSetup;
