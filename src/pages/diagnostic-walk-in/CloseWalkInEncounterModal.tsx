import React, { useEffect, useState } from 'react';
import { Checkbox, Input, InputGroup } from 'rsuite';
import { skipToken } from '@reduxjs/toolkit/query';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import MyModal from '@/components/MyModal/MyModal';
import MyTable from '@/components/MyTable';
import Translate from '@/components/Translate';
import { useAppDispatch } from '@/hooks';
import { notify } from '@/utils/uiReducerActions';
import { useCompleteEncounterMutation } from '@/services/encounters/patientEncounterService';
import {
  useCreatePatientDiagnosisMutation,
  useLazyGetPrimaryPatientDiagnosisByEncounterIdQuery,
  useUpdatePatientDiagnosisMutation
} from '@/services/medicalsheetsEncounter/clinicalVisit/patientDiagnosisService';
import {
  type ICDDiagnosisDTO,
  useGetIcdDiagnosisByIdQuery,
  useSearchIcdDiagnosesQuery
} from '@/services/setup/icdTreeService';

/** Walk-in lab / rad visits may only take a primary diagnosis from this ICD range. */
const DIAGNOSIS_CODE_FROM = 'Z00';
const DIAGNOSIS_CODE_TO = 'Z99';
const PAGE_SIZE = 10;
const SEARCH_DELAY_MS = 400;

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Row of the walk-in list: a patient encounter. */
  encounter: any | null;
  patientName?: string;
  onCompleted: () => void;
};

const errorMessage = (err: any) =>
  err?.data?.detail || err?.data?.title || err?.data?.message || err?.message || 'Unexpected server error occurred.';

const diagnosisLabel = (d?: Partial<ICDDiagnosisDTO> | null) =>
  d ? [d.icdCode, d.icdShortDescription ?? d.icdFullDescription].filter(Boolean).join(' — ') : '';

/**
 * Closes a walk-in visit: saves the chosen primary diagnosis (Z00 – Z99) and completes the encounter.
 * A primary diagnosis already on the visit is shown selected and is updated, not added twice.
 */
const CloseWalkInEncounterModal: React.FC<Props> = ({ open, setOpen, encounter, patientName, onCompleted }) => {
  const dispatch = useAppDispatch();
  const encounterId = encounter?.id ?? null;
  const patientId = encounter?.patientId ?? encounter?.patient?.id ?? null;

  const [searchText, setSearchText] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [existingPrimary, setExistingPrimary] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);

  const [loadPrimary] = useLazyGetPrimaryPatientDiagnosisByEncounterIdQuery();
  const [createDiagnosis] = useCreatePatientDiagnosisMutation();
  const [updateDiagnosis] = useUpdatePatientDiagnosisMutation();
  const [completeEncounter] = useCompleteEncounterMutation();

  // Reset the form for every visit the modal is opened for.
  useEffect(() => {
    if (!open || !encounterId) return;
    setSearchText('');
    setKeyword('');
    setPage(0);
    setSelectedId(null);
    setExistingPrimary(null);

    loadPrimary({ encounterId, timestamp: Date.now() })
      .unwrap()
      .then(primary => {
        if (primary?.id) {
          setExistingPrimary(primary);
          setSelectedId(primary.diagnosisId ?? null);
        }
      })
      .catch(() => setExistingPrimary(null));
  }, [open, encounterId]);

  useEffect(() => {
    const handle = setTimeout(() => {
      setKeyword(searchText.trim());
      setPage(0);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(handle);
  }, [searchText]);

  const { data: diagnosesPage, isFetching: diagnosesLoading } = useSearchIcdDiagnosesQuery(
    open
      ? {
          keyword: keyword || undefined,
          codeFrom: DIAGNOSIS_CODE_FROM,
          codeTo: DIAGNOSIS_CODE_TO,
          page,
          size: PAGE_SIZE
        }
      : skipToken
  );

  const { data: selectedDiagnosis } = useGetIcdDiagnosisByIdQuery(
    open && selectedId ? { id: selectedId } : skipToken
  );

  const handleComplete = async () => {
    if (!encounterId || !patientId || !selectedId) return;
    setSaving(true);
    try {
      if (existingPrimary?.id) {
        if (existingPrimary.diagnosisId !== selectedId) {
          await updateDiagnosis({
            id: existingPrimary.id,
            data: { ...existingPrimary, diagnosisId: selectedId }
          }).unwrap();
        }
      } else {
        await createDiagnosis({
          patientId,
          encounterId,
          diagnosisId: selectedId,
          type: 'PRIMARY',
          suspected: false,
          major: false
        }).unwrap();
      }

      await completeEncounter({ id: encounterId }).unwrap();
      dispatch(notify({ msg: 'Encounter completed successfully', sev: 'success' }));
      setOpen(false);
      onCompleted();
    } catch (err) {
      dispatch(notify({ msg: errorMessage(err), sev: 'error' }));
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'select',
      title: '',
      width: 60,
      align: 'center' as const,
      exportable: false,
      // Only one primary diagnosis: checking a row replaces the previous choice, unchecking clears it.
      render: (row: ICDDiagnosisDTO) => (
        <Checkbox
          checked={row.id != null && row.id === selectedId}
          onChange={(_, checked) => setSelectedId(checked && row.id != null ? Number(row.id) : null)}
          onClick={e => e.stopPropagation()}
        />
      )
    },
    { key: 'icdCode', title: <Translate>Code</Translate>, width: 120, render: (row: ICDDiagnosisDTO) => row.icdCode },
    {
      key: 'description',
      title: <Translate>Description</Translate>,
      render: (row: ICDDiagnosisDTO) => row.icdShortDescription ?? row.icdFullDescription ?? ''
    }
  ];

  return (
    <MyModal
      open={open}
      setOpen={setOpen}
      title="Complete Encounter"
      size="760px"
      bodyheight="62vh"
      actionButtonLabel="Complete Encounter"
      actionButtonLoading={saving}
      isDisabledActionBtn={saving || !selectedId || !patientId}
      actionButtonFunction={handleComplete}
      content={
        <div className="dwi-close-modal">
          <div className="dwi-close-modal__visit">
            <span>
              <Translate>Encounter</Translate>: <b>{encounter?.encounterNumber}</b>
            </span>
            <span>
              <Translate>Patient</Translate>: <b>{patientName ?? ''}</b>
            </span>
          </div>

          <div className="dwi-close-modal__label">
            <Translate>Primary Diagnosis</Translate> <span className="dwi-close-modal__required">*</span>
            <span className="dwi-close-modal__hint">
              ({DIAGNOSIS_CODE_FROM} – {DIAGNOSIS_CODE_TO})
            </span>
          </div>

          <div className="dwi-close-modal__selected">
            {selectedId ? (
              diagnosisLabel(selectedDiagnosis) || '…'
            ) : (
              <Translate>No diagnosis selected</Translate>
            )}
          </div>

          <InputGroup inside>
            <Input placeholder="Search by code or description" value={searchText} onChange={v => setSearchText(v)} />
            <InputGroup.Addon>
              <FontAwesomeIcon icon={faMagnifyingGlass} />
            </InputGroup.Addon>
          </InputGroup>

          <MyTable
            height={330}
            data={diagnosesPage?.data ?? []}
            columns={columns}
            loading={diagnosesLoading}
            onRowClick={(row: ICDDiagnosisDTO) => row.id != null && setSelectedId(Number(row.id))}
            rowClassName={(row: ICDDiagnosisDTO) =>
              row.id === selectedId ? 'dwi-close-modal__row--selected' : 'dwi-close-modal__row'
            }
            page={page}
            rowsPerPage={PAGE_SIZE}
            totalCount={diagnosesPage?.totalCount ?? 0}
            onPageChange={(_: unknown, p: number) => setPage(p)}
            dontTranslateData
          />
        </div>
      }
    />
  );
};

export default CloseWalkInEncounterModal;
