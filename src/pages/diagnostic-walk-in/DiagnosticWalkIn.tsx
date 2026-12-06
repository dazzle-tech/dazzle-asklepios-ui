import React, { useEffect, useMemo, useState } from 'react';
import { Form } from 'rsuite';
import { skipToken } from '@reduxjs/toolkit/query';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBoltLightning,
  faCircleCheck,
  faListCheck,
  faFlask,
  faFlaskVial,
  faMagnifyingGlass,
  faRotateRight,
  faUser,
  faXRay
} from '@fortawesome/free-solid-svg-icons';
import MyButton from '@/components/MyButton/MyButton';
import MyInput from '@/components/MyInput';
import MyModal from '@/components/MyModal/MyModal';
import MyTable from '@/components/MyTable';
import Translate from '@/components/Translate';
import SectionContainer from '@/components/SectionsoContainer';
import MyBadgeStatus from '@/components/MyBadgeStatus/MyBadgeStatus';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { setDivContent, setPageCode } from '@/reducers/divSlice';
import { notify } from '@/utils/uiReducerActions';
import { extractPaginationFromLink } from '@/utils/paginationHelper';
import { formatEnumString } from '@/utils';
import { getEncounterTreatmentStatus } from '@/utils/encounterStatusHelpers';
import type { Patient } from '@/types/model-types-new';
import PatientSearch from '@/pages/patient/encounter-status-management/PatientSearch';
import QuickPatient from '@/pages/patient/facility-patient-list/QuickPatient';
import TestTypeSections from '@/pages/encounter/encounter-component/diagnostics-order-new/test-type-sections/TestTypeSections';
import { normalizeSearchText } from '@/pages/encounter/encounter-component/diagnostics-order-new/test-type-sections/TestTypeSection';
import '@/pages/encounter/encounter-component/diagnostics-order-new/styles.less';
import '@/pages/patient/encounter-status-management/styles.less';
import { useGetFacilityByIdQuery } from '@/services/security/facilityService';
import { useGetActivePractitionersByFacilityQuery } from '@/services/setup/practitioner/PractitionerService';
import { useFilterEncountersQuery } from '@/services/encounters/patientEncounterService';
import {
  DiagnosticWalkInVisitVM,
  useCreateDiagnosticWalkInMutation
} from '@/services/appointment/appointmentService';
import CloseWalkInEncounterModal from './CloseWalkInEncounterModal';
import EncounterTestsModal from './EncounterTestsModal';
import './styles.less';

const PAGE_CODE = 'DIAGNOSTIC_WALK_IN';
/** Statuses the backend accepts for completing an encounter. */
const COMPLETABLE_STATUSES = new Set(['NEW', 'ONGOING', 'TRIAGE_STARTED']);
const PRACTITIONER_PAGE_SIZE = 20;

/** Local date as YYYY-MM-DD; null when the value is empty or not a date. */
const toISODate = (value: any): string | null => {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;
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

const patientAge = (dob: any) => {
  if (!dob) return '';
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return '';
  const now = new Date();
  let years = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) years--;
  return years >= 0 ? `${years}Y` : '';
};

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
  const [searchModalOpen, setSearchModalOpen] = useState(false);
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
  const [listDates, setListDates] = useState<{ fromDate: Date | null; toDate: Date | null }>(() => ({
    fromDate: new Date(),
    toDate: new Date()
  }));
  const [listSize, setListSize] = useState(15);
  const [encounterToClose, setEncounterToClose] = useState<any | null>(null);
  const [encounterForTests, setEncounterForTests] = useState<any | null>(null);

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

  /* ---------- walk-in lab / rad visits in the chosen date range (default: today) ---------- */
  const today = toISODate(new Date()) as string;
  let fromDate = toISODate(listDates.fromDate) ?? today;
  let toDate = toISODate(listDates.toDate) ?? fromDate;
  if (fromDate > toDate) [fromDate, toDate] = [toDate, fromDate];

  useEffect(() => {
    setListPage(0);
  }, [fromDate, toDate]);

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
          fromDate,
          toDate,
          page: listPage,
          size: listSize,
          sort: 'id,desc'
        } as any)
      : skipToken
  );

  const isRadDepartment = (departmentId: any) =>
    departmentId != null && String(departmentId) === String(defaultRadDepartmentId);

  const departmentLabel = (departmentId: any) => {
    if (isRadDepartment(departmentId)) return facility?.defaultRadDepartmentName || 'Radiology';
    if (departmentId != null && String(departmentId) === String(defaultLabDepartmentId)) {
      return facility?.defaultLabDepartmentName || 'Laboratory';
    }
    return '';
  };

  /* ---------- actions ---------- */
  const [createDiagnosticWalkIn, { isLoading: creating }] = useCreateDiagnosticWalkInMutation();

  const selectPatient = (p: Patient | null) => {
    setSelectedPatient(p);
    setCreatedVisits(null);
  };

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

  const handleChangePatient = () => {
    setSelectedPatient(null);
    setVisitRecord({ practitionerId: null, isUrgent: false });
    setCreatedVisits(null);
  };

  /* ---------- table ---------- */
  const tableColumns = [
    {
      key: 'encounterNumber',
      title: <Translate>Encounter Number</Translate>,
      render: (row: any) => <b>{row?.encounterNumber}</b>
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
      render: (row: any) => (
        <MyBadgeStatus
          color={isRadDepartment(row?.departmentId) ? '#7c3aed' : '#0284c7'}
          contant={departmentLabel(row?.departmentId)}
        />
      )
    },
    {
      key: 'orderStatus',
      title: <Translate>Order Status</Translate>,
      render: (row: any) =>
        row?.latestDiagnosticOrderStatus ? (
          <MyBadgeStatus color="#16a34a" contant={formatEnumString(row.latestDiagnosticOrderStatus)} />
        ) : (
          ''
        )
    },
    {
      key: 'priority',
      title: <Translate>Priority</Translate>,
      render: (row: any) =>
        row?.priorityLevel ? (
          <MyBadgeStatus
            color={row.priorityLevel === 'URGENT' ? '#dc2626' : '#969fb0'}
            contant={formatEnumString(row.priorityLevel)}
          />
        ) : (
          ''
        )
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
    },
    {
      key: 'tests',
      title: <Translate>Tests</Translate>,
      exportable: false,
      align: 'center' as const,
      render: (row: any) => (
        <button
          type="button"
          className="dwi-tests-icon"
          title="Show tests"
          onClick={e => {
            e.stopPropagation();
            setEncounterForTests(row);
          }}
        >
          <FontAwesomeIcon icon={faListCheck} />
        </button>
      )
    },
    {
      key: 'actions',
      title: <Translate>Actions</Translate>,
      exportable: false,
      render: (row: any) =>
        COMPLETABLE_STATUSES.has(getEncounterTreatmentStatus(row)) ? (
          <MyButton
            size="sm"
            appearance="ghost"
            prefixIcon={() => <FontAwesomeIcon icon={faCircleCheck} />}
            onClick={() => setEncounterToClose(row)}
          >
            <Translate>Complete</Translate>
          </MyButton>
        ) : (
          <MyBadgeStatus color="#969fb0" contant={formatEnumString(getEncounterTreatmentStatus(row))} />
        )
    }
  ];

  const selectedLabCount = selectedTests.filter(t => !isRadiology(t)).length;
  const selectedRadCount = selectedTests.length - selectedLabCount;
  const hasPatient = selectedPatient?.id != null;

  const departmentChip = (label: string, name?: string | null) => (
    <div className={`dwi-dept-chip ${name ? '' : 'dwi-dept-chip--missing'}`}>
      <span className="dwi-dept-chip__label">
        <Translate>{label}</Translate>
      </span>
      <span className="dwi-dept-chip__value">{name || <Translate>Not set</Translate>}</span>
    </div>
  );

  return (
    <div dir={dir} className="diagnostic-walk-in">
      {noDefaultDepartments && !facilityLoading && (
        <div className="dwi-alert">
          <Translate>
            No default Laboratory or Radiology department is set for this facility. Please set them in Facilities setup.
          </Translate>
        </div>
      )}

      <div className="dwi-top">
        {/* ---------- registration ---------- */}
        <SectionContainer
          title={<Translate>Walk-in Registration</Translate>}
          action={
            <div className="dwi-header-actions">
              <MyButton
                appearance="ghost"
                prefixIcon={() => <FontAwesomeIcon icon={faMagnifyingGlass} />}
                onClick={() => setSearchModalOpen(true)}
              >
                <Translate>Search Patient</Translate>
              </MyButton>
              <MyButton
                prefixIcon={() => <FontAwesomeIcon icon={faBoltLightning} />}
                onClick={() => setQuickPatientOpen(true)}
              >
                <Translate>Quick Patient</Translate>
              </MyButton>
            </div>
          }
          content={
            <div className="dwi-registration">
              {hasPatient ? (
                <div className="dwi-patient">
                  <div className="dwi-patient__avatar">
                    <FontAwesomeIcon icon={faUser} />
                  </div>
                  <div className="dwi-patient__info">
                    <div className="dwi-patient__name">{fullName(selectedPatient) || '-'}</div>
                    <div className="dwi-patient__meta">
                      <span>
                        <Translate>MRN</Translate>: {selectedPatient?.medicalRecordNumber || '-'}
                      </span>
                      {selectedPatient?.sexAtBirth && <span>{formatEnumString(selectedPatient.sexAtBirth)}</span>}
                      {patientAge(selectedPatient?.dateOfBirth) && (
                        <span>{patientAge(selectedPatient?.dateOfBirth)}</span>
                      )}
                      {selectedPatient?.primaryMobileNumber && <span>{selectedPatient.primaryMobileNumber}</span>}
                    </div>
                  </div>
                  <MyButton appearance="link" onClick={handleChangePatient}>
                    <Translate>Change</Translate>
                  </MyButton>
                </div>
              ) : (
                <div className="dwi-empty">
                  <div className="dwi-empty__icon">
                    <FontAwesomeIcon icon={faUser} />
                  </div>
                  <strong>
                    <Translate>No Patient Selected</Translate>
                  </strong>
                  <span>
                    <Translate>Search for a patient or create a quick patient to start.</Translate>
                  </span>
                </div>
              )}

              <div className="dwi-depts">
                {departmentChip('Laboratory', facility?.defaultLabDepartmentName)}
                {departmentChip('Radiology', facility?.defaultRadDepartmentName)}
              </div>

              <Form fluid className="dwi-form">
                <div className="dwi-form__practitioner">
                  <MyInput
                    column
                    required
                    width="100%"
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
                        practitionerId:
                          r?.practitionerId === '' || r?.practitionerId == null ? null : Number(r.practitionerId)
                      }))
                    }
                    searchable
                    disabled={!hasPatient}
                    loading={practitionersLoading}
                    hasMore={Boolean(practitionersPage?.links?.next)}
                    onFetchMore={() => {
                      if (practitionersPage?.links?.next) {
                        const { page } = extractPaginationFromLink(practitionersPage.links.next);
                        setPractPage(page);
                      }
                    }}
                  />
                </div>
                <div className="dwi-form__urgent">
                  <MyInput
                    fieldType="checkbox"
                    fieldName="isUrgent"
                    fieldLabel="Urgent"
                    record={visitRecord}
                    setRecord={(r: any) => setVisitRecord(prev => ({ ...prev, isUrgent: !!r?.isUrgent }))}
                    disabled={!hasPatient}
                  />
                </div>
                <div className="dwi-form__action">
                  <MyButton
                    prefixIcon={() => <FontAwesomeIcon icon={faFlaskVial} />}
                    onClick={handleOpenTests}
                    disabled={facilityLoading || !hasPatient}
                  >
                    <Translate>Select Tests</Translate>
                  </MyButton>
                </div>
              </Form>
            </div>
          }
        />

        {/* ---------- created visits ---------- */}
        <SectionContainer
          title={<Translate>Created Visits</Translate>}
          content={
            createdVisits && createdVisits.length > 0 ? (
              <div className="dwi-visits">
                {createdVisits.map(v => (
                  <div
                    key={v.encounterId}
                    className={`dwi-visit ${v.visitType === 'RAD' ? 'dwi-visit--rad' : 'dwi-visit--lab'}`}
                  >
                    <div className="dwi-visit__icon">
                      <FontAwesomeIcon icon={v.visitType === 'RAD' ? faXRay : faFlask} />
                    </div>
                    <div className="dwi-visit__body">
                      <div className="dwi-visit__type">
                        <Translate>{v.visitType === 'RAD' ? 'Radiology Visit' : 'Laboratory Visit'}</Translate>
                      </div>
                      <div className="dwi-visit__number">{v.encounterNumber}</div>
                      <div className="dwi-visit__meta">
                        <span>{v.departmentName}</span>
                        {v.orderNumber && (
                          <span>
                            <Translate>Order</Translate>: {v.orderNumber}
                          </span>
                        )}
                        <span>
                          {v.testIds?.length ?? 0} <Translate>tests</Translate>
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="dwi-empty dwi-empty--small">
                <div className="dwi-empty__icon">
                  <FontAwesomeIcon icon={faFlaskVial} />
                </div>
                <span>
                  <Translate>Encounter numbers will appear here after the visit is created.</Translate>
                </span>
              </div>
            )
          }
        />
      </div>

      {/* ---------- walk-in list ---------- */}
      <SectionContainer
        title={<Translate>Lab & Rad Walk-in Patients</Translate>}
        action={
          <MyButton
            appearance="ghost"
            prefixIcon={() => <FontAwesomeIcon icon={faRotateRight} />}
            onClick={() => walkInDepartmentIds.length && refetchEncounters?.()}
          >
            <Translate>Refresh</Translate>
          </MyButton>
        }
        content={
          <MyTable
            height={420}
            data={encountersPaged?.data ?? []}
            columns={tableColumns}
            loading={encountersLoading}
            filters={
              <Form layout="inline" fluid className="dwi-list-filters">
                <MyInput
                  column
                  fieldLabel="From Date"
                  fieldType="date"
                  fieldName="fromDate"
                  record={listDates}
                  setRecord={setListDates}
                />
                <MyInput
                  column
                  fieldLabel="To Date"
                  fieldType="date"
                  fieldName="toDate"
                  record={listDates}
                  setRecord={setListDates}
                />
              </Form>
            }
            page={listPage}
            rowsPerPage={listSize}
            totalCount={encountersPaged?.totalCount ?? 0}
            onPageChange={(_: any, p: number) => setListPage(p)}
            onRowsPerPageChange={(e: any) => {
              setListSize(Number(e?.target?.value ?? 15));
              setListPage(0);
            }}
          />
        }
      />

      <MyModal
        open={searchModalOpen}
        setOpen={setSearchModalOpen}
        title="Search Patient"
        size="80vw"
        bodyheight="70vh"
        hideActionBtn
        content={
          <div dir={dir} className="dwi-search-modal">
            <PatientSearch
              selectedPatientId={selectedPatient?.id as any}
              onSelectPatient={p => {
                selectPatient(p);
                setSearchModalOpen(false);
              }}
              onClear={() => {}}
            />
          </div>
        }
      />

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

      <EncounterTestsModal
        open={encounterForTests != null}
        setOpen={open => !open && setEncounterForTests(null)}
        encounter={encounterForTests}
        patientName={fullName(encounterForTests?.patient)}
        isRadiology={isRadDepartment(encounterForTests?.departmentId)}
      />

      <CloseWalkInEncounterModal
        open={encounterToClose != null}
        setOpen={open => !open && setEncounterToClose(null)}
        encounter={encounterToClose}
        patientName={fullName(encounterToClose?.patient)}
        onCompleted={() => refetchEncounters?.()}
      />

      <QuickPatient open={quickPatientOpen} setOpen={setQuickPatientOpen} setPatient={p => selectPatient(p)} />
    </div>
  );
};

export default DiagnosticWalkIn;
