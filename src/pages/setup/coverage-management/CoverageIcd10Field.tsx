import React, { useRef } from 'react';
import { MdFileDownload, MdFileUpload } from 'react-icons/md';
import Translate from '@/components/Translate';
import MyButton from '@/components/MyButton/MyButton';
import Icd10DiagnosisSearch from '@/components/Icd10DiagnosisSearch';
import { useAppDispatch } from '@/hooks';
import {
  useDownloadCoverageDiagnosisTemplateMutation,
  useImportCoverageDiagnosesMutation
} from '@/services/setup/coverageManagement/coverageManagementService';
import {
  diagnosisIdsOf,
  notifyError,
  notifySuccess,
  unmatchedDiagnosisCodesOf,
  withSelectedDiagnoses
} from './coverageHelpers';

const TEMPLATE_FILE_NAME = 'diagnosis-import-template.xlsx';

const CoverageIcd10Field = ({
  record,
  setRecord,
  required
}: {
  record: any;
  setRecord: (next: any) => void;
  required?: boolean;
}) => {
  const dispatch = useAppDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [downloadTemplate, { isLoading: downloading }] = useDownloadCoverageDiagnosisTemplateMutation();
  const [importDiagnoses, { isLoading: importing }] = useImportCoverageDiagnosesMutation();

  const saveTemplate = async () => {
    try {
      const blob = await downloadTemplate().unwrap();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = TEMPLATE_FILE_NAME;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error: any) {
      notifyError(dispatch, error, 'Unable to download the template');
    }
  };

  const importFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    try {
      const result = await importDiagnoses(file).unwrap();
      const ids = [...diagnosisIdsOf(record), ...result.diagnoses.map(diagnosis => diagnosis.diagnosisId)];
      const unmatched = Array.from(new Set([...unmatchedDiagnosisCodesOf(record), ...result.notFoundCodes]));
      setRecord({ ...withSelectedDiagnoses(record, Array.from(new Set(ids))), unmatchedDiagnosisCodes: unmatched });
      notifySuccess(dispatch, `${result.diagnoses.length} diagnoses imported`);
    } catch (error: any) {
      notifyError(dispatch, error, 'Unable to import diagnoses');
    }
  };

  return (
    <div className="coverage-icd10-field">
      <Icd10DiagnosisSearch
        multiple
        diagnosisIds={diagnosisIdsOf(record)}
        setDiagnosisIds={ids => setRecord(withSelectedDiagnoses(record, ids))}
        label="Specific diagnoses"
        required={required}
        compact
      />
      <div className="coverage-icd10-import">
        <MyButton
          appearance="ghost"
          color="var(--deep-blue)"
          prefixIcon={() => <MdFileDownload />}
          loading={downloading}
          onClick={saveTemplate}
        >
          Download template
        </MyButton>
        <MyButton
          appearance="ghost"
          color="var(--deep-blue)"
          prefixIcon={() => <MdFileUpload />}
          loading={importing}
          onClick={() => fileInputRef.current?.click()}
        >
          Import diagnoses
        </MyButton>
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls"
          hidden
          onChange={importFile}
        />
      </div>
      <p className="coverage-icd10-hint">
        <Translate>
          Add as many specific diagnoses as needed. Selecting a parent code (for example A00) applies this rule to the whole group under it (A00.0, A00.1, ...).
        </Translate>{' '}
        <Translate>The template's Diagnosis List sheet has every diagnosis in the system to pick codes from.</Translate>
      </p>
    </div>
  );
};

export default CoverageIcd10Field;
