import React from 'react';

import MyInput from '@/components/MyInput';

import type { PatientSearch } from './types';

type PatientSearchFieldsProps = {
  value: PatientSearch;
  onChange: (value: PatientSearch) => void;
};

/** Encounter number and patient MRN filters, as on the claims registry. */
const PatientSearchFields: React.FC<PatientSearchFieldsProps> = ({ value, onChange }) => (
  <>
    <MyInput
      fieldLabel="Encounter Number"
      fieldName="encounterNumber"
      fieldType="text"
      record={value}
      setRecord={onChange}
      width="150px"
    />
    <MyInput
      fieldLabel="Patient MRN"
      fieldName="medicalRecordNumber"
      fieldType="text"
      record={value}
      setRecord={onChange}
      width="150px"
    />
  </>
);

export default PatientSearchFields;
