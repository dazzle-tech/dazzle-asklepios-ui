import React, { useCallback, useMemo, useState } from 'react';
import { Radio, RadioGroup } from 'rsuite';

import MyModal from '@/components/MyModal/MyModal';
import MyTable, { type ColumnConfig } from '@/components/MyTable/MyTable';
import SectionContainer from '@/components/SectionsoContainer';
import { useAppDispatch } from '@/hooks';
import {
  useGetClaimAccountSettlementQuery,
  useSettleClaimAccountMutation
} from '@/services/waseel-integration/claimService';
import type {
  ClaimShortfallLineResponse,
  ClaimShortfallResponsibility,
  ClaimTrackingResponse
} from '@/types/model-types-new';
import { formatDateWithoutSeconds } from '@/utils';
import { notify } from '@/utils/uiReducerActions';

import StatusDot from './StatusDot';
import { formatMoney, getWaseelStatusColor } from './utils';

type ClaimAccountSettlementModalProps = {
  claim: ClaimTrackingResponse;
  onClose: () => void;
  onSettled: () => void;
};

type Choices = Record<number, ClaimShortfallResponsibility>;

const RESPONSIBILITY_LABELS: Record<ClaimShortfallResponsibility, string> = {
  PATIENT: 'Patient',
  HOSPITAL: 'Hospital'
};

const shortfallFor = (
  lines: ClaimShortfallLineResponse[],
  choices: Choices,
  responsibility: ClaimShortfallResponsibility
) =>
  lines
    .filter(line => line.claimItemId != null && choices[line.claimItemId] === responsibility)
    .reduce((total, line) => total + Number(line.shortfallAmount ?? 0), 0);

/**
 * Settles the claim account after the payer decision. Each item the payer did not fully approve shows the
 * payer's reason, and the user chooses whether the patient or the hospital carries the unapproved amount.
 * Amounts, reasons, which items need a choice and whether the account can be settled all come from the server.
 */
const ClaimAccountSettlementModal: React.FC<ClaimAccountSettlementModalProps> = ({
  claim,
  onClose,
  onSettled
}) => {
  const dispatch = useAppDispatch();
  const { data: settlement, isFetching } = useGetClaimAccountSettlementQuery(Number(claim.id), {
    skip: claim.id == null,
    refetchOnMountOrArgChange: true
  });
  const [settleClaimAccount, { isLoading: settling }] = useSettleClaimAccountMutation();

  const lines = useMemo(() => settlement?.lines ?? [], [settlement]);
  const choiceLines = useMemo(() => lines.filter(line => line.choiceRequired === true), [lines]);
  const editable = settlement?.canSettle === true;

  /** Every choice is made on purpose: nothing is preselected. */
  const [choices, setChoices] = useState<Choices>({});

  const setChoice = useCallback(
    (claimItemId: number, responsibility: ClaimShortfallResponsibility) =>
      setChoices(current => ({ ...current, [claimItemId]: responsibility })),
    []
  );

  const setAll = (responsibility: ClaimShortfallResponsibility) =>
    setChoices(
      Object.fromEntries(
        choiceLines
          .filter(line => line.claimItemId != null)
          .map(line => [line.claimItemId as number, responsibility])
      )
    );

  const allChosen = choiceLines.every(
    line => line.claimItemId != null && choices[line.claimItemId] != null
  );
  /** Live preview of the user's choices; once settled the server totals are shown. */
  const patientTotal = editable
    ? shortfallFor(choiceLines, choices, 'PATIENT')
    : Number(settlement?.patientDebtAmount ?? 0);
  const hospitalTotal = editable
    ? shortfallFor(choiceLines, choices, 'HOSPITAL')
    : Number(settlement?.hospitalWriteOffAmount ?? 0);

  const handleSettle = async () => {
    try {
      await settleClaimAccount({
        id: Number(claim.id),
        choices: choiceLines
          .filter(line => line.claimItemId != null)
          .map(line => ({
            claimItemId: line.claimItemId as number,
            responsibility: choices[line.claimItemId as number]
          }))
      }).unwrap();
      dispatch(notify({ msg: 'Claim account settled successfully', sev: 'success' }));
      onSettled();
    } catch (error: any) {
      dispatch(
        notify({
          msg: error?.data?.detail || error?.data?.message || 'Failed to settle the claim account',
          sev: 'error'
        })
      );
    }
  };

  const columns = useMemo<ColumnConfig[]>(
    () => [
      {
        key: 'sequence',
        title: '#',
        width: 50,
        render: (row: ClaimShortfallLineResponse) => row.sequence ?? '-'
      },
      {
        key: 'item',
        title: 'Service',
        width: 220,
        render: (row: ClaimShortfallLineResponse) => (
          <div className="bc-settlement__item">
            <span className="bc-cell-code">{row.itemCode || '-'}</span>
            {row.itemDescription && <span className="bc-settlement__muted">{row.itemDescription}</span>}
          </div>
        )
      },
      {
        key: 'waseelStatus',
        title: 'Payer decision',
        width: 140,
        render: (row: ClaimShortfallLineResponse) => (
          <StatusDot status={row.waseelStatus} color={getWaseelStatusColor(row.waseelStatus)} />
        )
      },
      {
        key: 'claimedAmount',
        title: 'Claimed',
        width: 100,
        render: (row: ClaimShortfallLineResponse) => formatMoney(row.claimedAmount)
      },
      {
        key: 'approvedAmount',
        title: 'Approved',
        width: 100,
        render: (row: ClaimShortfallLineResponse) => (
          <span className="bc-money--clear">{formatMoney(row.approvedAmount)}</span>
        )
      },
      {
        key: 'shortfallAmount',
        title: 'Not approved',
        width: 110,
        render: (row: ClaimShortfallLineResponse) =>
          Number(row.shortfallAmount ?? 0) > 0 ? (
            <span className="bc-money--due">{formatMoney(row.shortfallAmount)}</span>
          ) : (
            '-'
          )
      },
      {
        key: 'reason',
        title: 'Reason',
        width: 260,
        render: (row: ClaimShortfallLineResponse) =>
          row.reason ? <span className="bc-settlement__reason">{row.reason}</span> : '-'
      },
      {
        key: 'responsibility',
        title: 'Carried by',
        width: 190,
        render: (row: ClaimShortfallLineResponse) => {
          if (row.responsibility) return <strong>{RESPONSIBILITY_LABELS[row.responsibility]}</strong>;
          if (!editable || row.choiceRequired !== true || row.claimItemId == null) return '-';
          const claimItemId = row.claimItemId;
          return (
            <RadioGroup
              inline
              appearance="picker"
              value={choices[claimItemId] ?? null}
              onChange={value => setChoice(claimItemId, value as ClaimShortfallResponsibility)}
            >
              <Radio value="PATIENT">{RESPONSIBILITY_LABELS.PATIENT}</Radio>
              <Radio value="HOSPITAL">{RESPONSIBILITY_LABELS.HOSPITAL}</Radio>
            </RadioGroup>
          );
        }
      }
    ],
    [choices, editable, setChoice]
  );

  const message = settlement?.settledAt
    ? `Settled by ${settlement.settledBy ?? '-'} on ${formatDateWithoutSeconds(settlement.settledAt)}`
    : settlement?.blockedReason;

  return (
    <MyModal
      open
      setOpen={nextOpen => {
        if (!nextOpen) onClose();
      }}
      position="center"
      size="75vw"
      bodyheight="auto"
      title={`Account settlement - ${claim.claimReference || claim.provClaimNo || `Claim #${claim.id}`}`}
      hideActionBtn={!editable}
      actionButtonLabel="Settle account"
      actionButtonLoading={settling}
      isDisabledActionBtn={isFetching || settling || !allChosen}
      actionButtonFunction={handleSettle}
      handleCancelFunction={onClose}
      content={
        <div className="bc-settlement">
          <div className="bc-modal-grid bc-modal-grid--four">
            <div className="bc-modal-item">
              <span>Insurance balance - all visits</span>
              <strong>{formatMoney(settlement?.patientInsuranceBalance)}</strong>
            </div>
            <div className="bc-modal-item">
              <span>Insurance balance - this visit</span>
              <strong>{formatMoney(settlement?.visitInsuranceBalance)}</strong>
            </div>
            <div className="bc-modal-item bc-modal-item--ok">
              <span>Approved by insurance</span>
              <strong>{formatMoney(settlement?.approvedAmount)}</strong>
            </div>
            <div className="bc-modal-item bc-modal-item--debt">
              <span>Not approved</span>
              <strong>{formatMoney(settlement?.shortfallAmount)}</strong>
            </div>
          </div>

          {message && <div className="bc-settlement__message">{message}</div>}

          <SectionContainer
            title="Claim items"
            content={
              <>
                {editable && choiceLines.length > 0 && (
                  <div className="bc-settlement__bulk">
                    <span>Not approved amounts carried by:</span>
                    <button type="button" className="bc-settlement__link" onClick={() => setAll('PATIENT')}>
                      All patient
                    </button>
                    <button type="button" className="bc-settlement__link" onClick={() => setAll('HOSPITAL')}>
                      All hospital
                    </button>
                  </div>
                )}
                <MyTable data={lines} columns={columns} loading={isFetching} height={300} dontTranslateData />
              </>
            }
          />

          {Number(settlement?.shortfallAmount ?? 0) > 0 && (
            <div className="bc-settlement__totals">
              <div>
                <span>Patient debt</span>
                <strong className="bc-money--due">{formatMoney(patientTotal)}</strong>
              </div>
              <div>
                <span>Hospital write-off</span>
                <strong>{formatMoney(hospitalTotal)}</strong>
              </div>
            </div>
          )}
        </div>
      }
    />
  );
};

export default ClaimAccountSettlementModal;
