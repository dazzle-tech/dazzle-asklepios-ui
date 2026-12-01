import React, { useEffect, useMemo, useState } from 'react';
import { Tag } from 'rsuite';

import MyButton from '@/components/MyButton/MyButton';
import MyInput from '@/components/MyInput';
import Translate from '@/components/Translate';
import {
  CoverageLetter,
  formatCoverageLetterLabel,
  useGetCoverageLetterAttachmentsQuery,
  useGetCoverageLetterQuery,
  useGetUsableCoverageLettersQuery
} from '@/services/encounters/coverageLetterService';
import { useGetEncounterCoverageQuery } from '@/services/encounters/patientEncounterService';

import CoverageLetterModal from './CoverageLetterModal';
import './coverageLetter.less';

type Props = {
  patientId?: number | null;
  facilityId?: number | null;
  /** Coverage account of the selected letter (sent as patientInsuranceId). */
  value: number | string | null;
  onChange: (patientInsuranceId: number | null, letter: CoverageLetter | null) => void;
  /** Letter already saved on the visit; kept selectable even when no longer usable today. */
  coverageLetterId?: number | null;
  /** Visit whose saved letter is read when coverageLetterId is not given. */
  encounterId?: number | null;
  disabled?: boolean;
  /** Validation result object of the parent form (field: patientInsuranceId). */
  vr?: unknown;
  /** Fills the first usable letter when nothing is selected. */
  autoSelect?: boolean;
};

const formatAmount = (value?: number | null) =>
  value == null ? null : Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });

/**
 * Coverage letter picker for a visit: choose one of the patient's valid letters, or create one
 * on the spot (instant contract for a referred patient), and review its terms.
 */
const CoverageLetterPanel: React.FC<Props> = ({
  patientId,
  facilityId,
  value,
  onChange,
  coverageLetterId,
  encounterId,
  disabled = false,
  vr,
  autoSelect = true
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLetter, setEditingLetter] = useState<CoverageLetter | null>(null);

  const { data: usableLetters = [], isFetching: loadingLetters } = useGetUsableCoverageLettersQuery(
    { patientId: Number(patientId) },
    { skip: !patientId }
  );
  const { data: encounterCoverage } = useGetEncounterCoverageQuery(
    { encounterId: Number(encounterId) },
    { skip: coverageLetterId != null || !encounterId }
  );
  const savedLetterId = coverageLetterId ?? encounterCoverage?.coverageLetterId ?? null;
  const { data: savedLetter } = useGetCoverageLetterQuery(Number(savedLetterId), {
    skip: !savedLetterId
  });

  const letters = useMemo(() => {
    const list = [...usableLetters];
    if (savedLetter && !list.some(letter => letter.id === savedLetter.id)) {
      list.push(savedLetter);
    }
    return list;
  }, [usableLetters, savedLetter]);

  const selectedLetter = useMemo(
    () =>
      letters.find(letter => String(letter.patientInsuranceId) === String(value ?? '')) ?? null,
    [letters, value]
  );

  const options = useMemo(
    () =>
      letters.map(letter => ({
        patientInsuranceId: letter.patientInsuranceId,
        label: formatCoverageLetterLabel(letter)
      })),
    [letters]
  );

  useEffect(() => {
    if (!autoSelect || disabled || value || loadingLetters || usableLetters.length === 0) {
      return;
    }
    onChange(usableLetters[0].patientInsuranceId, usableLetters[0]);
  }, [autoSelect, disabled, value, loadingLetters, usableLetters, onChange]);

  const { data: attachments = [] } = useGetCoverageLetterAttachmentsQuery(
    Number(selectedLetter?.id),
    { skip: !selectedLetter?.id }
  );

  const openCreate = () => {
    setEditingLetter(null);
    setModalOpen(true);
  };

  const openEdit = () => {
    setEditingLetter(selectedLetter);
    setModalOpen(true);
  };

  return (
    <div className="coverage-letter-panel">
      <div className="coverage-letter-panel__picker">
        <MyInput
          column
          required
          vr={vr}
          fieldType="select"
          fieldLabel="Coverage Letter"
          fieldName="patientInsuranceId"
          selectData={options}
          selectDataLabel="label"
          selectDataValue="patientInsuranceId"
          record={{ patientInsuranceId: value }}
          setRecord={(record: { patientInsuranceId: number | null }) => {
            const next =
              letters.find(
                letter => String(letter.patientInsuranceId) === String(record.patientInsuranceId ?? '')
              ) ?? null;
            onChange(next?.patientInsuranceId ?? null, next);
          }}
          loading={loadingLetters}
          disabled={disabled}
          searchable
          width="100%"
        />
        <div className="coverage-letter-panel__actions">
          <MyButton appearance="ghost" disabled={disabled || !patientId} onClick={openCreate}>
            <Translate>New Coverage Letter</Translate>
          </MyButton>
          {selectedLetter && selectedLetter.status === 'ACTIVE' ? (
            <MyButton appearance="subtle" disabled={disabled} onClick={openEdit}>
              <Translate>Edit</Translate>
            </MyButton>
          ) : null}
        </div>
      </div>

      {!loadingLetters && letters.length === 0 ? (
        <div className="coverage-letter-panel__empty">
          <Translate>
            The patient has no valid coverage letter. Create one from the referral to cover this visit.
          </Translate>
        </div>
      ) : null}

      {selectedLetter ? (
        <div className="coverage-letter-panel__details">
          {!selectedLetter.inForceToday ? (
            <Tag color="red" size="sm">
              <Translate>Not valid today — new charges are billed as cash</Translate>
            </Tag>
          ) : null}
          <dl>
            <dt><Translate>Referral ID</Translate></dt>
            <dd>{selectedLetter.referralId}</dd>
            <dt><Translate>Referral Name</Translate></dt>
            <dd>{selectedLetter.referralName}</dd>
            <dt><Translate>Payer</Translate></dt>
            <dd>{selectedLetter.payerName ?? '-'}</dd>
            <dt><Translate>Valid</Translate></dt>
            <dd>
              {selectedLetter.validFrom} → {selectedLetter.validTo}
            </dd>
            <dt><Translate>Patient Copayment</Translate></dt>
            <dd>
              {selectedLetter.copaymentSource === 'PERCENTAGE' ? (
                `${formatAmount(selectedLetter.copaymentPercent)}%`
              ) : (
                <Translate>From payer contract</Translate>
              )}
            </dd>
            <dt><Translate>Coverage Limit</Translate></dt>
            <dd>
              {selectedLetter.coverageLimit == null ? (
                <Translate>No limit</Translate>
              ) : (
                <>
                  {formatAmount(selectedLetter.coverageLimit)}{' '}
                  <span className="coverage-letter-panel__muted">
                    (<Translate>Remaining</Translate>: {formatAmount(selectedLetter.remainingCoverage)})
                  </span>
                </>
              )}
            </dd>
            <dt><Translate>Services</Translate></dt>
            <dd>
              {selectedLetter.services.length === 0 ? (
                <Translate>All services</Translate>
              ) : (
                selectedLetter.services
                  .map(service => service.serviceName ?? String(service.serviceId))
                  .join(', ')
              )}
            </dd>
            <dt><Translate>Attachments</Translate></dt>
            <dd>{attachments.length}</dd>
          </dl>
        </div>
      ) : null}

      {patientId ? (
        <CoverageLetterModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          patientId={Number(patientId)}
          facilityId={facilityId}
          letter={editingLetter}
          onSaved={saved => onChange(saved.patientInsuranceId, saved)}
        />
      ) : null}
    </div>
  );
};

export default CoverageLetterPanel;
