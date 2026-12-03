import MyBadgeStatus from '@/components/MyBadgeStatus/MyBadgeStatus';
import MyButton from '@/components/MyButton/MyButton';
import MyInput from '@/components/MyInput';
import MyModal from '@/components/MyModal/MyModal';
import MyTable from '@/components/MyTable';
import SectionContainer from '@/components/SectionsoContainer';
import Translate from '@/components/Translate';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck,
  faCheckDouble,
  faClockRotateLeft,
  faEye,
  faMoneyBillWave,
  faNotesMedical,
  faPhoneSlash,
  faVideo,
  faXmark
} from '@fortawesome/free-solid-svg-icons';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { useAppDispatch, useAppSelector } from '@/hooks';
import {
  TeleconsultationPriority,
  TeleconsultationRequest,
  TeleconsultationRequestStatus,
  useAcceptTeleconsultationRequestMutation,
  useCancelTeleconsultationRequestMutation,
  useCompleteTeleconsultationRequestMutation,
  useEndTeleconsultationCallMutation,
  useGetTeleconsultationCallLogsQuery,
  useGetTeleconsultationRequestsQuery,
  useRejectTeleconsultationRequestMutation,
  useSaveTeleconsultationProgressNoteMutation,
  useStartTeleconsultationCallMutation
} from '@/services/encounter/teleconsultationRequestService';
import {
  useGetActiveTeleconsultationDepartmentByFacilityListQuery,
  useGetDepartmentByIdQuery
} from '@/services/security/departmentService';
import { useGetActiveFacilitiesQuery } from '@/services/security/facilityService';
import { useGetEncounterByIdQuery } from '@/services/encounters/patientEncounterService';
import { useGetPatientByIdQuery } from '@/services/patient/patientService';
import PatientPaymentInfo, {
  PatientPaymentInfoHandle
} from '@/pages/patient/patient-profile/PatientQuickAppoinment/PatientPaymentInfo';
import { extractApiErrorMessage } from '@/utils/apiErrorMessage';
import { formatDateWithoutSeconds, formatEnumString } from '@/utils';
import { newPatientInsurance, newPatientPayments } from '@/types/model-types-constructor-new';
import dayjs from 'dayjs';
import { notify } from '@/utils/uiReducerActions';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Col, Form, Panel, Row, Tooltip, Whisper } from 'rsuite';
import './styles.less';

const emptyFilters = {
  status: '' as TeleconsultationRequestStatus | '',
  priority: '' as TeleconsultationPriority | '',
  patientName: '',
  departmentId: '' as number | ''
};

const ActionIcon = ({
  tip,
  icon,
  color = 'var(--primary-gray)',
  onClick
}: {
  tip: string;
  icon: IconDefinition;
  color?: string;
  onClick: () => void;
}) => (
  <Whisper placement="top" speaker={<Tooltip>{tip}</Tooltip>}>
    <span style={{ display: 'inline-flex' }}>
      <FontAwesomeIcon
        icon={icon}
        className="icons-style"
        color={color}
        style={{ cursor: 'pointer' }}
        onClick={onClick}
      />
    </span>
  </Whisper>
);

const statusOptions = [
  { label: 'All', value: '' },
  { label: 'Requested', value: 'REQUESTED' },
  { label: 'Accepted', value: 'ACCEPTED' },
  { label: 'In call', value: 'IN_CALL' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Cancelled', value: 'CANCELLED' },
  { label: 'No show', value: 'NO_SHOW' }
];

const priorityOptions = [
  { label: 'All', value: '' },
  { label: 'Normal', value: 'NORMAL' },
  { label: 'Urgent', value: 'URGENT' }
];

const errorMessage = (error: any) =>
  extractApiErrorMessage(error) || 'The teleconsultation action failed';

const enumLabel = (value?: string | null) => (value ? formatEnumString(value) : '-');

const requestStatusColors: Record<string, string> = {
  REQUESTED: '#F59E0B',
  ACCEPTED: '#6366F1',
  IN_CALL: '#0EA5E9',
  COMPLETED: '#45B887',
  REJECTED: '#DC2626',
  CANCELLED: '#98A2B4',
  NO_SHOW: '#F97316'
};

const priorityColors: Record<string, string> = {
  NORMAL: '#98A2B4',
  URGENT: '#DC2626'
};

const statusBadge = (value: string | null | undefined, colors: Record<string, string>) =>
  value ? (
    <MyBadgeStatus color={colors[value] ?? '#98A2B4'} contant={formatEnumString(value)} />
  ) : (
    '-'
  );

const textOrDash = (value?: string | null) => value?.trim() || '-';

const whenOrDash = (value?: string | null) => (value ? formatDateWithoutSeconds(value) : '-');

const PreviewField = ({
  label,
  name,
  record,
  fieldType = 'text'
}: {
  label: string;
  name: string;
  record: Record<string, string>;
  fieldType?: 'text' | 'textarea';
}) => (
  <Col md={fieldType === 'textarea' ? 24 : 8}>
    <MyInput
      fieldType={fieldType}
      fieldLabel={label}
      record={record}
      fieldName={name}
      disabled
      width="100%"
    />
  </Col>
);

const TeleconsultationRequestsPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const loggedInFacility = useAppSelector(state => state.auth?.tenant?.selectedFacility);
  const facilityId = Number(loggedInFacility?.id || 0);
  const facilityName = loggedInFacility?.name || loggedInFacility?.facilityName || '';
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [filters, setFilters] = useState(emptyFilters);
  const [appliedFilters, setAppliedFilters] = useState(emptyFilters);
  const [reasonModal, setReasonModal] = useState<{
    id: number;
    action: 'reject' | 'cancel';
    reason: string;
  } | null>(null);
  const [reasonError, setReasonError] = useState('');
  const [noteModal, setNoteModal] = useState<{ id: number; note: string } | null>(null);
  const [noteError, setNoteError] = useState('');
  const [selected, setSelected] = useState<TeleconsultationRequest | null>(null);
  const [logRequest, setLogRequest] = useState<TeleconsultationRequest | null>(null);
  const [paymentRequest, setPaymentRequest] = useState<TeleconsultationRequest | null>(null);
  const [payment, setPayment] = useState({ ...newPatientPayments });
  const [patientInsurance, setPatientInsurance] = useState({ ...newPatientInsurance });
  const paymentInfoRef = useRef<PatientPaymentInfoHandle>(null);

  const { data: activeFacilities = [] } = useGetActiveFacilitiesQuery();
  const loggedInFacilityOption = activeFacilities.find(
    (facility: { id?: number | string; name?: string }) => Number(facility?.id) === facilityId
  );
  const facilityOptions = [
    ...(facilityId
      ? [
          {
            id: facilityId,
            name: loggedInFacilityOption?.name || facilityName || String(facilityId)
          }
        ]
      : []),
    ...activeFacilities.filter(
      (facility: { id?: number | string }) => Number(facility?.id) !== facilityId
    )
  ];

  const { data: teleconsultationDepartments = [] } =
    useGetActiveTeleconsultationDepartmentByFacilityListQuery(
      facilityId ? { facilityId } : { facilityId: 0 },
      { skip: !facilityId }
    );

  const departmentOptions = [
    { label: 'All', value: '' as number | '' },
    ...teleconsultationDepartments
      .filter(
        department =>
          department?.id != null &&
          department?.isActive !== false &&
          department?.teleconsultationEnabled
      )
      .map(department => ({
        label: department.name,
        value: department.id as number
      }))
  ];

  const { data, isFetching, refetch } = useGetTeleconsultationRequestsQuery(
    {
      facilityId,
      status: appliedFilters.status,
      priority: appliedFilters.priority,
      patientName: appliedFilters.patientName,
      departmentId: appliedFilters.departmentId,
      page,
      size
    },
    {
      skip: !facilityId,
      refetchOnMountOrArgChange: true,
      // Keep patient-in-call highlights fresh while any live calls are open.
      pollingInterval: 5000
    }
  );

  const [acceptRequest] = useAcceptTeleconsultationRequestMutation();
  const [rejectRequest] = useRejectTeleconsultationRequestMutation();
  const [cancelRequest] = useCancelTeleconsultationRequestMutation();
  const [startCall] = useStartTeleconsultationCallMutation();
  const [endCall] = useEndTeleconsultationCallMutation();
  const [completeRequest] = useCompleteTeleconsultationRequestMutation();
  const [saveNoteRequest] = useSaveTeleconsultationProgressNoteMutation();
  const { data: callLogs = [], isFetching: logsLoading } = useGetTeleconsultationCallLogsQuery(
    logRequest?.id ?? 0,
    { skip: !logRequest }
  );

  useEffect(() => {
    if (!selected || !data?.data) return;
    const fresh = data.data.find(row => row.id === selected.id);
    if (fresh && fresh !== selected) setSelected(fresh);
  }, [data, selected]);

  useEffect(() => {
    setFilters(current => ({ ...current, departmentId: '' }));
    setAppliedFilters(current => ({ ...current, departmentId: '' }));
  }, [facilityId]);

  const search = () => {
    setPage(0);
    setAppliedFilters({ ...filters });
  };

  const run = async (action: () => Promise<unknown>, success: string) => {
    try {
      await action();
      dispatch(notify({ msg: success, sev: 'success' }));
    } catch (error) {
      dispatch(notify({ msg: errorMessage(error), sev: 'error' }));
    }
  };

  const columns = [
    { key: 'patientName', title: <Translate>Patient</Translate>, flexGrow: 2 },
    {
      key: 'patientMrn',
      title: <Translate>MRN</Translate>,
      width: 140,
      render: (row: TeleconsultationRequest) => row.patientMrn || '-'
    },
    {
      key: 'departmentName',
      title: <Translate>Department</Translate>,
      width: 180,
      render: (row: TeleconsultationRequest) =>
        row.departmentName ||
        teleconsultationDepartments.find(
          department => Number(department.id) === Number(row.departmentId)
        )?.name ||
        '-'
    },
    { key: 'chiefComplaint', title: <Translate>Chief Complaint</Translate>, flexGrow: 3 },
    {
      key: 'priority',
      title: <Translate>Priority</Translate>,
      width: 120,
      render: (row: TeleconsultationRequest) => statusBadge(row.priority, priorityColors)
    },
    {
      key: 'status',
      title: <Translate>Status</Translate>,
      width: 140,
      render: (row: TeleconsultationRequest) => statusBadge(row.status, requestStatusColors)
    },
    {
      key: 'patientInCall',
      title: <Translate>Patient in call</Translate>,
      width: 140,
      render: (row: TeleconsultationRequest) =>
        row.patientInCall ? (
          <MyBadgeStatus color="#16A34A" contant="Joined" />
        ) : row.status === 'IN_CALL' ? (
          <MyBadgeStatus color="#F59E0B" contant="Waiting" />
        ) : (
          '-'
        )
    },
    {
      key: 'encounterNumber',
      title: <Translate>Encounter Number</Translate>,
      width: 180,
      render: (row: TeleconsultationRequest) => row.encounterNumber || '-'
    },
    {
      key: 'visitStatus',
      title: <Translate>Encounter Status</Translate>,
      width: 180,
      render: (row: TeleconsultationRequest) => enumLabel(row.visitStatus)
    },
    {
      key: 'actions',
      title: <Translate>Actions</Translate>,
      width: 230,
      render: (row: TeleconsultationRequest) => (
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 10 }}
          onClick={event => event.stopPropagation()}
        >
          {row.status === 'REQUESTED' && (
            <>
              <ActionIcon
                tip="Accept"
                icon={faCheck}
                color="var(--primary-green, #16a34a)"
                onClick={() => run(() => acceptRequest(row.id).unwrap(), 'Visit created')}
              />
              <ActionIcon
                tip="Reject"
                icon={faXmark}
                color="var(--primary-red, #dc2626)"
                onClick={() => {
                  setReasonError('');
                  setReasonModal({ id: row.id, action: 'reject', reason: '' });
                }}
              />
            </>
          )}
          {row.visitStatus === 'PENDING_PAYMENT' && row.encounterId && (
            <ActionIcon
              tip="Payment"
              icon={faMoneyBillWave}
              color="var(--primary-green, #16a34a)"
              onClick={() => {
                setPayment({ ...newPatientPayments });
                setPatientInsurance({ ...newPatientInsurance });
                setPaymentRequest(row);
              }}
            />
          )}
          {row.status === 'ACCEPTED' && row.visitStatus === 'NEW' && (
            <ActionIcon
              tip="Start call"
              icon={faVideo}
              onClick={() =>
                run(async () => {
                  const updated = await startCall(row.id).unwrap();
                  navigate('/start-tele-consultation', {
                    state: {
                      patient: { id: updated.patientId, key: updated.patientId },
                      encounter: { id: updated.encounterId },
                      encounterId: updated.encounterId,
                      requestId: updated.id,
                      fromPage: 'teleconsultation-requests'
                    }
                  });
                }, 'Call started')
              }
            />
          )}
          {row.status === 'ACCEPTED' && (
            <ActionIcon
              tip="Cancel"
              icon={faXmark}
              color="var(--primary-red, #dc2626)"
              onClick={() => {
                setReasonError('');
                setReasonModal({ id: row.id, action: 'cancel', reason: '' });
              }}
            />
          )}
          {row.status === 'IN_CALL' && (
            <>
              <ActionIcon
                tip="View call"
                icon={faEye}
                onClick={() =>
                  navigate('/start-tele-consultation', {
                    state: {
                      patient: { id: row.patientId, key: row.patientId },
                      encounter: { id: row.encounterId },
                      encounterId: row.encounterId,
                      requestId: row.id,
                      fromPage: 'teleconsultation-requests'
                    }
                  })
                }
              />
              <ActionIcon
                tip="Note"
                icon={faNotesMedical}
                onClick={() => {
                  setNoteError('');
                  setNoteModal({ id: row.id, note: row.progressNote || '' });
                }}
              />
              <ActionIcon
                tip="End call"
                icon={faPhoneSlash}
                onClick={() => run(() => endCall(row.id).unwrap(), 'Call ended')}
              />
              <ActionIcon
                tip="Complete"
                icon={faCheckDouble}
                color="var(--primary-green, #16a34a)"
                onClick={() => run(() => completeRequest(row.id).unwrap(), 'Visit completed')}
              />
            </>
          )}
          <ActionIcon tip="Log" icon={faClockRotateLeft} onClick={() => setLogRequest(row)} />
        </div>
      )
    }
  ];

  const closeReasonModal = () => {
    setReasonError('');
    setReasonModal(null);
  };

  const saveReason = async () => {
    if (!reasonModal) return;
    const reason = reasonModal.reason?.trim() ?? '';
    if (!reason) {
      const message =
        reasonModal.action === 'reject'
          ? 'Rejection reason is required.'
          : 'Cancellation reason is required.';
      setReasonError(message);
      dispatch(notify({ msg: message, sev: 'warning' }));
      return;
    }
    try {
      if (reasonModal.action === 'reject') {
        await rejectRequest({ id: reasonModal.id, reason }).unwrap();
        dispatch(notify({ msg: 'Request rejected', sev: 'success' }));
      } else {
        await cancelRequest({ id: reasonModal.id, reason }).unwrap();
        dispatch(notify({ msg: 'Visit cancelled', sev: 'success' }));
      }
      closeReasonModal();
    } catch (error) {
      dispatch(notify({ msg: errorMessage(error), sev: 'error' }));
    }
  };

  const saveNote = async () => {
    if (!noteModal) return;
    const note = noteModal.note?.trim() ?? '';
    if (!note) {
      const message = 'Progress note is required.';
      setNoteError(message);
      dispatch(notify({ msg: message, sev: 'warning' }));
      return;
    }
    try {
      await saveNoteRequest({ id: noteModal.id, note }).unwrap();
      dispatch(notify({ msg: 'Progress note saved', sev: 'success' }));
      setNoteError('');
      setNoteModal(null);
    } catch (error) {
      dispatch(notify({ msg: errorMessage(error), sev: 'error' }));
    }
  };

  const { data: paymentPatient, isFetching: paymentPatientLoading } = useGetPatientByIdQuery(
    { id: paymentRequest?.patientId ?? 0 },
    { skip: !paymentRequest?.patientId }
  );
  const { data: paymentEncounter, isFetching: paymentEncounterLoading } = useGetEncounterByIdQuery(
    { id: paymentRequest?.encounterId ?? 0 },
    { skip: !paymentRequest?.encounterId }
  );
  const paymentReady = Boolean(paymentPatient && paymentEncounter);

  const closePayment = () => {
    setPaymentRequest(null);
    refetch();
  };

  const savePayment = async () => {
    await paymentInfoRef.current?.confirm?.();
  };

  const { data: patient } = useGetPatientByIdQuery(
    { id: selected?.patientId ?? 0 },
    { skip: !selected?.patientId }
  );
  const { data: encounter } = useGetEncounterByIdQuery(
    { id: selected?.encounterId ?? 0 },
    { skip: !selected?.encounterId }
  );
  const { data: department } = useGetDepartmentByIdQuery(selected?.departmentId ?? 0, {
    skip: !selected?.departmentId
  });

  const patientName = [patient?.firstName, patient?.secondName, patient?.thirdName, patient?.lastName]
    .filter(Boolean)
    .join(' ');

  const previewRecord = {
    patient: patientName || selected?.patientName || (selected ? String(selected.patientId) : '-'),
    mrn: patient?.medicalRecordNumber || '-',
    dateOfBirth: patient?.dateOfBirth ? dayjs(patient.dateOfBirth).format('DD-MM-YYYY') : '-',
    sex: enumLabel(patient?.sexAtBirth),
    mobile: patient?.primaryMobileNumber || '-',
    status: enumLabel(selected?.status),
    priority: enumLabel(selected?.priority),
    visit: enumLabel(selected?.visitStatus),
    encounterNumber: encounter?.encounterNumber || '-',
    department: department?.name || '-',
    chiefComplaint: selected?.chiefComplaint || '-',
    requestedBy: textOrDash(selected?.requestedBy),
    requestedAt: whenOrDash(selected?.requestedAt),
    acceptedBy: textOrDash(selected?.acceptedBy),
    acceptedAt: whenOrDash(selected?.acceptedAt),
    callStartedBy: textOrDash(selected?.callStartedBy),
    callStartedAt: whenOrDash(selected?.callStartedAt),
    patientInCall: selected?.patientInCall ? 'Joined' : selected?.status === 'IN_CALL' ? 'Waiting' : '-',
    patientJoinedAt: whenOrDash(selected?.patientJoinedAt),
    callEndedBy: textOrDash(selected?.callEndedBy),
    callEndedAt: whenOrDash(selected?.callEndedAt),
    completedBy: textOrDash(selected?.completedBy),
    completedAt: whenOrDash(selected?.completedAt),
    rejectedBy: textOrDash(selected?.rejectedBy),
    rejectedAt: whenOrDash(selected?.rejectedAt),
    rejectionReason: selected?.rejectionReason || '-',
    cancelledBy: textOrDash(selected?.cancelledBy),
    cancelledAt: whenOrDash(selected?.cancelledAt),
    cancellationReason: selected?.cancellationReason || '-',
    progressNote: selected?.progressNote || '-'
  };

  return (
    <Panel header="Teleconsultation requests" className="teleconsultation-requests-page">
      {!facilityId && <p>Select a facility to see teleconsultation requests.</p>}
      <Form className="teleconsultation-request-filters" onSubmit={() => search()}>
        <MyInput
          column
          disabled
          width={220}
          fieldName="facilityId"
          fieldLabel="Facility"
          fieldType="select"
          selectData={facilityOptions}
          selectDataLabel="name"
          selectDataValue="id"
          record={{ facilityId: facilityId || null }}
          setRecord={() => undefined}
          searchable={false}
        />
        <MyInput
          column
          width={200}
          fieldName="status"
          fieldLabel="Status"
          fieldType="select"
          selectData={statusOptions}
          selectDataLabel="label"
          selectDataValue="value"
          record={filters}
          setRecord={setFilters}
          searchable={false}
        />
        <MyInput
          column
          width={200}
          fieldName="priority"
          fieldLabel="Priority"
          fieldType="select"
          selectData={priorityOptions}
          selectDataLabel="label"
          selectDataValue="value"
          record={filters}
          setRecord={setFilters}
          searchable={false}
        />
        <MyInput
          column
          width={220}
          fieldName="departmentId"
          fieldLabel="Department"
          fieldType="select"
          selectData={departmentOptions}
          selectDataLabel="label"
          selectDataValue="value"
          record={filters}
          setRecord={setFilters}
          searchable
        />
        <MyInput
          column
          width={200}
          fieldName="patientName"
          fieldLabel="Patient"
          record={filters}
          setRecord={setFilters}
          enterClick={() => {
            search();
            return false;
          }}
        />
        <MyButton className="teleconsultation-request-filters__search" onClick={search}>
          Search
        </MyButton>
      </Form>
      <MyTable
        height={480}
        data={data?.data ?? []}
        loading={isFetching}
        columns={columns}
        page={page}
        rowsPerPage={size}
        totalCount={data?.totalCount ?? 0}
        onRowClick={(row: TeleconsultationRequest) => setSelected(row)}
        rowClassName={(row: TeleconsultationRequest) =>
          [
            selected?.id === row.id ? 'selected-row' : '',
            row.patientInCall ? 'patient-in-call-row' : ''
          ]
            .filter(Boolean)
            .join(' ')
        }
        onPageChange={(_event, newPage) => setPage(newPage)}
        onRowsPerPageChange={event => {
          setSize(parseInt(event.target.value, 10));
          setPage(0);
        }}
      />
      {selected && (
        <Panel
          bordered
          className="preview-request"
          header={
            <div className="preview-header">
              <span>Teleconsultation Request Preview</span>
            </div>
          }
        >
          <div className="main-sections-preview-request-container">
            <SectionContainer
              title="Patient"
              content={
                <Form>
                  <Row gutter={16}>
                    <PreviewField label="Patient" name="patient" record={previewRecord} />
                    <PreviewField label="MRN" name="mrn" record={previewRecord} />
                    <PreviewField label="Date of Birth" name="dateOfBirth" record={previewRecord} />
                    <PreviewField label="Sex" name="sex" record={previewRecord} />
                    <PreviewField label="Mobile" name="mobile" record={previewRecord} />
                  </Row>
                </Form>
              }
            />
            <SectionContainer
              title="Basic Info"
              content={
                <Form>
                  <Row gutter={16}>
                    <PreviewField label="Status" name="status" record={previewRecord} />
                    <PreviewField label="Priority" name="priority" record={previewRecord} />
                    <PreviewField label="Encounter Status" name="visit" record={previewRecord} />
                    <PreviewField label="Encounter Number" name="encounterNumber" record={previewRecord} />
                    <PreviewField label="Department" name="department" record={previewRecord} />
                    <PreviewField label="Chief Complaint" name="chiefComplaint" record={previewRecord} />
                  </Row>
                </Form>
              }
            />
            <SectionContainer
              title="Activity"
              content={
                <Form>
                  <Row gutter={16}>
                    <PreviewField label="Requested By" name="requestedBy" record={previewRecord} />
                    <PreviewField label="Requested At" name="requestedAt" record={previewRecord} />
                    <PreviewField label="Accepted By" name="acceptedBy" record={previewRecord} />
                    <PreviewField label="Accepted At" name="acceptedAt" record={previewRecord} />
                    <PreviewField label="Call Started By" name="callStartedBy" record={previewRecord} />
                    <PreviewField label="Call Started At" name="callStartedAt" record={previewRecord} />
                    <PreviewField label="Patient in Call" name="patientInCall" record={previewRecord} />
                    <PreviewField label="Patient Joined At" name="patientJoinedAt" record={previewRecord} />
                    <PreviewField label="Call Ended By" name="callEndedBy" record={previewRecord} />
                    <PreviewField label="Call Ended At" name="callEndedAt" record={previewRecord} />
                    <PreviewField label="Completed By" name="completedBy" record={previewRecord} />
                    <PreviewField label="Completed At" name="completedAt" record={previewRecord} />
                    <PreviewField label="Rejected By" name="rejectedBy" record={previewRecord} />
                    <PreviewField label="Rejected At" name="rejectedAt" record={previewRecord} />
                    <PreviewField label="Rejection Reason" name="rejectionReason" record={previewRecord} />
                    <PreviewField label="Cancelled By" name="cancelledBy" record={previewRecord} />
                    <PreviewField label="Cancelled At" name="cancelledAt" record={previewRecord} />
                    <PreviewField label="Cancellation Reason" name="cancellationReason" record={previewRecord} />
                  </Row>
                </Form>
              }
            />
            <SectionContainer
              title="Notes"
              content={
                <Form>
                  <Row>
                    <PreviewField
                      label="Progress Note"
                      name="progressNote"
                      record={previewRecord}
                      fieldType="textarea"
                    />
                  </Row>
                </Form>
              }
            />
          </div>
        </Panel>
      )}
      <MyModal
        open={!!paymentRequest}
        setOpen={open => {
          if (!open) setPaymentRequest(null);
        }}
        title="Add Payment"
        size="80vw"
        bodyheight="75vh"
        actionButtonLabel="Pay"
        isDisabledActionBtn={!paymentReady}
        actionButtonFunction={savePayment}
        content={
          paymentReady ? (
            <PatientPaymentInfo
              ref={paymentInfoRef}
              localPatient={paymentPatient}
              localEncounter={paymentEncounter}
              isReadOnly={false}
              showInternalButtons={false}
              payment={payment}
              setPayment={setPayment}
              patientInsurance={patientInsurance}
              setPatientInsurance={setPatientInsurance}
              onPaymentSaved={() => refetch()}
              onReceiptClosed={closePayment}
              onPaymentDeferred={closePayment}
              onNothingToPay={closePayment}
            />
          ) : (
            <p>{paymentPatientLoading || paymentEncounterLoading ? 'Loading payment...' : 'Encounter is required.'}</p>
          )
        }
      />
      <MyModal
        open={!!logRequest}
        setOpen={open => {
          if (!open) setLogRequest(null);
        }}
        title={logRequest ? `Call log — ${logRequest.patientName || logRequest.patientId}` : 'Call log'}
        size="720px"
        bodyheight="320px"
        hideActionBtn
        content={
          <MyTable
            height={260}
            loading={logsLoading}
            data={callLogs}
            totalCount={callLogs.length}
            columns={[
              {
                key: 'startedAt',
                title: <Translate>Started</Translate>,
                flexGrow: 2,
                render: (row: { startedAt?: string | null }) =>
                  row.startedAt ? formatDateWithoutSeconds(row.startedAt) : '-'
              },
              { key: 'startedBy', title: <Translate>Started by</Translate>, flexGrow: 1 },
              {
                key: 'closedAt',
                title: <Translate>Closed</Translate>,
                flexGrow: 2,
                render: (row: { closedAt?: string | null }) =>
                  row.closedAt ? formatDateWithoutSeconds(row.closedAt) : '-'
              },
              { key: 'closedBy', title: <Translate>Closed by</Translate>, flexGrow: 1 }
            ]}
          />
        }
      />
      <MyModal
        open={!!reasonModal}
        setOpen={open => {
          if (!open) closeReasonModal();
        }}
        title={reasonModal?.action === 'reject' ? 'Reject request' : 'Cancel visit'}
        size="480px"
        bodyheight="220px"
        actionButtonLabel={reasonModal?.action === 'reject' ? 'Reject' : 'Cancel visit'}
        actionButtonFunction={saveReason}
        content={
          <Form fluid>
            <MyInput
              required
              width="100%"
              fieldName="reason"
              fieldLabel="Reason"
              fieldType="textarea"
              record={reasonModal || { reason: '' }}
              setRecord={next => {
                setReasonError('');
                setReasonModal(current => (current ? { ...current, reason: next.reason } : current));
              }}
            />
            {reasonError && (
              <p style={{ color: 'var(--primary-red)', marginTop: 8 }}>{reasonError}</p>
            )}
          </Form>
        }
      />
      <MyModal
        open={!!noteModal}
        setOpen={open => {
          if (!open) {
            setNoteError('');
            setNoteModal(null);
          }
        }}
        title="Progress note"
        size="520px"
        bodyheight="240px"
        actionButtonLabel="Save"
        actionButtonFunction={saveNote}
        content={
          <Form fluid>
            <MyInput
              required
              width="100%"
              fieldName="note"
              fieldLabel="Note"
              fieldType="textarea"
              record={noteModal || { note: '' }}
              setRecord={next => {
                setNoteError('');
                setNoteModal(current => (current ? { ...current, note: next.note } : current));
              }}
            />
            {noteError && <p style={{ color: 'var(--primary-red)', marginTop: 8 }}>{noteError}</p>}
          </Form>
        }
      />
    </Panel>
  );
};

export default TeleconsultationRequestsPage;
