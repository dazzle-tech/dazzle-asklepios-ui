import React from 'react';
import { Checkbox, Tooltip, Whisper } from 'rsuite';

import Translate from '@/components/Translate';
import MyBadgeStatus from '@/components/MyBadgeStatus/MyBadgeStatus';
import type { ColumnConfig } from '@/components/MyTable/MyTable';
import type { ClaimTrackingResponse } from '@/types/model-types-new';
import { calculateAgeFormat, formatDateWithoutSeconds, formatEnumString } from '@/utils';

import ClaimRowActions from './ClaimRowActions';
import {
  canReturnClaimForResubmit,
  formatMoney,
  formatPatientName,
  getClaimItems,
  getStatusColor,
  getAccountStatusColor,
  getWaseelStatusColor
} from './utils';
import type { ClaimRowHandlers } from './types';

type GetClaimColumnsParams = {
  handlers: ClaimRowHandlers;
  encounterMap: Map<number, any>;
  patientMap: Map<string, any>;
  /** Some claim on the page is in a facility licensed for ZATCA, so its ZATCA actions take room. */
  zatcaActions?: boolean;
  canSelect?: boolean;
  selectedIds?: number[];
  pageReturnableIds?: number[];
  onToggleRow?: (id: number) => void;
  onTogglePage?: () => void;
};

const RETURN_LOCKED_MESSAGE =
  'Only submitting, submitted, or accepted claims can be returned to the batch.';

export const getClaimColumns = ({
  handlers,
  encounterMap,
  patientMap,
  zatcaActions = false,
  canSelect = false,
  selectedIds = [],
  pageReturnableIds = [],
  onToggleRow,
  onTogglePage
}: GetClaimColumnsParams): ColumnConfig[] => [
  ...(canSelect
    ? [
        {
          key: 'select',
          title: (
            <div className="bc-select-cell" onClick={event => event.stopPropagation()}>
              <Checkbox
                checked={
                  pageReturnableIds.length > 0 &&
                  pageReturnableIds.every(id => selectedIds.includes(id))
                }
                indeterminate={
                  pageReturnableIds.some(id => selectedIds.includes(id)) &&
                  !pageReturnableIds.every(id => selectedIds.includes(id))
                }
                disabled={pageReturnableIds.length === 0}
                onChange={() => onTogglePage?.()}
              />
            </div>
          ),
          width: 52,
          render: (row: ClaimTrackingResponse) => {
            const claimId = row.id;
            if (claimId == null) {
              return null;
            }
            const returnable = canReturnClaimForResubmit(row);
            const checkbox = (
              <div className="bc-select-cell" onClick={event => event.stopPropagation()}>
                <Checkbox
                  checked={selectedIds.includes(claimId)}
                  disabled={!returnable}
                  onChange={() => returnable && onToggleRow?.(claimId)}
                />
              </div>
            );
            if (returnable) {
              return checkbox;
            }
            return (
              <Whisper trigger="hover" placement="top" speaker={<Tooltip>{RETURN_LOCKED_MESSAGE}</Tooltip>}>
                <span>{checkbox}</span>
              </Whisper>
            );
          }
        } as ColumnConfig
      ]
    : []),
  {
    key: 'claimReference',
    title: <Translate>Claim Reference</Translate>,
    flexGrow: 3,
    fullText: true,
    render: (row: ClaimTrackingResponse) => (
      <span className="bc-cell-ref">{row.claimReference || row.provClaimNo || '-'}</span>
    )
  },
  {
    key: 'settlementNo',
    title: <Translate>Statement</Translate>,
    flexGrow: 2,
    render: (row: ClaimTrackingResponse) => row.settlementNo || '-'
  },
  {
    key: 'uploadName',
    title: <Translate>Upload Name</Translate>,
    flexGrow: 3,
    fullText: true,
    render: (row: ClaimTrackingResponse) => row.uploadName || '-'
  },
  {
    key: 'uploadId',
    title: <Translate>Upload ID</Translate>,
    flexGrow: 2,
    render: (row: ClaimTrackingResponse) => row.uploadId ?? '-'
  },
  {
    key: 'patientId',
    title: <Translate>Patient</Translate>,
    flexGrow: 3,
    fullText: true,
    render: (row: ClaimTrackingResponse) => {
      const patient = patientMap.get(String(row.patientId));
      const dob = patient?.dateOfBirth ?? null;
      const age = dob ? calculateAgeFormat(dob) : '-';
      const gender = formatEnumString(patient?.sexAtBirth) || patient?.sexAtBirth || '-';

      const speaker = (
        <Tooltip>
          <div>Age: {age}</div>
          <div>Gender: {gender}</div>
          <div>Patient ID: {row.patientId ?? '-'}</div>
        </Tooltip>
      );

      return (
        <Whisper trigger="hover" placement="top" speaker={speaker}>
          <div className="bc-cell-patient">{formatPatientName(patient)}</div>
        </Whisper>
      );
    }
  },
  {
    key: 'medicalRecordNumber',
    title: <Translate>MRN</Translate>,
    flexGrow: 2,
    render: (row: ClaimTrackingResponse) =>
      patientMap.get(String(row.patientId))?.medicalRecordNumber || '-'
  },
  {
    key: 'encounterId',
    title: <Translate>Encounter</Translate>,
    flexGrow: 2,
    render: (row: ClaimTrackingResponse) => {
      const encounter = encounterMap.get(Number(row.encounterId));
      return <span>{encounter?.encounterNumber || row.encounterId || '-'}</span>;
    }
  },
  {
    key: 'preAuthRefNo',
    title: <Translate>Pre-Auth Ref</Translate>,
    flexGrow: 3,
    fullText: true,
    render: (row: ClaimTrackingResponse) => row.preAuthRefNo || row.approvalResponseId || '-'
  },
  {
    key: 'claimType',
    title: <Translate>Type</Translate>,
    flexGrow: 2,
    render: (row: ClaimTrackingResponse) => formatEnumString(row.claimType) || '-'
  },
  {
    key: 'claimSubType',
    title: <Translate>Sub Type</Translate>,
    flexGrow: 2,
    render: (row: ClaimTrackingResponse) => formatEnumString(row.claimSubType) || '-'
  },
  {
    key: 'items',
    title: <Translate>Items</Translate>,
    flexGrow: 2,
    render: (row: ClaimTrackingResponse) => getClaimItems(row).length || 0
  },
  {
    key: 'totalNet',
    title: <Translate>Claim Share</Translate>,
    flexGrow: 2,
    render: (row: ClaimTrackingResponse) => (
      <span className="bc-cell-money">{formatMoney(row.totalNet)}</span>
    )
  },
  {
    key: 'approvedAmount',
    title: <Translate>Claim Approved From Insurance</Translate>,
    flexGrow: 2,
    render: (row: ClaimTrackingResponse) => (
      <span className="bc-cell-money">{formatMoney(row.approvedAmount)}</span>
    )
  },
  {
    key: 'status',
    title: <Translate>HIS Claim Status</Translate>,
    flexGrow: 2,
    render: (row: ClaimTrackingResponse) => (
      <MyBadgeStatus
        contant={String(row.status ?? '-')}
        color={getStatusColor(row.status)}
      />
    )
  },
  {
    key: 'waseelStatus',
    title: <Translate>Insurance Status</Translate>,
    flexGrow: 2,
    render: (row: ClaimTrackingResponse) => {
      if (!row.waseelStatus) return '-';
      const badge = (
        <MyBadgeStatus
          contant={row.waseelStatusLabel ?? row.waseelStatus}
          color={getWaseelStatusColor(row.waseelStatus)}
        />
      );
      return row.insuranceStatusReason ? (
        <Whisper trigger="hover" placement="top" speaker={<Tooltip>{row.insuranceStatusReason}</Tooltip>}>
          <span>{badge}</span>
        </Whisper>
      ) : (
        badge
      );
    }
  },
  {
    key: 'accountStatus',
    title: <Translate>Account</Translate>,
    flexGrow: 2,
    render: (row: ClaimTrackingResponse) => {
      if (!row.accountStatus) return '-';
      const badge = (
        <MyBadgeStatus
          contant={row.accountStatusLabel ?? row.accountStatus}
          color={getAccountStatusColor(row.accountStatus)}
        />
      );
      return row.settledAt ? (
        <Whisper
          placement="top"
          trigger="hover"
          speaker={
            <Tooltip>
              <div>
                Settled by {row.settledBy ?? '-'} on {formatDateWithoutSeconds(row.settledAt)}
              </div>
              <div>Patient debt: {formatMoney(row.settledPatientDebt)}</div>
              <div>Hospital write-off: {formatMoney(row.settledHospitalWriteOff)}</div>
            </Tooltip>
          }
        >
          <span>{badge}</span>
        </Whisper>
      ) : (
        badge
      );
    }
  },
  {
    key: 'submittedAt',
    title: <Translate>Submitted</Translate>,
    flexGrow: 3,
    render: (row: ClaimTrackingResponse) =>
      row.submittedAt ? formatDateWithoutSeconds(row.submittedAt) : '-'
  },
  {
    key: 'actions',
    title: <Translate>Actions</Translate>,
    width: zatcaActions ? 270 : 160,
    render: (row: ClaimTrackingResponse) => (
      <ClaimRowActions row={row} {...handlers} />
    )
  }
];
