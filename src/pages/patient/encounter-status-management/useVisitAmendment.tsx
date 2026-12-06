import React, { useMemo, useState } from 'react';
import { Form } from 'rsuite';
import MyInput from '@/components/MyInput';
import MyModal from '@/components/MyModal/MyModal';
import Translate from '@/components/Translate';
import { useAppDispatch } from '@/hooks';
import {
  useGetAmendmentSummariesQuery,
  useFinishAmendmentMutation,
  useLazyGetEncounterByIdQuery,
  useStartAmendmentMutation,
  type EncounterAmendmentSummary
} from '@/services/encounters/patientEncounterService';
import { useEnumOptions } from '@/services/enumsApi';
import type { PatientEncounter } from '@/types/model-types-new';
import { formatEnumString } from '@/utils';
import { getEncounterTreatmentStatus } from '@/utils/encounterStatusHelpers';
import { notify } from '@/utils/uiReducerActions';
import AmendmentHistoryModal from './AmendmentHistoryModal';

export const AMENDABLE_STATUSES = new Set(['COMPLETED', 'DISCHARGED']);

type FinishTarget = {
  encounterId: number;
  sessionId: number;
  sessionNumber?: number | null;
  typeOfReopen?: string | null;
  reason?: string | null;
};

type Options = {
  encounters: Array<Pick<PatientEncounter, 'id'>>;
  // Opens the visit; amendmentOpen is true right after an amendment starts
  onOpenEncounter: (row: any, amendmentOpen: boolean) => void;
  onFinished?: () => void;
};

// Amend Visit / Finish Amendment / Amendment History, shared by Encounter Status Management and the visit list
const useVisitAmendment = ({ encounters, onOpenEncounter, onFinished }: Options) => {
  const dispatch = useAppDispatch();
  const [amendTarget, setAmendTarget] = useState<any | null>(null);
  const [finishTarget, setFinishTarget] = useState<FinishTarget | null>(null);
  const [historyEncounterId, setHistoryEncounterId] = useState<number | null>(null);
  const [reasonForm, setReasonForm] = useState<{ typeOfReopen: string; reason: string }>({
    typeOfReopen: '',
    reason: ''
  });
  const typeOfReopenOptions = useEnumOptions('TypeOfReopen');

  const encounterIds = useMemo(
    () => encounters.map(row => Number(row.id)).filter(id => Number.isFinite(id)),
    [encounters]
  );
  const { currentData: summaries } = useGetAmendmentSummariesQuery(encounterIds, {
    skip: encounterIds.length === 0
  });
  const summaryByEncounter = useMemo(() => {
    const map = new Map<number, EncounterAmendmentSummary>();
    (summaries ?? []).forEach(summary => map.set(Number(summary.encounterId), summary));
    return map;
  }, [summaries]);
  const [startAmendment, { isLoading: isStartingAmendment }] = useStartAmendmentMutation();
  const [finishAmendment, { isLoading: isFinishingAmendment }] = useFinishAmendmentMutation();
  const [getEncounterById] = useLazyGetEncounterByIdQuery();

  const getSummary = (row: Pick<PatientEncounter, 'id'>) => summaryByEncounter.get(Number(row.id));
  const isAmendmentOpen = (row: Pick<PatientEncounter, 'id'>) => Boolean(getSummary(row)?.amendmentOpen);
  const canAmend = (row: any) =>
    !isAmendmentOpen(row) && AMENDABLE_STATUSES.has(getEncounterTreatmentStatus(row));
  const canOpenAmendment = (row: any) => isAmendmentOpen(row);
  const canFinish = (row: any) => isAmendmentOpen(row) && getSummary(row)?.openSessionId != null;
  const hasHistory = (row: Pick<PatientEncounter, 'id'>) => (getSummary(row)?.amendmentCount ?? 0) > 0;

  const askAmend = (row: any) => {
    setReasonForm({ typeOfReopen: '', reason: '' });
    setAmendTarget(row);
  };

  const askFinish = (row: Pick<PatientEncounter, 'id'>) => {
    const summary = getSummary(row);
    if (summary?.openSessionId == null) return;
    setFinishTarget({
      encounterId: Number(row.id),
      sessionId: Number(summary.openSessionId),
      sessionNumber: summary.latestSessionNumber,
      typeOfReopen: summary.latestTypeOfReopen,
      reason: summary.latestReason
    });
  };

  const showHistory = (row: Pick<PatientEncounter, 'id'>) => setHistoryEncounterId(Number(row.id));

  const confirmAmendment = async () => {
    if (amendTarget?.id == null) return;
    const typeOfReopen = String(reasonForm.typeOfReopen ?? '').trim();
    const reason = String(reasonForm.reason ?? '').trim();
    if (!typeOfReopen) {
      dispatch(notify({ msg: 'A type of reopen is required to amend a visit.', sev: 'warning' }));
      return;
    }
    if (!reason) {
      dispatch(notify({ msg: 'A reason is required to amend a visit.', sev: 'warning' }));
      return;
    }
    try {
      await startAmendment({ encounterId: amendTarget.id, typeOfReopen, reason }).unwrap();
      dispatch(notify({ msg: 'Visit amendment started', sev: 'success' }));
      const target = amendTarget;
      setAmendTarget(null);
      setReasonForm({ typeOfReopen: '', reason: '' });
      // Reload the visit so it opens with the status the server saved
      let updated: PatientEncounter;
      try {
        updated = await getEncounterById({ id: target.id }).unwrap();
      } catch {
        dispatch(notify({ msg: 'Amendment started, but the visit could not be reloaded', sev: 'warning' }));
        onFinished?.();
        return;
      }
      onOpenEncounter({ ...target, ...updated, treatmentStatus: updated.treatmentStatus ?? updated.status }, true);
    } catch (error: any) {
      dispatch(
        notify({
          msg: error?.data?.detail || error?.data?.message || 'Unable to start the visit amendment',
          sev: 'warning'
        })
      );
    }
  };

  const confirmFinish = async () => {
    if (finishTarget == null) return;
    try {
      await finishAmendment({
        encounterId: finishTarget.encounterId,
        sessionId: finishTarget.sessionId
      }).unwrap();
      dispatch(notify({ msg: 'Visit amendment finished', sev: 'success' }));
      setFinishTarget(null);
      onFinished?.();
    } catch (error: any) {
      dispatch(
        notify({
          msg: error?.data?.detail || error?.data?.message || 'Unable to finish the visit amendment',
          sev: 'warning'
        })
      );
    }
  };

  const modals = (
    <>
      <MyModal
        open={amendTarget != null}
        setOpen={open => {
          if (!open) {
            setAmendTarget(null);
            setReasonForm({ typeOfReopen: '', reason: '' });
          }
        }}
        title={<Translate>Amend Visit</Translate>}
        size="36vw"
        bodyheight="auto"
        actionButtonLabel="Confirm"
        actionButtonLoading={isStartingAmendment}
        isDisabledActionBtn={
          !String(reasonForm.typeOfReopen ?? '').trim() || !String(reasonForm.reason ?? '').trim()
        }
        actionButtonFunction={confirmAmendment}
        content={
          <Form fluid>
            <MyInput
              width="100%"
              fieldType="select"
              fieldLabel="Type Of Reopen"
              fieldName="typeOfReopen"
              selectData={typeOfReopenOptions}
              record={reasonForm}
              setRecord={setReasonForm}
              required
            />
            <MyInput
              width="100%"
              fieldType="textarea"
              fieldLabel="Reason"
              fieldName="reason"
              height={120}
              record={reasonForm}
              setRecord={setReasonForm}
              required
            />
          </Form>
        }
      />
      <AmendmentHistoryModal
        open={historyEncounterId != null}
        encounterId={historyEncounterId}
        onClose={() => setHistoryEncounterId(null)}
      />
      <MyModal
        open={finishTarget != null}
        setOpen={open => {
          if (!open) setFinishTarget(null);
        }}
        title={<Translate>Finish Amendment</Translate>}
        size="36vw"
        bodyheight="auto"
        actionButtonLabel="Finish Amendment"
        actionButtonLoading={isFinishingAmendment}
        actionButtonFunction={confirmFinish}
        content={
          <div>
            <p>
              <Translate>Are you sure you want to finish this amendment?</Translate>
            </p>
            <p>
              <Translate>Amendment</Translate> #{finishTarget?.sessionNumber ?? '-'}
            </p>
            <p>
              <Translate>Type Of Reopen</Translate>:{' '}
              {finishTarget?.typeOfReopen ? formatEnumString(finishTarget.typeOfReopen) : '-'}
            </p>
            <p>
              <Translate>Reason</Translate>: {finishTarget?.reason || '-'}
            </p>
          </div>
        }
      />
    </>
  );

  return {
    summaryByEncounter,
    getSummary,
    isAmendmentOpen,
    canAmend,
    canOpenAmendment,
    canFinish,
    hasHistory,
    askAmend,
    askFinish,
    showHistory,
    modals
  };
};

export default useVisitAmendment;
