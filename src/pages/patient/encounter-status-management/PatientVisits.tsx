import React, { useState } from 'react';
import { skipToken } from '@reduxjs/toolkit/query';
import { Message } from 'rsuite';
import MyButton from '@/components/MyButton/MyButton';
import MyTable from '@/components/MyTable';
import SectionContainer from '@/components/SectionsoContainer';
import Translate from '@/components/Translate';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { setSelectedDepartment } from '@/reducers/authSlice';
import { useGetEncountersByPatientQuery } from '@/services/encounters/patientEncounterService';
import { useGetDepartmentByIdQuery, useLazyGetDepartmentByIdQuery } from '@/services/security/departmentService';
import { useLazyGetActiveUserDepartmentsByUserQuery } from '@/services/security/userDepartmentsService';
import { useGetPractitionerByIdQuery } from '@/services/setup/practitioner/PractitionerService';
import type { Patient, PatientEncounter } from '@/types/model-types-new';
import { formatDateWithoutSeconds, formatEnumString } from '@/utils';
import {
  getEncounterLifecycleStatus,
  getEncounterTreatmentStatus
} from '@/utils/encounterStatusHelpers';
import { notify } from '@/utils/uiReducerActions';
import { useNavigate } from 'react-router-dom';
import useVisitAmendment from './useVisitAmendment';

export const PENDING_ENCOUNTER_OPEN_KEY = 'encounter-status-management.pending-open';

const DepartmentName = ({ id }: { id?: number }) => {
  const { currentData, isFetching, isError } = useGetDepartmentByIdQuery(id ?? skipToken);
  if (isFetching) return <Translate>Loading...</Translate>;
  if (isError) return <Translate>Unavailable</Translate>;
  return <>{currentData?.name || '-'}</>;
};

const PractitionerName = ({ id }: { id?: number }) => {
  const { currentData, isFetching, isError } = useGetPractitionerByIdQuery(id ?? skipToken);
  if (isFetching) return <Translate>Loading...</Translate>;
  if (isError) return <Translate>Unavailable</Translate>;
  return <>{[currentData?.firstName, currentData?.lastName].filter(Boolean).join(' ') || '-'}</>;
};

const PatientVisits = ({ patient }: { patient: Patient }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const selectedDepartment = useAppSelector(state => state.auth.selectedDepartment);
  const userId = useAppSelector(state => state.auth.user?.id);
  const [fetchDepartmentById] = useLazyGetDepartmentByIdQuery();
  const [fetchActiveDepartments] = useLazyGetActiveUserDepartmentsByUserQuery();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(15);
  const patientId = patient.id;
  const { currentData, isFetching, isError, refetch } = useGetEncountersByPatientQuery(
    { patientId: patientId ?? 0, page, size: rowsPerPage, sort: 'createdDate,desc' },
    { skip: patientId == null, refetchOnMountOrArgChange: true }
  );
  const amendment = useVisitAmendment({
    encounters: currentData?.data ?? [],
    onOpenEncounter: (row, amendmentOpen) => openEncounter(row, amendmentOpen),
    onFinished: () => refetch()
  });
  const { summaryByEncounter } = amendment;
  const openEncounter = async (row: PatientEncounter, amendmentOpen: boolean) => {
    const encounter = row;
    const navigationState = {
      info: 'toEncounter',
      fromPage: 'Encounter_Status_Management',
      patient,
      encounter,
      viewMode: amendmentOpen ? undefined : 'readOnly',
      isAmendmentOpen: amendmentOpen
    };

    if (row.departmentId == null) {
      dispatch(notify({ msg: 'This encounter has no department.', sev: 'warning' }));
      return;
    }

    let department: { id?: number; name?: string; facilityId?: string | number | null } | undefined;
    try {
      department = await fetchDepartmentById(row.departmentId).unwrap();
    } catch {
      department = undefined;
    }
    if (department?.id == null) {
      dispatch(notify({ msg: 'The encounter department could not be found.', sev: 'warning' }));
      return;
    }

    if (userId == null) {
      dispatch(notify({ msg: 'You do not have permission to access this department.', sev: 'warning' }));
      return;
    }

    let assignments: Array<{
      departmentId?: string | number | null;
      facilityId?: string | number | null;
      departmentName?: string | null;
      facilityName?: string | null;
    }> = [];
    try {
      assignments = await fetchActiveDepartments({
        userId,
        facilityId: department.facilityId ?? selectedDepartment?.facilityId ?? 'no-facility'
      }).unwrap();
    } catch {
      dispatch(notify({ msg: 'You do not have permission to access this department.', sev: 'warning' }));
      return;
    }

    const assignment = assignments.find(
      item => String(item.departmentId ?? '') === String(row.departmentId)
    );
    if (!assignment) {
      dispatch(notify({ msg: 'You do not have permission to access this department.', sev: 'warning' }));
      return;
    }

    const nextDepartment = {
      departmentId: row.departmentId,
      facilityId: assignment.facilityId ?? department.facilityId ?? null,
      departmentName: assignment.departmentName ?? department.name ?? null,
      facilityName: assignment.facilityName ?? null
    };
    const alreadySelected =
      String(selectedDepartment?.departmentId ?? '') === String(nextDepartment.departmentId ?? '') &&
      String(selectedDepartment?.facilityId ?? '') === String(nextDepartment.facilityId ?? '');

    if (alreadySelected) {
      navigate('/encounter', { state: navigationState });
      return;
    }

    dispatch(setSelectedDepartment(nextDepartment));
    sessionStorage.setItem(
      PENDING_ENCOUNTER_OPEN_KEY,
      JSON.stringify({
        departmentId: nextDepartment.departmentId,
        facilityId: nextDepartment.facilityId,
        state: navigationState
      })
    );
    setTimeout(() => {
      window.location.reload();
    }, 50);
  };

  const columns = [
    {
      key: 'encounterNumber',
      title: <Translate>Encounter Number</Translate>,
      render: (row: PatientEncounter) => row.encounterNumber || '-'
    },
    {
      key: 'encounterDate',
      title: <Translate>Visit Date</Translate>,
      render: (row: PatientEncounter) =>
        row.encounterDate ? formatDateWithoutSeconds(row.encounterDate) : '-'
    },
    {
      key: 'encounterType',
      title: <Translate>Encounter Type</Translate>,
      render: (row: PatientEncounter) => formatEnumString(row.encounterType) || '-'
    },
    {
      key: 'practitioner',
      title: <Translate>Practitioner</Translate>,
      render: (row: PatientEncounter) => <PractitionerName id={row.practitionerId} />
    },
    {
      key: 'encounterStatus',
      title: <Translate>Status</Translate>,
      render: (row: PatientEncounter) => formatEnumString(getEncounterLifecycleStatus(row)) || '-'
    },
    {
      key: 'treatmentStatus',
      title: <Translate>Treatment Status</Translate>,
      render: (row: PatientEncounter) => formatEnumString(getEncounterTreatmentStatus(row)) || '-'
    },
    {
      key: 'department',
      title: <Translate>Department</Translate>,
      render: (row: PatientEncounter) => <DepartmentName id={row.departmentId} />
    },
    {
      key: 'amendments',
      title: <Translate>Amendments</Translate>,
      render: (row: PatientEncounter) => summaryByEncounter.get(Number(row.id))?.amendmentCount ?? 0
    },
    {
      key: 'amendmentStatus',
      title: <Translate>Amendment Status</Translate>,
      render: (row: PatientEncounter) => {
        const summary = summaryByEncounter.get(Number(row.id));
        if (!summary || summary.amendmentCount === 0) return '-';
        return summary.amendmentOpen ? 'OPEN' : 'CLOSED';
      }
    },
    {
      key: 'latestTypeOfReopen',
      title: <Translate>Type Of Reopen</Translate>,
      render: (row: PatientEncounter) => {
        const typeOfReopen = summaryByEncounter.get(Number(row.id))?.latestTypeOfReopen;
        return typeOfReopen ? formatEnumString(typeOfReopen) : '-';
      }
    },
    {
      key: 'latestReason',
      title: <Translate>Latest Reason</Translate>,
      render: (row: PatientEncounter) => summaryByEncounter.get(Number(row.id))?.latestReason || '-'
    },
    {
      key: 'amendedBy',
      title: <Translate>Amended By</Translate>,
      render: (row: PatientEncounter) => summaryByEncounter.get(Number(row.id))?.amendedBy || '-'
    },
    {
      key: 'amendedAt',
      title: <Translate>Amended At</Translate>,
      render: (row: PatientEncounter) => {
        const amendedAt = summaryByEncounter.get(Number(row.id))?.amendedAt;
        return amendedAt ? formatDateWithoutSeconds(amendedAt) : '-';
      }
    },
    {
      key: 'actions',
      title: <Translate>Actions</Translate>,
      render: (row: PatientEncounter) => {
        const amendmentOpen = amendment.canOpenAmendment(row);
        return (
          <div className="admin-visit-actions">
            <MyButton size="small" appearance="ghost" onClick={() => openEncounter(row, false)}>
              <Translate>View</Translate>
            </MyButton>
            {amendmentOpen && (
              <MyButton size="small" onClick={() => openEncounter(row, true)}>
                <Translate>Open Amendment</Translate>
              </MyButton>
            )}
            {amendment.canFinish(row) && (
              <MyButton size="small" appearance="ghost" onClick={() => amendment.askFinish(row)}>
                <Translate>Finish Amendment</Translate>
              </MyButton>
            )}
            {amendment.canAmend(row) && (
              <MyButton size="small" onClick={() => amendment.askAmend(row)}>
                <Translate>Amend Visit</Translate>
              </MyButton>
            )}
            {amendment.hasHistory(row) && (
              <MyButton size="small" appearance="ghost" onClick={() => amendment.showHistory(row)}>
                <Translate>Amendment History</Translate>
              </MyButton>
            )}
          </div>
        );
      }
    }
  ];

  return (
    <SectionContainer
      title={<Translate>Patient Visits</Translate>}
      content={
        <>
          {isError && (
            <Message type="error">
              <Translate>Unable to load patient visits.</Translate>{' '}
              <MyButton appearance="link" onClick={() => refetch()}>
                Retry
              </MyButton>
            </Message>
          )}
          <MyTable
            data={currentData?.data ?? []}
            columns={columns}
            loading={isFetching}
            page={page}
            rowsPerPage={rowsPerPage}
            totalCount={currentData?.totalCount ?? 0}
            onPageChange={(_, nextPage) => setPage(nextPage)}
            onRowsPerPageChange={event => {
              setRowsPerPage(Number(event.target.value));
              setPage(0);
            }}
            dontTranslateData
          />
          {amendment.modals}
        </>
      }
    />
  );
};

export default PatientVisits;
