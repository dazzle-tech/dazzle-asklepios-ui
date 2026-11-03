import React, { useMemo } from 'react';

import MyModal from '@/components/MyModal/MyModal';
import MyTable, { type ColumnConfig } from '@/components/MyTable/MyTable';
import SectionContainer from '@/components/SectionsoContainer';
import { useGetClaimsByEncounterQuery } from '@/services/waseel-integration/claimService';
import type { ClaimSubmissionResponse, ClaimTrackingResponse } from '@/types/model-types-new';
import { formatDateWithoutSeconds } from '@/utils';

import { ClaimSettlementLogTable } from './ClaimSettlementHistory';
import StatusDot from './StatusDot';
import { formatMoney, getStatusColor } from './utils';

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
