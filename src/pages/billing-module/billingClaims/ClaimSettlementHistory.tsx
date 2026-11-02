import React, { useMemo } from 'react';
import { Tag } from 'rsuite';

import MyTable, { type ColumnConfig } from '@/components/MyTable/MyTable';
import SectionContainer from '@/components/SectionsoContainer';
import { useGetSettlementInvoiceLogQuery } from '@/services/billing/claimSettlementService';
import type { ClaimSettlementLogEntry } from '@/types/model-types-new';
import { formatDateWithoutSeconds, formatEnumString } from '@/utils';

type ClaimSettlementHistoryProps = {
  financialDocumentId?: number | null;
};

type ClaimSettlementLogTableProps = ClaimSettlementHistoryProps & {
  height?: number;
};

const ACTION_LABELS: Record<string, { label: string; color: string }> = {
  ADDED: { label: 'Added to statement', color: 'blue' },
  CLAIM_LINKED: { label: 'Claim opened', color: 'cyan' },
  RELEASED: { label: 'Left statement', color: 'red' },
  RESTORED: { label: 'Returned to statement', color: 'green' }
};

/** Every statement the claim's invoice joined or left, oldest first. */
export const ClaimSettlementLogTable: React.FC<ClaimSettlementLogTableProps> = ({
  financialDocumentId,
  height = 220
}) => {
  const { data: entries = [], isFetching } = useGetSettlementInvoiceLogQuery(
    Number(financialDocumentId),
    { skip: financialDocumentId == null }
  );

  const columns = useMemo<ColumnConfig[]>(
    () => [
      {
        key: 'createdDate',
        title: 'Date',
        width: 160,
        render: (row: ClaimSettlementLogEntry) =>
          row.createdDate ? formatDateWithoutSeconds(row.createdDate) : '-'
      },
      {
        key: 'settlementNo',
        title: 'Statement',
        width: 120,
        render: (row: ClaimSettlementLogEntry) => row.settlementNo || '-'
      },
      {
        key: 'action',
        title: 'Action',
        width: 180,
        render: (row: ClaimSettlementLogEntry) => {
          const action = ACTION_LABELS[row.action ?? ''];
          return action ? (
            <Tag color={action.color as any} size="sm">
              {action.label}
            </Tag>
          ) : (
            '-'
          );
        }
      },
      {
        key: 'claimRequestId',
        title: 'Claim',
        width: 90,
        render: (row: ClaimSettlementLogEntry) =>
          row.claimRequestId != null ? `#${row.claimRequestId}` : '-'
      },
      {
        key: 'claimStatus',
        title: 'Claim status',
        width: 120,
        render: (row: ClaimSettlementLogEntry) => formatEnumString(row.claimStatus || '') || '-'
      },
      {
        key: 'note',
        title: 'Reason',
        width: 320,
        render: (row: ClaimSettlementLogEntry) => row.note || '-'
      },
      {
        key: 'createdBy',
        title: 'By',
        width: 120,
        render: (row: ClaimSettlementLogEntry) => row.createdBy || '-'
      }
    ],
    []
  );

  return (
    <MyTable
      data={entries}
      columns={columns}
      loading={isFetching}
      height={height}
      dontTranslateData
    />
  );
};

const ClaimSettlementHistory: React.FC<ClaimSettlementHistoryProps> = ({ financialDocumentId }) => {
  if (financialDocumentId == null) return null;

  return (
    <div className="bc-section bc-section--settlement-history">
      <SectionContainer
        title="Statement History"
        content={<ClaimSettlementLogTable financialDocumentId={financialDocumentId} />}
      />
    </div>
  );
};

export default ClaimSettlementHistory;
