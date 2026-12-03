import React, { useMemo, useState } from 'react';
import { Checkbox, DateRangePicker, Form, Tag } from 'rsuite';

import MyButton from '@/components/MyButton/MyButton';
import MyInput from '@/components/MyInput';
import MyModal from '@/components/MyModal/MyModal';
import MyTable from '@/components/MyTable';
import { useAppDispatch } from '@/hooks';
import {
  useGetSettlementGroupQuery,
  useGetSettlementGroupsQuery,
  useSubmitSettlementGroupMutation
} from '@/services/billing/claimSettlementService';
import { useGetAllActivePayorsQuery } from '@/services/setup/payer/PayorService';
import { useGetAllNphiesPayersQuery } from '@/services/setup/payer/NphiesPayerSetupService';
import type {
  ClaimSettlementGroupSummary,
  ClaimSettlementInvoiceLine
} from '@/types/model-types-new';
import { formatDateWithoutSeconds, formatEnumString } from '@/utils';
import { notify, showSystemLoader, hideSystemLoader } from '@/utils/uiReducerActions';

import SettlementClaimPreview from './SettlementClaimPreview';
import StatusDot from './StatusDot';
import { SETTLEMENT_STATUS_OPTIONS } from './types';
import {
  formatPayorOptionLabel,
  getMembershipStatusColor,
  getStatusColor,
  resolveLocalPayorId,
  toExclusiveEndIso,
  toStartOfDayIso
} from './utils';

type SettlementGroupsPanelProps = {
  onSubmitted?: () => void;
};

const money = (value?: number | null) =>
  value == null || Number.isNaN(Number(value))
    ? '-'
    : Number(value).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });

const statusColor = (status?: string | null) => {
  switch (status) {
    case 'READY_FOR_SUBMISSION':
      return 'green';
    case 'PARTIALLY_SUBMITTED':
      return 'orange';
    case 'INVOICES_SUCCESSFULLY_SUBMITTED':
      return 'cyan';
    case 'REQUIRES_ACTION':
      return 'red';
    default:
      return 'blue';
  }
};

const SettlementGroupsPanel: React.FC<SettlementGroupsPanelProps> = ({ onSubmitted }) => {
  const dispatch = useAppDispatch();
  const [payerNphiesId, setPayerNphiesId] = useState<string | null>(null);
  const [settlementNo, setSettlementNo] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [createdRange, setCreatedRange] = useState<[Date, Date] | null>(null);
  const [submittableOnly, setSubmittableOnly] = useState(true);
  const [appliedPayerNphiesId, setAppliedPayerNphiesId] = useState<string | null>(null);
  const [appliedPayorId, setAppliedPayorId] = useState<number | null>(null);
  const [appliedSettlementNo, setAppliedSettlementNo] = useState('');
  const [appliedStatus, setAppliedStatus] = useState<string | null>(null);
  const [appliedFromDate, setAppliedFromDate] = useState<string | null>(null);
  const [appliedToDate, setAppliedToDate] = useState<string | null>(null);
  const [appliedSubmittableOnly, setAppliedSubmittableOnly] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openStatementId, setOpenStatementId] = useState<number | null>(null);
  const [previewClaimId, setPreviewClaimId] = useState<number | null>(null);

  const { data: groupsPage, isFetching } = useGetSettlementGroupsQuery(
    {
      payorId: appliedPayorId,
      payerNphiesId: appliedPayerNphiesId,
      settlementNo: appliedSettlementNo,
      status: appliedStatus,
      fromDate: appliedFromDate,
      toDate: appliedToDate,
      submittableOnly: appliedSubmittableOnly,
      page,
      size: rowsPerPage
    },
    { skip: !appliedPayerNphiesId }
  );
  const { data: statementDetail, isFetching: detailLoading } = useGetSettlementGroupQuery(
    openStatementId ?? 0,
    { skip: openStatementId == null }
  );
  const [submitSettlementGroup, { isLoading: submitting }] = useSubmitSettlementGroupMutation();

  const { data: nphiesPayerListResponse, isFetching: isNphiesPayersLoading } =
    useGetAllNphiesPayersQuery({ page: 0, size: 2000, sort: 'nameEn,asc' });
  const { data: localPayorListResponse } = useGetAllActivePayorsQuery({
    page: 0,
    size: 2000,
    sort: 'id,asc'
  });

  const payorOptions = useMemo(
    () =>
      (nphiesPayerListResponse?.data ?? [])
        .filter(payer => payer?.nphiesId && payer.isActive !== false)
        .map(payer => ({
          nphiesId: String(payer.nphiesId).trim(),
          label: formatPayorOptionLabel(payer.nameEn, payer.nphiesId)
        })),
    [nphiesPayerListResponse]
  );

  const rows = appliedPayerNphiesId ? groupsPage?.content ?? [] : [];
  const totalCount = appliedPayerNphiesId ? groupsPage?.totalElements ?? 0 : 0;
  const openStatement = statementDetail?.statement;

  const handleSearch = () => {
    const selectedNphiesId = payerNphiesId?.trim() || null;
    if (!selectedNphiesId) {
      dispatch(notify({ msg: 'Select a payor before searching statements.', sev: 'warning' }));
      return;
    }
    setAppliedPayerNphiesId(selectedNphiesId);
    setAppliedPayorId(resolveLocalPayorId(selectedNphiesId, localPayorListResponse?.data));
    setAppliedSettlementNo(settlementNo.trim());
    setAppliedStatus(status);
    setAppliedFromDate(toStartOfDayIso(createdRange?.[0]));
    setAppliedToDate(toExclusiveEndIso(createdRange?.[1]));
    setAppliedSubmittableOnly(submittableOnly);
    setPage(0);
  };

  const handleSubmit = async (statementId: number) => {
    try {
      dispatch(showSystemLoader());
      const result = await submitSettlementGroup(statementId).unwrap();
      const released = result.releasedThisSubmit ?? 0;
      dispatch(
        notify({
          msg:
            result.message ||
            (released > 0
              ? `Statement submitted. ${released} invoice(s) left it and can be grouped again.`
              : 'Statement submitted.'),
          sev: released > 0 && (result.submittedCount ?? 0) === 0 ? 'warning' : 'success'
        })
      );
      if (openStatementId === statementId) {
        setOpenStatementId(null);
      }
      onSubmitted?.();
    } catch (error: any) {
      dispatch(
        notify({
          msg: error?.data?.detail || error?.data?.message || 'Failed to submit the statement',
          sev: 'error'
        })
      );
    } finally {
      dispatch(hideSystemLoader());
    }
  };

  const columns = [
    {
      key: 'settlementNo',
      title: 'Statement',
      width: 140,
      render: (row: ClaimSettlementGroupSummary) => row.settlementNo || '-'
    },
    {
      key: 'payerName',
      title: 'Insurance company',
      width: 220,
      render: (row: ClaimSettlementGroupSummary) => row.payerName || row.payerNphiesId || '-'
    },
    {
      key: 'claimType',
      title: 'Claim type',
      width: 120,
      render: (row: ClaimSettlementGroupSummary) =>
        row.claimType ? formatEnumString(row.claimType) : 'All'
    },
    {
      key: 'status',
      title: 'Status',
      width: 210,
      render: (row: ClaimSettlementGroupSummary) => (
        <Tag color={statusColor(row.status)} size="sm">
          {formatEnumString(row.status || '') || '-'}
        </Tag>
      )
    },
    {
      key: 'invoiceCount',
      title: 'Invoices',
      width: 90,
      render: (row: ClaimSettlementGroupSummary) => row.invoiceCount ?? 0
    },
    {
      key: 'releasedCount',
      title: 'Left statement',
      width: 120,
      render: (row: ClaimSettlementGroupSummary) => row.releasedCount ?? 0
    },
    {
      key: 'totalInvoiceAmount',
      title: 'Invoice amount',
      width: 140,
      render: (row: ClaimSettlementGroupSummary) => money(row.totalInvoiceAmount)
    },
    {
      key: 'totalClaimAmount',
      title: 'Claim amount',
      width: 140,
      render: (row: ClaimSettlementGroupSummary) => money(row.totalClaimAmount)
    },
    {
      key: 'createdDate',
      title: 'Created',
      width: 160,
      render: (row: ClaimSettlementGroupSummary) =>
        row.createdDate ? formatDateWithoutSeconds(row.createdDate) : '-'
    },
    {
      key: 'submit',
      title: '',
      width: 110,
      render: (row: ClaimSettlementGroupSummary) => (
        <div onClick={event => event.stopPropagation()}>
          <MyButton
            appearance="primary"
            disabled={!row.submittable || submitting}
            loading={submitting}
            onClick={() => {
              void handleSubmit(row.id);
            }}
          >
            Submit
          </MyButton>
        </div>
      )
    }
  ];

  const invoiceColumns = [
    {
      key: 'invoiceNumber',
      title: 'Invoice',
      width: 210,
      render: (row: ClaimSettlementInvoiceLine) => row.invoiceNumber || '-'
    },
    {
      key: 'patientName',
      title: 'Patient',
      width: 180,
      render: (row: ClaimSettlementInvoiceLine) => row.patientName || '-'
    },
    {
      key: 'medicalRecordNumber',
      title: 'MRN',
      width: 100,
      render: (row: ClaimSettlementInvoiceLine) => row.medicalRecordNumber || '-'
    },
    {
      key: 'visitNumber',
      title: 'Visit',
      width: 100,
      render: (row: ClaimSettlementInvoiceLine) => row.visitNumber || '-'
    },
    {
      key: 'visitType',
      title: 'Visit type',
      width: 110,
      render: (row: ClaimSettlementInvoiceLine) => formatEnumString(row.visitType || '') || '-'
    },
    {
      key: 'claimType',
      title: 'Claim type',
      width: 110,
      render: (row: ClaimSettlementInvoiceLine) => formatEnumString(row.claimType || '') || '-'
    },
    {
      key: 'membershipStatus',
      title: 'In statement',
      width: 110,
      render: (row: ClaimSettlementInvoiceLine) => (
        <StatusDot
          status={row.membershipStatus}
          color={getMembershipStatusColor(row.membershipStatus)}
        />
      )
    },
    {
      key: 'claimStatus',
      title: 'Claim',
      width: 110,
      render: (row: ClaimSettlementInvoiceLine) => (
        <StatusDot status={row.claimStatus} color={getStatusColor(row.claimStatus)} />
      )
    },
    {
      key: 'claimReference',
      title: 'Claim reference',
      width: 200,
      render: (row: ClaimSettlementInvoiceLine) => row.claimReference || '-'
    },
    {
      key: 'claimShare',
      title: 'Claim share',
      width: 120,
      render: (row: ClaimSettlementInvoiceLine) => money(row.claimShare)
    },
    {
      key: 'patientShare',
      title: 'Patient share',
      width: 120,
      render: (row: ClaimSettlementInvoiceLine) => money(row.patientShare)
    },
    {
      key: 'releaseReason',
      title: 'Left because',
      width: 240,
      render: (row: ClaimSettlementInvoiceLine) => row.releaseReason || '-'
    },
    {
      key: 'releasedAt',
      title: 'Left at',
      width: 150,
      render: (row: ClaimSettlementInvoiceLine) =>
        row.releasedAt ? formatDateWithoutSeconds(row.releasedAt) : '-'
    }
  ];

  const openLineClaim = (row: ClaimSettlementInvoiceLine) => {
    if (row.claimId == null) {
      dispatch(notify({ msg: 'This invoice has no claim yet. Submit the statement first.', sev: 'warning' }));
      return;
    }
    setPreviewClaimId(row.claimId);
  };

  return (
    <div className="bc-card bc-card--batch">
      <div className="bc-card__head">
        <div>
          <h2 className="bc-card__head-title">Statements ready for submission</h2>
          <div className="bc-card__head-meta">
            Submit a statement. A rejected or failed invoice leaves that statement and can be
            grouped again. Successful invoices stay on the original statement.
          </div>
        </div>
      </div>

      <Form fluid className="claims-batch-filters-form">
        <div className="claims-batch-filters">
          <div style={{ width: '260px' }}>
            <MyInput
              fieldLabel="Payor"
              width="100%"
              fieldName="payerNphiesId"
              fieldType="select"
              selectData={payorOptions}
              selectDataLabel="label"
              selectDataValue="nphiesId"
              record={{ payerNphiesId }}
              setRecord={(value: { payerNphiesId: number | string | null }) =>
                setPayerNphiesId(
                  value.payerNphiesId == null || value.payerNphiesId === ''
                    ? null
                    : String(value.payerNphiesId).trim()
                )
              }
              cleanable
              required
              loading={isNphiesPayersLoading}
            />
          </div>
          <div style={{ width: '180px' }}>
            <MyInput
              fieldLabel="Statement number"
              fieldName="settlementNo"
              fieldType="text"
              record={{ settlementNo }}
              setRecord={(value: { settlementNo?: string | null }) =>
                setSettlementNo(value.settlementNo ?? '')
              }
              width="100%"
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <label className="claims-batch-filters__label">Statement Created (From - To)</label>
            <DateRangePicker
              value={createdRange}
              onChange={value => setCreatedRange(value)}
              placement="bottomStart"
              cleanable
              size="sm"
              style={{ width: '220px' }}
              container={() => document.body}
            />
          </div>
          <div style={{ width: '220px' }}>
            <MyInput
              fieldLabel="Statement Status"
              fieldName="status"
              fieldType="select"
              selectData={SETTLEMENT_STATUS_OPTIONS}
              selectDataLabel="label"
              selectDataValue="value"
              searchable={false}
              cleanable
              record={{ status }}
              setRecord={(value: { status?: string | null }) => setStatus(value.status || null)}
              width="100%"
            />
          </div>
          <Checkbox
            checked={submittableOnly}
            onChange={(_value, checked) => setSubmittableOnly(Boolean(checked))}
          >
            Ready to submit
          </Checkbox>
          <MyButton appearance="primary" onClick={handleSearch}>
            Search
          </MyButton>
        </div>
      </Form>

      <div className="bc-table-wrap">
        <MyTable
          columns={columns}
          data={rows}
          loading={isFetching}
          height={280}
          page={page}
          rowsPerPage={rowsPerPage}
          totalCount={totalCount}
          onRowClick={(row: ClaimSettlementGroupSummary) => setOpenStatementId(row.id)}
          onPageChange={(_: unknown, newPage: number) => setPage(newPage)}
          onRowsPerPageChange={(event: React.ChangeEvent<HTMLInputElement>) => {
            setRowsPerPage(parseInt(event.target.value, 10));
            setPage(0);
          }}
        />
      </div>

      <MyModal
        open={openStatementId != null}
        setOpen={(open: boolean) => {
          if (!open) {
            setOpenStatementId(null);
          }
        }}
        title={openStatement?.settlementNo || 'Statement'}
        size="90vw"
        content={
          <>
            <div className="bc-card__head-meta">
              Click an invoice to open its full claim: items, patient share, payer share and statement history.
            </div>
            <MyTable
              columns={invoiceColumns}
              data={statementDetail?.invoices ?? []}
              loading={detailLoading}
              height={360}
              page={0}
              rowsPerPage={statementDetail?.invoices?.length || 10}
              totalCount={statementDetail?.invoices?.length ?? 0}
              onRowClick={openLineClaim}
            />
          </>
        }
        actionButtonLoading={submitting}
        actionButtonLabel={openStatement?.submittable ? 'Submit' : 'Close'}
        actionButtonFunction={() => {
          if (openStatement?.submittable && openStatementId != null) {
            void handleSubmit(openStatementId);
            return;
          }
          setOpenStatementId(null);
        }}
        cancelButtonLabel="Cancel"
      />

      {previewClaimId != null && (
        <SettlementClaimPreview claimId={previewClaimId} onClose={() => setPreviewClaimId(null)} />
      )}
    </div>
  );
};

export default SettlementGroupsPanel;
