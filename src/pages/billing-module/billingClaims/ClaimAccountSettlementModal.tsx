import React, { useCallback, useMemo, useState } from 'react';
import { Checkbox, Radio, RadioGroup, Tooltip, Whisper } from 'rsuite';
import { FaCircleInfo, FaHospital, FaUser } from 'react-icons/fa6';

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

import ClaimItemDecisionModal from './ClaimItemDecisionModal';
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

const differenceFor = (
  lines: ClaimShortfallLineResponse[],
  choices: Choices,
  responsibility: ClaimShortfallResponsibility
) =>
  lines
    .filter(line => line.claimItemId != null && choices[line.claimItemId] === responsibility)
    .reduce((total, line) => total + Number(line.shortfallAmount ?? 0), 0);

/**
 * Settles the claim account after the payer decision, item by item. The user picks the open items to settle now
 * and, for each difference the payer did not approve, whether the patient or the hospital carries it. Each
 * settlement of a group of items gives one credit note and one debit note; a settled item is final, and the claim
 * account closes once every item is settled. Amounts, reasons, which items can be settled and who settled each
 * come from the server.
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
  const openLines = useMemo(
    () => lines.filter(line => line.settleable === true && line.claimItemId != null),
    [lines]
  );
  const editable = settlement?.canSettle === true;
  /** Who carries a difference only means something while choosing it or once an item is settled. */
  const showResponsibility = editable || lines.some(line => line.settledAt != null);

  const [detailItemId, setDetailItemId] = useState<number | null>(null);
  /** Nothing is preselected: every item and every carrier is chosen on purpose. */
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [choices, setChoices] = useState<Choices>({});

  const selectedLines = useMemo(
    () => openLines.filter(line => selectedIds.includes(line.claimItemId as number)),
    [openLines, selectedIds]
  );
  const allSelected = openLines.length > 0 && selectedLines.length === openLines.length;
  const choicesMissing = selectedLines.some(
    line => line.choiceRequired === true && choices[line.claimItemId as number] == null
  );

  const toggleLine = useCallback(
    (claimItemId: number) =>
      setSelectedIds(current =>
        current.includes(claimItemId) ? current.filter(id => id !== claimItemId) : [...current, claimItemId]
      ),
    []
  );

  const setChoice = useCallback((claimItemId: number, responsibility: ClaimShortfallResponsibility) => {
    setChoices(current => ({ ...current, [claimItemId]: responsibility }));
    setSelectedIds(current => (current.includes(claimItemId) ? current : [...current, claimItemId]));
  }, []);

  /** Selects every open item and gives every difference to the same party. */
  const assignAll = (responsibility: ClaimShortfallResponsibility) => {
    setSelectedIds(openLines.map(line => line.claimItemId as number));
    setChoices(
      Object.fromEntries(
        openLines
          .filter(line => line.choiceRequired === true)
          .map(line => [line.claimItemId as number, responsibility])
      )
    );
  };

  /** Live totals of the selection while choosing; the server's settled totals otherwise. */
  const patientTotal = selectedLines.length
    ? differenceFor(selectedLines, choices, 'PATIENT')
    : Number(settlement?.patientDebtAmount ?? 0);
  const hospitalTotal = selectedLines.length
    ? differenceFor(selectedLines, choices, 'HOSPITAL')
    : Number(settlement?.hospitalWriteOffAmount ?? 0);

  const handleSettle = async () => {
    try {
      const result = await settleClaimAccount({
        id: Number(claim.id),
        items: selectedLines.map(line => ({
          claimItemId: line.claimItemId as number,
          responsibility: choices[line.claimItemId as number] ?? null
        }))
      }).unwrap();
      setSelectedIds([]);
      setChoices({});
      if (result.settledAt) {
        dispatch(notify({ msg: 'Every item is settled: the claim account is closed', sev: 'success' }));
        onSettled();
        return;
      }
      dispatch(
        notify({ msg: `${selectedLines.length} item(s) settled. The other items stay open.`, sev: 'success' })
      );
    } catch (error: any) {
      dispatch(
        notify({
          msg: error?.data?.detail || error?.data?.message || 'Failed to settle the items',
          sev: 'error'
        })
      );
    }
  };

  const columns = useMemo<ColumnConfig[]>(
    () => [
      ...(editable
        ? [
            {
              key: 'select',
              title: (
                <Checkbox
                  checked={allSelected}
                  indeterminate={selectedLines.length > 0 && !allSelected}
                  disabled={openLines.length === 0}
                  onChange={() =>
                    setSelectedIds(allSelected ? [] : openLines.map(line => line.claimItemId as number))
                  }
                />
              ),
              width: 44,
              render: (row: ClaimShortfallLineResponse) =>
                row.settleable === true && row.claimItemId != null ? (
                  <Checkbox
                    checked={selectedIds.includes(row.claimItemId)}
                    onChange={() => toggleLine(row.claimItemId as number)}
                  />
                ) : null
            }
          ]
        : []),
      {
        key: 'sequence',
        title: '#',
        width: 44,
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
        width: 120,
        render: (row: ClaimShortfallLineResponse) => (
          <StatusDot
            status={row.waseelStatus}
            label={row.waseelStatusLabel}
            color={getWaseelStatusColor(row.waseelStatus)}
          />
        )
      },
      {
        key: 'claimedAmount',
        title: 'Claimed',
        width: 90,
        render: (row: ClaimShortfallLineResponse) => formatMoney(row.claimedAmount)
      },
      {
        key: 'approvedAmount',
        title: 'Approved',
        width: 90,
        render: (row: ClaimShortfallLineResponse) => (
          <span className="bc-money--clear">{formatMoney(row.approvedAmount)}</span>
        )
      },
      {
        key: 'shortfallAmount',
        title: 'Difference',
        width: 95,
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
        width: 220,
        render: (row: ClaimShortfallLineResponse) =>
          row.reason ? <span className="bc-settlement__reason">{row.reason}</span> : '-'
      },
      ...(showResponsibility
        ? [
          {
            key: 'responsibility',
            title: 'Carried by',
            width: 180,
            render: (row: ClaimShortfallLineResponse) => {
              if (row.responsibility) return <strong>{RESPONSIBILITY_LABELS[row.responsibility]}</strong>;
              if (!editable || row.choiceRequired !== true || row.claimItemId == null) return '';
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
        ]
        : []),
      {
        key: 'settled',
        title: 'Settled',
        width: 170,
        render: (row: ClaimShortfallLineResponse) => {
          if (row.settledAt) {
            return (
              <div className="bc-settlement__item">
                <span>{row.settledBy || '-'}</span>
                <span className="bc-settlement__muted">{formatDateWithoutSeconds(row.settledAt)}</span>
              </div>
            );
          }
          return row.blockedReason ? (
            <span className="bc-settlement__muted">{row.blockedReason}</span>
          ) : (
            <span className="bc-settlement__open">Open</span>
          );
        }
      },
      {
        key: 'details',
        title: '',
        width: 50,
        render: (row: ClaimShortfallLineResponse) =>
          row.claimItemId == null ? null : (
            <Whisper placement="top" trigger="hover" speaker={<Tooltip>Why this amount</Tooltip>}>
              <button
                type="button"
                className="bc-action"
                onClick={() => setDetailItemId(row.claimItemId as number)}
                aria-label="Why this amount"
              >
                <FaCircleInfo size={13} />
              </button>
            </Whisper>
          )
      }
    ],
    [
      allSelected,
      choices,
      editable,
      openLines,
      selectedIds,
      selectedLines.length,
      setChoice,
      showResponsibility,
      toggleLine
    ]
  );

  const message = settlement?.settledAt
    ? `Settled by ${settlement.settledBy ?? '-'} on ${formatDateWithoutSeconds(settlement.settledAt)}`
    : settlement?.blockedReason;

  return (
    <>
      <MyModal
        open
        setOpen={nextOpen => {
          if (!nextOpen) onClose();
        }}
        position="center"
        size="80vw"
        bodyheight="auto"
        title={`Account settlement - ${claim.claimReference || claim.provClaimNo || `Claim #${claim.id}`}`}
        hideActionBtn={!editable}
        actionButtonLabel={`Settle selected (${selectedLines.length})`}
        actionButtonLoading={settling}
        isDisabledActionBtn={isFetching || settling || selectedLines.length === 0 || choicesMissing}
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
                <span>Insurance balance - this visit (open items)</span>
                <strong>{formatMoney(settlement?.visitInsuranceBalance)}</strong>
              </div>
              <div className="bc-modal-item bc-modal-item--ok">
                <span>Approved by insurance</span>
                <strong>{formatMoney(settlement?.approvedAmount)}</strong>
              </div>
              <div className="bc-modal-item bc-modal-item--debt">
                <span>Difference</span>
                <strong>{formatMoney(settlement?.shortfallAmount)}</strong>
              </div>
            </div>

            {message && <div className="bc-settlement__message">{message}</div>}

            <SectionContainer
              title="Claim items"
              content={
                <>
                  {editable && openLines.some(line => line.choiceRequired === true) && (
                    <div className="bc-settlement__bulk">
                      <button type="button" className="bc-bulk-btn" onClick={() => assignAll('PATIENT')}>
                        <FaUser size={11} />
                        Patient carries every difference
                      </button>
                      <button type="button" className="bc-bulk-btn" onClick={() => assignAll('HOSPITAL')}>
                        <FaHospital size={11} />
                        Hospital carries every difference
                      </button>
                    </div>
                  )}
                  <MyTable data={lines} columns={columns} loading={isFetching} height={300} dontTranslateData />
                </>
              }
            />

            {showResponsibility && Number(settlement?.shortfallAmount ?? 0) > 0 && (
              <div className="bc-settlement__totals">
                {selectedLines.length > 0 && (
                  <div>
                    <span>Selected items</span>
                    <strong>{selectedLines.length}</strong>
                  </div>
                )}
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

      {detailItemId != null && claim.id != null && (
        <ClaimItemDecisionModal
          claimId={Number(claim.id)}
          claimItemId={detailItemId}
          onClose={() => setDetailItemId(null)}
        />
      )}
    </>
  );
};

export default ClaimAccountSettlementModal;
