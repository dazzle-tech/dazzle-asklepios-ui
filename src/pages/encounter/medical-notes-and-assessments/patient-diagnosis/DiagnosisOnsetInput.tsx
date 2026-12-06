import React, { useEffect } from 'react';
import MyInput from '@/components/MyInput';
import { useAppDispatch } from '@/hooks';
import { notify } from '@/utils/uiReducerActions';
import { useEnumOptions } from '@/services/enumsApi';
import { useGetOnsetDatePreviewQuery } from '@/services/medicalsheetsEncounter/clinicalVisit/patientDiagnosisService';

/** Fields of a diagnosis form that hold the onset: how long before the visit the complaint started. */
export type DiagnosisOnsetFields = {
  onsetDuration?: number | string | null;
  onsetDurationUnit?: string | null;
};

type DiagnosisOnsetInputProps<T extends DiagnosisOnsetFields> = {
  encounterId: number | null;
  record: T;
  setRecord: (record: T) => void;
  required?: boolean;
  disabled?: boolean;
};

/** The onset duration as a number, or null while the field is empty. */
export const onsetDurationValue = (value: number | string | null | undefined): number | null =>
  value === '' || value === null || value === undefined ? null : Number(value);

/**
 * Onset of a diagnosis: the user enters a number and a unit (e.g. 3 Days) and the server
 * counts the onset date back from the visit date; the date is shown read only.
 */
const DiagnosisOnsetInput = <T extends DiagnosisOnsetFields>({
  encounterId,
  record,
  setRecord,
  required = false,
  disabled = false
}: DiagnosisOnsetInputProps<T>) => {
  const dispatch = useAppDispatch();
  const unitOptions = useEnumOptions('OnsetDurationUnit');
  const duration = onsetDurationValue(record?.onsetDuration);
  const unit = record?.onsetDurationUnit || null;

  const { data: onsetDate, error } = useGetOnsetDatePreviewQuery(
    { encounterId: encounterId as number, duration: duration as number, unit: unit as string },
    { skip: !encounterId || duration === null || !unit }
  );

  // The server rejects an onset it cannot accept, e.g. one before the patient's date of birth
  useEffect(() => {
    if (!error) return;
    const data = (error as any)?.data ?? {};
    dispatch(notify({ msg: data?.title || data?.detail || 'Invalid onset.', sev: 'warning' }));
  }, [error, dispatch]);

  return (
    <>
      <MyInput
        width="6vw"
        required={required}
        fieldType="number"
        fieldName="onsetDuration"
        fieldLabel="Onset"
        record={record}
        setRecord={setRecord}
        showZero
        disabled={disabled}
      />
      <MyInput
        width="9vw"
        required={required}
        fieldType="select"
        selectData={unitOptions ?? []}
        selectDataLabel="label"
        selectDataValue="value"
        fieldName="onsetDurationUnit"
        fieldLabel="Unit"
        record={record}
        setRecord={setRecord}
        disabled={disabled}
      />
      <MyInput
        width="10vw"
        fieldType="date"
        fieldName="onsetDate"
        fieldLabel="Onset Date"
        record={{ onsetDate: duration !== null && unit && !error ? onsetDate ?? null : null }}
        disabled
      />
    </>
  );
};

export default DiagnosisOnsetInput;
