// Import required dependencies and components
import React, { useState, useMemo } from 'react';
import PlusIcon from '@rsuite/icons/Plus';
import ModalContent from './ModalContent';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUserPlus,
  faHandDots,
  faTriangleExclamation,
  faCheckDouble,
  faClipboardList,
  faPrescriptionBottle,
  faPills,
  faVials,
  faStethoscope,
  faNotesMedical,
  faProcedures,
  faUser,
  faHourglassStart,
  faVideo
} from '@fortawesome/free-solid-svg-icons';
import { Divider, Panel } from 'rsuite';
import { useLocation, useNavigate } from 'react-router-dom';
import SectionContainer from '@/components/SectionsoContainer';
import AddProgressNotes from '@/components/ProgressNotes/ProgressNotes';
import RecentTestResults from '../../encounter-component/patient-summary/RecentTestResults';
import PatientChronicMedication from '../../encounter-component/patient-summary/PatientChronicMedication';
import PatientMajorProblem from '../../encounter-component/patient-summary/PatientMajorProblem';
import MyButton from '@/components/MyButton/MyButton';
import BackButton from '@/components/BackButton/BackButton';
import PatientSide from '../../encounter-main-info-section/PatienSide';
import MyModal from '@/components/MyModal/MyModal';
import Procedures from '../../encounter-component/patient-summary/Procedures/Procedures';
import ClinicalObservations from '../../encounter-pre-observations-new/observations/Observations';
import Prescription from '../../encounter-component/prescription-new';
import DiagnosticsOrder from '../../encounter-component/diagnostics-order-new';
import NormalConsultation from '../../encounter-component/consultation-new/NormalConsultation';
import ProcedureSheet from '../../encounter-component/procedure-new';
import ContinuousObservations from '../../continuous-observations/ContinuousObservations';
import PatientHistorySummary from '../../encounter-component/patient-history/MedicalHistory/PatientHistorySummary';
import './styles.less';
import { useSelector } from 'react-redux';
import ICU from '../../encounter-component/i.c.u';
import ProgressNote from './ProgressNotes';
import { useSaveTeleConsultationMutation } from '@/services/encounterService';
import { useGetEncounterByIdQuery } from '@/services/encounters/patientEncounterService';
import { useGetPatientByIdQuery } from '@/services/patient/patientService';
import { useEndTeleconsultationCallMutation } from '@/services/encounter/teleconsultationRequestService';

import { startCall } from '@/store/callSlice';
import { useDispatch } from 'react-redux';

import Translate from '@/components/Translate';
import { notify } from '@/utils/uiReducerActions';
import { extractApiErrorMessage } from '@/utils/apiErrorMessage';

const StartTeleConsultation = ({
  patient: patientProp,
  encounter: encounterProp,
  edit: editProp = false
}: {
  patient?: any;
  encounter?: any;
  edit?: boolean;
}) => {
  const navigate = useNavigate();
  const mode = useSelector((state: any) => state.ui.mode);
  const { state } = useLocation();
  const { encounterId, fromPage, consultaition, notelist, requestId } = state || {};
  const patientId = patientProp?.id ?? state?.patient?.id ?? state?.patient?.key;
  const visitId = encounterProp?.id ?? state?.encounter?.id ?? encounterId;
  const { data: loadedPatient } = useGetPatientByIdQuery({ id: patientId }, { skip: !patientId });
  const { data: loadedEncounter } = useGetEncounterByIdQuery({ id: visitId }, { skip: !visitId });
  const patient = loadedPatient ?? patientProp ?? state?.patient;
  const encounter = loadedEncounter ?? encounterProp ?? state?.encounter ?? (visitId != null ? { id: visitId } : undefined);
  const edit = editProp;
  const sliceauth = useSelector((state: any) => state.auth);

  const [activeSheet, setActiveSheet] = useState<string | null>(null);
  const [openVitalModal, setOpenVitalModal] = useState(false);

  const [save] = useSaveTeleConsultationMutation();
  const [endTeleconsultationCall] = useEndTeleconsultationCallMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const sheetButtons = [
    { label: 'Observation', icon: faClipboardList },
    { label: 'Prescription', icon: faPrescriptionBottle },
    { label: 'Diagnostics Order', icon: faVials },
    { label: 'Consultation', icon: faStethoscope },
    { label: 'Procedures', icon: faProcedures }
  ];

  const handleOpenModal = (label: string) => {
    setActiveSheet(label);
    setIsModalOpen(true);
  };

  const sheetContent = (() => {
    switch (activeSheet) {
      case 'Observation':
        return <ClinicalObservations patient={patient} encounter={encounter} edit={edit} />;
      case 'Prescription':
        return <Prescription patient={patient} encounter={encounter} edit={edit} />;
      case 'Diagnostics Order':
        return <DiagnosticsOrder patient={patient} encounter={encounter} edit={edit} />;
      case 'Consultation':
        return <NormalConsultation patient={patient} encounter={encounter} edit={edit} />;
      case 'Procedures':
        return <ProcedureSheet patient={patient} encounter={encounter} edit={edit} />;
      default:
        return null;
    }
  })();

  const roomName = useMemo(
    () => `asklepios-teleconsultation-${visitId || 'room'}`,
    [visitId]
  );
  // const meetingUrl = `https://meet.jit.si/${roomName}`;

  const dispatch = useDispatch();
  const displayName = sliceauth?.user?.firstName + ' ' + sliceauth?.user?.lastName;
  const email = sliceauth?.user?.email;


        // Direction handling for RTL/LTR
    const direction = localStorage.getItem('direction') || 'LTR';
    const isRTL = direction === 'RTL';

    const dir = isRTL ? 'rtl' : 'ltr';
  return (
    <div className="main-start-tele-consultation-container-handle" dir={dir}>
      <div className="container">
        <div className="left-box">
          <Panel>
            <div className="container-bt-start-tele">
              <BackButton onClick={() => navigate(-1)} />
              <MyButton
                onClick={async () => {
                  try {
                    if (consultaition) {
                      await save({
                        ...consultaition,
                        statusLkey: '13828778108999715',
                        callStartedAt: Date.now(),
                        callStartedBy: sliceauth.user?.login
                      }).unwrap();
                    }
                    dispatch(
                      startCall({
                        roomName,
                        displayName,
                        email,
                        requestId: requestId ? Number(requestId) : undefined
                      })
                    );
                  } catch (error) {
                    dispatch(notify({ msg: extractApiErrorMessage(error), sev: 'error' }));
                  }
                }}
                prefixIcon={() => <FontAwesomeIcon icon={faVideo} />}
                loading={false}
              >
                Start Call
              </MyButton>
            </div>

            <div className="container-btns-start-tele">
              <MyButton disabled={edit} prefixIcon={() => <FontAwesomeIcon icon={faUserPlus} />}>
                Create Follow-up
              </MyButton>
              <MyButton
                disabled={!encounter?.hasAllergy}
                backgroundColor={
                  encounter?.hasAllergy ? 'var(--primary-orange)' : 'var(--deep-blue)'
                }
                prefixIcon={() => <FontAwesomeIcon icon={faHandDots} />}
              >
                Allergy
              </MyButton>
              <MyButton
                disabled={!patient?.hasWarning}
                backgroundColor={patient?.hasWarning ? 'var(--primary-orange)' : 'var(--deep-blue)'}
                prefixIcon={() => <FontAwesomeIcon icon={faTriangleExclamation} />}
              >
                Warning
              </MyButton>
              <MyButton
                prefixIcon={() => <FontAwesomeIcon icon={faCheckDouble} />}
                appearance="ghost"
                onClick={async () => {
                  try {
                    if (requestId) {
                      await endTeleconsultationCall(requestId).unwrap();
                    } else if (consultaition) {
                      await save({
                        ...consultaition,
                        statusLkey: '13828896473769449',
                        callClosedAt: Date.now(),
                        callClosedBy: sliceauth.user?.login
                      }).unwrap();
                    }
                    dispatch(notify({ msg: 'Call ended', sev: 'success' }));
                  } catch (error) {
                    dispatch(notify({ msg: extractApiErrorMessage(error), sev: 'error' }));
                  }
                }}
              >
                Close Call
              </MyButton>
            </div>

            <Divider />

            <div className={`page-content-main-container ${mode === 'light' ? 'light' : 'dark'}`}>
              <div className="patient-summary-section">
                <PatientMajorProblem patient={patient} encounter={encounter} />
                <PatientChronicMedication patient={patient} encounter={encounter} />
                <RecentTestResults patient={patient} encounter={encounter} />
                <Procedures patient={patient} encounter={encounter} />
              </div>

              <div className="camera-tele-consultaition">
                <div>
                  <PatientHistorySummary
                    patientId={patient?.id}
                    encounterId={encounter?.id ?? encounterId}
                  />
                </div>

                <div>
                  <SectionContainer
                    title={<Translate>Progress Note</Translate>}
                    content={<ProgressNote patient={patient} encounter={encounter} />}
                    minHeight={'17vw'}
                  />
                </div>
              </div>

              <div className="sheets-open-popup">
                {sheetButtons.map(({ label, icon }) => (
                  <button
                    key={label}
                    onClick={() => handleOpenModal(label)}
                    className="sheet-button"
                  >
                    <FontAwesomeIcon icon={icon} className="icon-left" />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </Panel>
        </div>

        <div className="right-box">
          <PatientSide patient={patient} encounter={encounter} />
        </div>

        <MyModal
          open={isModalOpen}
          setOpen={setIsModalOpen}
          title={activeSheet || 'Service Form'}
          content={
            <div
              className="tele-sheet-modal"
              key={`${activeSheet}-${loadedEncounter?.id ?? visitId ?? 0}-${loadedEncounter?.facilityId ?? 0}-${loadedPatient?.id ?? patientId ?? 0}`}
            >
              {sheetContent}
            </div>
          }
          hideCancel={false}
          hideActionBtn={true}
          size="90vw"
          bodyheight="78vh"
          handleCancelFunction={() => setActiveSheet(null)}
        />
       
        
      </div>
      {/* Extra Sections  // hide  */}
      <div className="coulmns-part-tele-consultation-screen"> 
        <div>
          <ICU />
        </div>
      </div>

      <MyModal
        open={openVitalModal}
        setOpen={setOpenVitalModal}
        title="Vital Signs"
        position="right"
        content={<ModalContent />}
        actionButtonLabel="Save"
        actionButtonFunction={() => alert('Saved vitals')}
        size="50vw"
      />
    </div>
  );
};

export default StartTeleConsultation;
