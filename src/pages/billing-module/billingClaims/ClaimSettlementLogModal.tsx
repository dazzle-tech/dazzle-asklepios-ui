import React, { useMemo, useState } from 'react';

import MyModal from '@/components/MyModal/MyModal';
import MyTable, { type ColumnConfig } from '@/components/MyTable/MyTable';
import SectionContainer from '@/components/SectionsoContainer';
import {
  useGetClaimsByEncounterQuery,
  useGetClaimWaseelResponsesQuery
} from '@/services/waseel-integration/claimService';
import type {
  ClaimSubmissionResponse,
  ClaimTrackingResponse,
  ClaimWaseelResponseLogResponse
} from '@/types/model-types-new';
import { formatDateWithoutSeconds, formatEnumString } from '@/utils';

import { ClaimSettlementLogTable } from './ClaimSettlementHistory';
import StatusDot from './StatusDot';
import { formatMoney, getStatusColor, getWaseelStatusColor } from './utils';

type ClaimSettlementLogModalProps = {
  claim: ClaimTrackingResponse;
  onClose: () => void;
};

/** Every claim sent for the encounter, newest first, with the outcome Waseel returned for each. */
const EncounterClaimAttemptsTable: React.FC<{ encounterId?: number | null }> = ({ encounterId }) => {
  const { data: attempts = [], isFetching } = useGetClaimsByEncounterQuery(Number(encounterId), {
    skip: encounterId == null
  });

  const columns = useMemo<ColumnConfig[]>(
    () => [
      {
        key: 'submittedAt',
        title: 'Submitted',
        width: 160,
        render: (row: ClaimSubmissionResponse) =>
          row.submittedAt ? formatDateWithoutSeconds(row.submittedAt) : '-'
      },
      {
        key: 'id',
        title: 'Claim',
        width: 90,
        render: (row: ClaimSubmissionResponse) => (row.id != null ? `#${row.id}` : '-')
      },
      {
        key: 'claimReference',
        title: 'Claim reference',
        width: 200,
        render: (row: ClaimSubmissionResponse) => row.claimReference || row.provClaimNo || '-'
      },
      {
        key: 'uploadId',
        title: 'Upload ID',
        width: 100,
        render: (row: ClaimSubmissionResponse) => row.uploadId ?? '-'
      },
      {
        key: 'status',
        title: 'Status',
        width: 120,
        render: (row: ClaimSubmissionResponse) => (
          <StatusDot status={row.status} color={getStatusColor(row.status)} />
        )
      },
      {
        key: 'totalNet',
        title: 'Total net',
        width: 110,
        render: (row: ClaimSubmissionResponse) => formatMoney(row.totalNet)
      },
      {
        key: 'message',
        title: 'Reason',
        width: 340,
        render: (row: ClaimSubmissionResponse) => row.message || '-'
      }
    ],
    []
  );

  return (
    <MyTable data={attempts} columns={columns} loading={isFetching} height={220} dontTranslateData />
  );
};

const formatResponseJson = (value?: string | null) => {
  if (!value) return '-';
  try {
    return JSON.stringify(JSON.parse(value), null, 2);
  } catch {
    return value;
  }
};

/** Waseel responses that changed the claim's decision, kept as received, newest first. */
const ClaimWaseelResponsesTable: React.FC<{ claimId?: number | null }> = ({ claimId }) => {
  const { data: responses = [], isFetching } = useGetClaimWaseelResponsesQuery(Number(claimId), {
    skip: claimId == null
  });
  const [openedId, setOpenedId] = useState<number | null>(null);
  const opened = responses.find(row => row.id === openedId);

  const columns = useMemo<ColumnConfig[]>(
    () => [
      {
        key: 'createdDate',
        title: 'Received',
        width: 160,
        render: (row: ClaimWaseelResponseLogResponse) =>
          row.createdDate ? formatDateWithoutSeconds(row.createdDate) : '-'
      },
      {
        key: 'source',
        title: 'Source',
        width: 140,
        render: (row: ClaimWaseelResponseLogResponse) => formatEnumString(row.source) || '-'
      },
      {
        key: 'waseelStatus',
        title: 'Waseel status',
        width: 160,
        render: (row: ClaimWaseelResponseLogResponse) =>
          row.waseelStatus ? (
            <StatusDot status={row.waseelStatus} color={getWaseelStatusColor(row.waseelStatus)} />
          ) : (
            '-'
          )
      },
      {
        key: 'claimStatus',
        title: 'Claim status',
        width: 120,
        render: (row: ClaimWaseelResponseLogResponse) => (
          <StatusDot status={row.claimStatus} color={getStatusColor(row.claimStatus)} />
        )
      },
      {
        key: 'approvedAmount',
        title: 'Approved',
        width: 110,
        render: (row: ClaimWaseelResponseLogResponse) => formatMoney(row.approvedAmount)
      },
      {
        key: 'createdBy',
        title: 'By',
        width: 120,
        render: (row: ClaimWaseelResponseLogResponse) => row.createdBy || '-'
      },
      {
        key: 'responseJson',
        title: 'Response',
        width: 100,
        render: (row: ClaimWaseelResponseLogResponse) => (
          <button
            type="button"
            className="bc-action"
            onClick={() => setOpenedId(current => (current === row.id ? null : row.id ?? null))}
          >
            {openedId === row.id ? 'Hide' : 'View'}
          </button>
        )
      }
    ],
    [openedId]
  );

  return (
    <>
      <MyTable data={responses} columns={columns} loading={isFetching} height={220} dontTranslateData />
      {opened && <pre className="bc-response-json">{formatResponseJson(opened.responseJson)}</pre>}
    </>
  );
};

/** Claim log of one encounter: every submission attempt, then the statement history of its invoice. */
const ClaimSettlementLogModal: React.FC<ClaimSettlementLogModalProps> = ({ claim, onClose }) => (
  <MyModal
    open
    setOpen={nextOpen => {
      if (!nextOpen) onClose();
    }}
    position="center"
    size="80vw"
    hideCancel
    hideActionBtn
    title={`Log - ${claim.claimReference || claim.provClaimNo || `Claim #${claim.id}`}`}
    content={
      <>
        <SectionContainer
          title="Claim submissions"
          content={<EncounterClaimAttemptsTable encounterId={claim.encounterId} />}
        />
        <SectionContainer
          title="Waseel responses"
          content={<ClaimWaseelResponsesTable claimId={claim.id} />}
        />
        {claim.financialDocumentId != null && (
          <SectionContainer
            title="Statement history"
            content={
              <ClaimSettlementLogTable financialDocumentId={claim.financialDocumentId} height={220} />
            }
          />
        )}
      </>
    }
  />
);

export default ClaimSettlementLogModal;
