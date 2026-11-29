import React, { useEffect, useMemo, useState } from 'react';
import { Form, Panel } from 'rsuite';
import { skipToken } from '@reduxjs/toolkit/query';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBoltLightning, faFlaskVial, faRotateRight } from '@fortawesome/free-solid-svg-icons';
import MyButton from '@/components/MyButton/MyButton';
import MyInput from '@/components/MyInput';
import MyModal from '@/components/MyModal/MyModal';
import MyTable from '@/components/MyTable';
import Translate from '@/components/Translate';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { setDivContent, setPageCode } from '@/reducers/divSlice';
import { notify } from '@/utils/uiReducerActions';
import { extractPaginationFromLink } from '@/utils/paginationHelper';
import { formatEnumString } from '@/utils';
import type { Patient } from '@/types/model-types-new';
import PatientSearch from '@/pages/patient/encounter-status-management/PatientSearch';
import QuickPatient from '@/pages/patient/facility-patient-list/QuickPatient';
import TestTypeSections from '@/pages/encounter/encounter-component/diagnostics-order-new/test-type-sections/TestTypeSections';
import { normalizeSearchText } from '@/pages/encounter/encounter-component/diagnostics-order-new/test-type-sections/TestTypeSection';
import '@/pages/encounter/encounter-component/diagnostics-order-new/styles.less';
import { useGetFacilityByIdQuery } from '@/services/security/facilityService';
import { useGetActivePractitionersByFacilityQuery } from '@/services/setup/practitioner/PractitionerService';
import { useFilterEncountersQuery } from '@/services/encounters/patientEncounterService';
import {
  DiagnosticWalkInVisitVM,
  useCreateDiagnosticWalkInMutation
} from '@/services/appointment/appointmentService';
import './styles.less';

const PAGE_CODE = 'DIAGNOSTIC_WALK_IN';
const PRACTITIONER_PAGE_SIZE = 20;

const todayISO = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const isRadiology = (test: any) => normalizeSearchText(test?.type) === 'radiology';

const pickTestId = (t: any) => {
  const raw = t?.testId ?? t?.id ?? t?.key ?? t?.test?.id;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
};

const fullName = (p: any) =>
  [p?.firstName, p?.secondName, p?.lastName].filter(v => v && v !== '.').join(' ');

const errorMessage = (err: any) =>
  err?.data?.detail || err?.data?.title || err?.data?.message || err?.message || 'Unexpected server error occurred.';

const DiagnosticWalkIn = () => {
  const dispatch = useAppDispatch();
  const selectedDepartment = useAppSelector((state: any) => state.auth?.selectedDepartment);
  const facilityId = Number(selectedDepartment?.facilityId ?? 0) || null;

  const direction = localStorage.getItem('direction') || 'LTR';
  const dir = direction === 'RTL' ? 'rtl' : 'ltr';

  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [quickPatientOpen, setQuickPatientOpen] = useState(false);
  const [visitRecord, setVisitRecord] = useState<{ practitionerId: number | null; isUrgent: boolean }>({
    practitionerId: null,
    isUrgent: false
  });
  const [testsModalOpen, setTestsModalOpen] = useState(false);
  const [selectedTests, setSelectedTests] = useState<any[]>([]);
  const [createdVisits, setCreatedVisits] = useState<DiagnosticWalkInVisitVM[] | null>(null);

  const [practPage, setPractPage] = useState(0);
  const [allPractitioners, setAllPractitioners] = useState<any[]>([]);

  const [listPage, setListPage] = useState(0);
  const [listSize, setListSize] = useState(15);

  useEffect(() => {
    dispatch(setPageCode(PAGE_CODE));
    dispatch(setDivContent('Lab & Rad Walk-in'));
    return () => {
      dispatch(setPageCode(''));
      dispatch(setDivContent(''));
    };
  }, [dispatch]);

  /* ---------- facility default lab / rad departments ---------- */
  const { data: facility, isFetching: facilityLoading } = useGetFacilityByIdQuery(facilityId ?? skipToken);
  const defaultLabDepartmentId: number | null = facility?.defaultLabDepartmentId ?? null;
  const defaultRadDepartmentId: number | null = facility?.defaultRadDepartmentId ?? null;
  const walkInDepartmentIds = useMemo(
    () => [defaultLabDepartmentId, defaultRadDepartmentId].filter((v): v is number => v != null),
    [defaultLabDepartmentId, defaultRadDepartmentId]
  );
  const noDefaultDepartments = !!facility && walkInDepartmentIds.length === 0;

  /* ---------- practitioners of the facility ---------- */
  const { data: practitionersPage, isFetching: practitionersLoading } = useGetActivePractitionersByFacilityQuery(
    facilityId ? { facilityId, page: practPage, size: PRACTITIONER_PAGE_SIZE } : skipToken
  );
  useEffect(() => {
    const rows = practitionersPage?.data ?? [];
    setAllPractitioners(prev => {
      const base = practPage === 0 ? [] : prev;
      const seen = new Set(base.map((p: any) => p.id));
      return [...base, ...rows.filter((p: any) => !seen.has(p.id))];
    });
  }, [practitionersPage, practPage]);

  /* ---------- today's walk-in lab / rad visits ---------- */
  const today = todayISO();
  const {
    data: encountersPaged,
    isFetching: encountersLoading,
    refetch: refetchEncounters
  } = useFilterEncountersQuery(
    walkInDepartmentIds.length
      ? ({
          departmentId: walkInDepartmentIds[0],
          departmentIds: walkInDepartmentIds,
          encounterReasons: ['DIAGNOSTIC_TEST'],
          fromDate: today,
          toDate: today,
          page: listPage,
          size: listSize,
          sort: 'id,desc'
        } as any)
      : skipToken
  );

  const departmentLabel = (departmentId: any) => {
    if (departmentId != null && String(departmentId) === String(defaultLabDepartmentId)) {
      return facility?.defaultLabDepartmentName || 'Laboratory';
    }
    if (departmentId != null && String(departmentId) === String(defaultRadDepartmentId)) {
      return facility?.defaultRadDepartmentName || 'Radiology';
    }
    return '';
  };

  /* ---------- actions ---------- */
  const [createDiagnosticWalkIn, { isLoading: creating }] = useCreateDiagnosticWalkInMutation();

  const handleOpenTests = () => {
    if (!selectedPatient?.id) {
      dispatch(notify({ msg: 'Please select or create a patient first.', sev: 'warning' }));
      return;
    }
    if (noDefaultDepartments) {
      dispatch(
        notify({
          msg: 'No default Laboratory or Radiology department is set for this facility. Please set them in Facilities setup.',
          sev: 'error'
        })
      );
      return;
    }
    if (!visitRecord.practitionerId) {
      dispatch(notify({ msg: 'Please select a practitioner.', sev: 'warning' }));
      return;
    }
    setSelectedTests([]);
    setTestsModalOpen(true);
  };

  const handleCreateVisits = async () => {
    const testIds = Array.from(new Set(selectedTests.map(pickTestId).filter((v): v is number => v != null)));
    if (!testIds.length) {
      dispatch(notify({ msg: 'Please select at least one test.', sev: 'warning' }));
      return;
    }

    const hasLab = selectedTests.some(t => !isRadiology(t));
    const hasRad = selectedTests.some(isRadiology);
    if (hasLab && !defaultLabDepartmentId) {
      dispatch(
        notify({
          msg: 'No default Laboratory department is set for this facility. Please set it in Facilities setup.',
          sev: 'error'
        })
      );
      return;
    }
    if (hasRad && !defaultRadDepartmentId) {
      dispatch(
        notify({
          msg: 'No default Radiology department is set for this facility. Please set it in Facilities setup.',
          sev: 'error'
        })
      );
      return;
    }

    try {
      const visits = await createDiagnosticWalkIn({
        facilityId: Number(facilityId),
        patientId: Number(selectedPatient?.id),
        practitionerId: Number(visitRecord.practitionerId),
        testIds,
        priority: visitRecord.isUrgent ? 'URGENT' : 'NORMAL',
        isUrgent: visitRecord.isUrgent
      }).unwrap();
      setTestsModalOpen(false);
      setSelectedTests([]);
      setCreatedVisits(visits ?? []);
      refetchEncounters?.();
      dispatch(notify({ msg: 'Visit created and orders submitted', sev: 'success' }));
    } catch (err: any) {
      dispatch(notify({ msg: errorMessage(err), sev: 'error' }));
    }
  };

  const handleNewPatient = () => {
    setSelectedPatient(null);
    setVisitRecord({ practitionerId: null, isUrgent: false });
    setCreatedVisits(null);
  };

  /* ---------- table ---------- */
  const tableColumns = [
    {
      key: 'encounterNumber',
      title: <Translate>Encounter Number</Translate>,
      render: (row: any) => row?.encounterNumber
    },
    {
      key: 'patientName',
      title: <Translate>Patient Name</Translate>,
      fullText: true,
      render: (row: any) => fullName(row?.patient)
    },
    {
      key: 'mrn',
      title: <Translate>MRN</Translate>,
      render: (row: any) => row?.patient?.medicalRecordNumber
    },
    {
      key: 'department',
      title: <Translate>Department</Translate>,
      render: (row: any) => departmentLabel(row?.departmentId)
    },
    {
      key: 'orderStatus',
      title: <Translate>Order Status</Translate>,
      render: (row: any) => formatEnumString(row?.latestDiagnosticOrderStatus ?? '')
    },
    {
      key: 'priority',
      title: <Translate>Priority</Translate>,
      render: (row: any) => formatEnumString(row?.priorityLevel ?? '')
    },
    {
      key: 'time',
      title: <Translate>Time</Translate>,
      render: (row: any) => (row?.encounterTime ? String(row.encounterTime).slice(0, 5) : '')
    },
    {
      key: 'createdBy',
      title: <Translate>Created By</Translate>,
      render: (row: any) => row?.createdBy
    }
  ];

  const selectedLabCount = selectedTests.filter(t => !isRadiology(t)).length;
  const selectedRadCount = selectedTests.length - selectedLabCount;

  return (
    <div dir={dir} className="diagnostic-walk-in">
      {noDefaultDepartments && !facilityLoading && (
        <div className="diagnostic-walk-in__alert">
          <Translate>
            No default Laboratory or Radiology department is set for this facility. Please set them in Facilities setup.
          </Translate>
        </div>
      )}

      <Panel bordered className="diagnostic-walk-in__panel">
        <div className="diagnostic-walk-in__header">
          <h5>
            <Translate>Patient</Translate>
          </h5>
          <MyButton
            prefixIcon={() => <FontAwesomeIcon icon={faBoltLightning} />}
            onClick={() => setQuickPatientOpen(true)}
          >
            <Translate>Quick Patient</Translate>
          </MyButton>
        </div>

        <PatientSearch
          selectedPatientId={selectedPatient?.id as any}
          onSelectPatient={p => {
            setSelectedPatient(p);
            setCreatedVisits(null);
          }}
          onClear={handleNewPatient}
        />
      </Panel>

      {selectedPatient?.id != null && (
        <Panel bordered className="diagnostic-walk-in__panel">
          <div className="diagnostic-walk-in__selected">
            <div>
              <Translate>Selected Patient</Translate>: <b>{fullName(selectedPatient)}</b>
              {selectedPatient?.medicalRecordNumber ? ` (${selectedPatient.medicalRecordNumber})` : ''}
            </div>
            <div className="diagnostic-walk-in__departments">
              <span>
                <Translate>Lab</Translate>: {facility?.defaultLabDepartmentName || <Translate>Not set</Translate>}
              </span>
              <span>
                <Translate>Rad</Translate>: {facility?.defaultRadDepartmentName || <Translate>Not set</Translate>}
              </span>
            </div>
          </div>

          <Form fluid className="diagnostic-walk-in__form">
            <MyInput
              column
              required
              width={320}
              fieldType="selectPagination"
              fieldLabel="Practitioner"
              fieldName="practitionerId"
              selectData={allPractitioners}
              selectDataLabel={['firstName', 'lastName']}
              selectDataValue="id"
              record={visitRecord}
              setRecord={(r: any) =>
                setVisitRecord(prev => ({
                  ...prev,
                  practitionerId: r?.practitionerId === '' || r?.practitionerId == null ? null : Number(r.practitionerId)
                }))
              }
              searchable
              loading={practitionersLoading}
              hasMore={Boolean(practitionersPage?.links?.next)}
              onFetchMore={() => {
                if (practitionersPage?.links?.next) {
                  const { page } = extractPaginationFromLink(practitionersPage.links.next);
                  setPractPage(page);
                }
              }}
            />
            <MyInput
              fieldType="checkbox"
              fieldName="isUrgent"
              fieldLabel="Urgent"
              record={visitRecord}
              setRecord={(r: any) => setVisitRecord(prev => ({ ...prev, isUrgent: !!r?.isUrgent }))}
            />
            <MyButton
              prefixIcon={() => <FontAwesomeIcon icon={faFlaskVial} />}
              onClick={handleOpenTests}
              disabled={facilityLoading}
            >
              <Translate>Select Tests</Translate>
            </MyButton>
          </Form>

          {createdVisits && createdVisits.length > 0 && (
            <div className="diagnostic-walk-in__result">
              {createdVisits.map(v => (
                <div key={v.encounterId} className="diagnostic-walk-in__result-card">
                  <div className="diagnostic-walk-in__result-type">
                    <Translate>{v.visitType === 'RAD' ? 'Radiology Visit' : 'Laboratory Visit'}</Translate>
                  </div>
                  <div className="diagnostic-walk-in__result-number">{v.encounterNumber}</div>
                  <div>
                    {v.departmentName}
                    {v.orderNumber ? ` · ${v.orderNumber}` : ''} · {v.testIds?.length ?? 0} <Translate>tests</Translate>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      )}

      <Panel bordered className="diagnostic-walk-in__panel">
        <div className="diagnostic-walk-in__header">
          <h5>
            <Translate>Today's Lab & Rad Walk-in Patients</Translate>
          </h5>
          <MyButton
            appearance="ghost"
            prefixIcon={() => <FontAwesomeIcon icon={faRotateRight} />}
            onClick={() => walkInDepartmentIds.length && refetchEncounters?.()}
          >
            <Translate>Refresh</Translate>
          </MyButton>
        </div>
        <MyTable
          height={450}
          data={encountersPaged?.data ?? []}
          columns={tableColumns}
          loading={encountersLoading}
          page={listPage}
          rowsPerPage={listSize}
          totalCount={encountersPaged?.totalCount ?? 0}
          onPageChange={(_: any, p: number) => setListPage(p)}
          onRowsPerPageChange={(e: any) => {
            setListSize(Number(e?.target?.value ?? 15));
            setListPage(0);
          }}
        />
      </Panel>

      <MyModal
        open={testsModalOpen}
        setOpen={setTestsModalOpen}
        title="Select Tests"
        size="96vw"
        bodyheight="calc(100vh - 230px)"
        actionButtonLabel={`Create Visit & Submit (Lab ${selectedLabCount} / Rad ${selectedRadCount})`}
        actionButtonLoading={creating}
        isDisabledActionBtn={creating || selectedTests.length === 0}
        actionButtonFunction={handleCreateVisits}
        content={
          <div dir={dir} className="test-type-sections-modal-content">
            <TestTypeSections
              open={testsModalOpen}
              selectedTests={selectedTests}
              setSelectedTests={setSelectedTests}
            />
          </div>
        }
      />

      <QuickPatient
        open={quickPatientOpen}
        setOpen={setQuickPatientOpen}
        setPatient={p => {
          setSelectedPatient(p);
          setCreatedVisits(null);
        }}
      />
    </div>
  );
};

export default DiagnosticWalkIn;
