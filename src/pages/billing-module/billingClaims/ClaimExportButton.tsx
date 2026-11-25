import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileExcel } from '@fortawesome/free-solid-svg-icons';
import * as XLSX from 'xlsx';

import MyButton from '@/components/MyButton/MyButton';
import { useAppDispatch } from '@/hooks';
import { useLazyGetEncountersByIdsQuery } from '@/services/encounters/patientEncounterService';
import { useGetBulkPatientBasicInfoMutation } from '@/services/patient/patientService';
import { useLazyGetClaimTrackingQuery } from '@/services/waseel-integration/claimService';
import type { ClaimTrackingResponse } from '@/types/model-types-new';
import { formatDateWithoutSeconds, formatEnumString } from '@/utils';
import { notify } from '@/utils/uiReducerActions';

import {
  formatPatientName,
  getClaimItems,
  type ClaimTrackingFilterParams
} from './utils';

type ClaimExportButtonProps = {
  filters: ClaimTrackingFilterParams | null;
};

const EXPORT_PAGE_SIZE = 500;
const LOOKUP_CHUNK_SIZE = 500;

const chunk = <T,>(values: T[], size: number): T[][] => {
  const chunks: T[][] = [];
  for (let start = 0; start < values.length; start += size) {
    chunks.push(values.slice(start, start + size));
  }
  return chunks;
};

const distinctIds = (values: Array<number | null | undefined>) =>
  Array.from(new Set(values.filter((id): id is number => id != null)));

/** Exports every claim matching the applied search, not only the page on screen. */
const ClaimExportButton: React.FC<ClaimExportButtonProps> = ({ filters }) => {
  const dispatch = useAppDispatch();
  const [exporting, setExporting] = useState(false);

  const [fetchClaims] = useLazyGetClaimTrackingQuery();
  const [fetchEncounters] = useLazyGetEncountersByIdsQuery();
  const [fetchPatients] = useGetBulkPatientBasicInfoMutation();

  const fetchAllClaims = async (applied: ClaimTrackingFilterParams) => {
    const query = { ...applied, latestPerEncounter: true, size: EXPORT_PAGE_SIZE, sort: 'id,desc' };
    const first = await fetchClaims({ ...query, page: 0 }).unwrap();
    const rows: ClaimTrackingResponse[] = [...first.data];
    const pageCount = Math.ceil(first.totalCount / EXPORT_PAGE_SIZE);
    for (let page = 1; page < pageCount; page += 1) {
      const next = await fetchClaims({ ...query, page }).unwrap();
      rows.push(...next.data);
    }
    return rows;
  };

  const fetchEncounterMap = async (claims: ClaimTrackingResponse[]) => {
    const map = new Map<number, any>();
    for (const ids of chunk(distinctIds(claims.map(claim => claim.encounterId)), LOOKUP_CHUNK_SIZE)) {
      const encounters = await fetchEncounters({ ids }).unwrap();
      (encounters ?? []).forEach((encounter: any) => map.set(Number(encounter.id), encounter));
    }
    return map;
  };

  const fetchPatientMap = async (claims: ClaimTrackingResponse[]) => {
    const map = new Map<string, any>();
    for (const ids of chunk(distinctIds(claims.map(claim => claim.patientId)), LOOKUP_CHUNK_SIZE)) {
      const patients = await fetchPatients(ids).unwrap();
      (patients ?? []).forEach((patient: any, index: number) => {
        map.set(String(patient?.id ?? ids[index]), patient);
      });
    }
    return map;
  };

  const handleExport = async () => {
    if (!filters) return;
    setExporting(true);
    try {
      const claims = await fetchAllClaims(filters);
      if (!claims.length) {
        dispatch(notify({ msg: 'No claims match the current search.', sev: 'warning' }));
        return;
      }
      const [encounterMap, patientMap] = await Promise.all([
        fetchEncounterMap(claims),
        fetchPatientMap(claims)
      ]);

      const rows = claims.map(claim => {
        const patient = patientMap.get(String(claim.patientId));
        const encounter = encounterMap.get(Number(claim.encounterId));
        return {
          'Claim Reference': claim.claimReference || claim.provClaimNo || '-',
          Statement: claim.settlementNo || '-',
          'Upload Name': claim.uploadName || '-',
          'Upload ID': claim.uploadId ?? '-',
          Patient: formatPatientName(patient),
          MRN: patient?.medicalRecordNumber || '-',
          Encounter: encounter?.encounterNumber || claim.encounterId || '-',
          'Pre-Auth Ref': claim.preAuthRefNo || claim.approvalResponseId || '-',
          Type: formatEnumString(claim.claimType) || '-',
          'Sub Type': formatEnumString(claim.claimSubType) || '-',
          Items: getClaimItems(claim).length,
          'Claim Share': claim.totalNet ?? '-',
          'Claim Approved From Insurance': claim.approvedAmount ?? '-',
          'HIS Claim Status': formatEnumString(claim.status) || '-',
          'Insurance Status': claim.waseelStatusLabel || formatEnumString(claim.waseelStatus) || '-',
          Reason: claim.statusDescription || '-',
          Submitted: claim.submittedAt ? formatDateWithoutSeconds(claim.submittedAt) : '-'
        };
      });

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), 'Claims');
      XLSX.writeFile(workbook, `claims-registry-${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (error: any) {
      dispatch(
        notify({
          msg: error?.data?.detail || error?.data?.message || 'Failed to export claims',
          sev: 'error'
        })
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <MyButton
      prefixIcon={() => <FontAwesomeIcon icon={faFileExcel} />}
      color="var(--deep-blue)"
      onClick={() => {
        void handleExport();
      }}
      loading={exporting}
      disabled={!filters || exporting}
    >
      Export Excel
    </MyButton>
  );
};

export default ClaimExportButton;
