import React, { useMemo, useState } from 'react';
import { Tooltip, Whisper } from 'rsuite';
import { FaCode } from 'react-icons/fa6';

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
import { formatDateWithoutSeconds } from '@/utils';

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
        title: 'Sent to Waseel',
        width: 160,
        render: (row: ClaimSubmissionResponse) =>
          row.submittedAt ? formatDateWithoutSeconds(row.submittedAt) : '-'
      },
      {
        key: 'claimReference',
        title: 'Claim Reference',
        width: 200,
        render: (row: ClaimSubmissionResponse) => row.claimReference || row.provClaimNo || '-'
      },
      {
        key: 'uploadId',
        title: 'Waseel Upload ID',
        width: 130,
        render: (row: ClaimSubmissionResponse) => row.uploadId ?? '-'
      },
      {
        key: 'status',
        title: 'HIS Claim Status',
        width: 140,
        render: (row: ClaimSubmissionResponse) => (
          <StatusDot status={row.status} color={getStatusColor(row.status)} />
        )
      },
      {
        key: 'totalNet',
        title: 'Claim Amount',
        width: 110,
        render: (row: ClaimSubmissionResponse) => formatMoney(row.totalNet)
      },
      {
        key: 'message',
        title: 'Waseel Message',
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
        width: 170,
        render: (row: ClaimWaseelResponseLogResponse) =>
          row.createdDate ? formatDateWithoutSeconds(row.createdDate) : '-'
      },
      {
        key: 'waseelStatus',
        title: 'Insurance Status',
        width: 160,
        render: (row: ClaimWaseelResponseLogResponse) =>
          row.waseelStatus ? (
            <StatusDot
              status={row.waseelStatus}
              label={row.waseelStatusLabel}
              color={getWaseelStatusColor(row.waseelStatus)}
            />
          ) : (
            '-'
          )
      },
      {
        key: 'claimStatus',
        title: 'HIS Claim Status',
        width: 140,
        render: (row: ClaimWaseelResponseLogResponse) => (
          <StatusDot status={row.claimStatus} color={getStatusColor(row.claimStatus)} />
        )
      },
      {
        key: 'approvedAmount',
        title: 'Claim Approved From Insurance',
        width: 170,
        render: (row: ClaimWaseelResponseLogResponse) => formatMoney(row.approvedAmount)
      },
      {
        key: 'createdBy',
        title: 'Checked By',
        width: 120,
        render: (row: ClaimWaseelResponseLogResponse) => row.createdBy || '-'
      },
      {
        key: 'responseJson',
        title: 'Insurance Response',
        width: 130,
        render: (row: ClaimWaseelResponseLogResponse) => (
          <Whisper
            placement="top"
            trigger="hover"
            speaker={<Tooltip>{openedId === row.id ? 'Hide' : 'Show'} the response exactly as received</Tooltip>}
          >
            <button
              type="button"
              className={`bc-action${openedId === row.id ? ' bc-action--active' : ''}`}
              onClick={() => setOpenedId(current => (current === row.id ? null : row.id ?? null))}
              aria-label="Insurance response"
            >
              <FaCode size={13} />
            </button>
          </Whisper>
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
          title="Submissions to Waseel (every attempt for this visit)"
          content={<EncounterClaimAttemptsTable encounterId={claim.encounterId} />}
        />
        <SectionContainer
          title="Insurance company decision updates"
          content={<ClaimWaseelResponsesTable claimId={claim.id} />}
        />
        {claim.financialDocumentId != null && (
          <SectionContainer
            title="Statement of account history"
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
