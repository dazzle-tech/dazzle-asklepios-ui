import {
  faBedPulse,
  faBoxOpen,
  faClockRotateLeft,
  faFileLines,
  faFilePrescription,
  faFileWaveform,
  faG,
  faHeartbeat,
  faNotesMedical,
  faPersonDotsFromLine,
  faPills,
  faRuler,
  faStethoscope,
  faSyringe,
  faTooth,
  faTriangleExclamation,
  faUserDoctor,
  faVials,
  
} from '@fortawesome/free-solid-svg-icons';
import {
  FaCashRegister,
  FaSignInAlt,
  FaCogs,
} from 'react-icons/fa';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React from 'react';
import { GiKidneys } from 'react-icons/gi';
export interface Screen {
  name: string;
  code: string;
  description?: string | null;
  icon: string;
  viewOrder: number;
  navPath: string;
}

/** Stimulsoft `Modules` enum value → screen code used on the print-only reports page. */
export const MODULE_REPORTS_SCREENS: Record<string, { screenCode: string }> = {
  ENCOUNTER: { screenCode: "CLINICS_MODULE_REPORTS" },
  URGENT_CARE: { screenCode: "URGENT_CARE_MODULE_REPORTS" },
  EMERGENCY: { screenCode: "EMERGENCY_MODULE_REPORTS" },
  INPATIENT: { screenCode: "INPATIENT_MODULE_REPORTS" },
  DAY_CASE: { screenCode: "DAY_CASE_MODULE_REPORTS" },
  PATIENT: { screenCode: "PATIENT_MODULE_REPORTS" },
  PROCEDURE: { screenCode: "PROCEDURE_MODULE_REPORTS" },
  OPERATION: { screenCode: "OPERATION_MODULE_REPORTS" },
  LABORATORY: { screenCode: "LABORATORY_MODULE_REPORTS" },
  RADIOLOGY: { screenCode: "RADIOLOGY_MODULE_REPORTS" },
  PHARMACY: { screenCode: "PHARMACY_MODULE_REPORTS" },
  BILLING: { screenCode: "BILLING_MODULE_REPORTS" },
  APPOINTMENT: { screenCode: "APPOINTMENT_MODULE_REPORTS" },
};

export const moduleReportsScreen = (moduleCode: string, viewOrder = 20): Screen => ({
  name: "Reports",
  code: MODULE_REPORTS_SCREENS[moduleCode]?.screenCode || `${moduleCode}_MODULE_REPORTS`,
  description: "Print reports declared for this module",
  icon: "FaPrint",
  viewOrder,
  navPath: `module-reports/${moduleCode}`,
});

export interface Module {
  name: string;
  description?: string | null;
  icon: string;
  viewOrder: number;
  screens: Screen[];
  departmentTypes?: string[];

}

export interface MedicalSheet {
  name: string;
  code: string;
  icon: JSX.Element;
  type?: string;
  path: string;
  isDefaultMedicalSheet?: boolean;
  isDefaultNurseMedicalSheet?: boolean;
}
export const MedicalSheets: MedicalSheet[] = [


  
  // { name: 'ICU', code: 'ICU', icon: <FontAwesomeIcon icon={faBed} className="icon" />, path: '/icu' },
  // { name: 'Pregnancy Follow-up', code: 'PREGNANCY_FOLLOW_UP', icon: <FontAwesomeIcon icon={faBed} className="icon" />, path: '/pregnancy-follow-up', type: "Specialty" },
  // { name: 'VTE Risk Assessment', code: 'VTE_RISK_ASSESSMENT', icon: <FontAwesomeIcon icon={faBraille} className="icon" />, path: '/vte-risk-assessment' },
  // { name: 'Pressure Ulcer Risk Assessment', code: 'BRADEN_SCALE_FOR_PRESSURE_ULCER', icon: <FontAwesomeIcon icon={faBed} className="icon" />, path: '/pressure-ulce-risk-assessment' },
  { name: 'Glasgow Coma Scale', code: 'GLASGOW_COMA_SCALE', icon: <FontAwesomeIcon icon={faG} className="icon" />, path: '/glasgow-coma-scale' },
  { name: 'Clinical Visit', code: 'CLINICAL_VISIT', icon: <FontAwesomeIcon icon={faUserDoctor} className="icon" />, path: '/clinical-visit', isDefaultMedicalSheet: true },
  { name: 'Observation', code: 'OBSERVATION', icon: <FontAwesomeIcon icon={faBedPulse} className="icon" />, path: '/observations', isDefaultNurseMedicalSheet: true, isDefaultMedicalSheet: true },
  { name: 'Allergies', code: 'ALLERGIES', icon: <FontAwesomeIcon icon={faPersonDotsFromLine} className="icon" />, path: '/allergies', isDefaultNurseMedicalSheet: true, isDefaultMedicalSheet: true },
  { name: 'Medical Warnings', code: 'MEDICAL_WARNINGS', icon: <FontAwesomeIcon icon={faTriangleExclamation} className="icon" />, path: '/medical-warnings', isDefaultNurseMedicalSheet: true, isDefaultMedicalSheet: true },
  { name: 'Diagnostics Test Result', code: 'DIAGNOSTICS_RESULT', icon: <FontAwesomeIcon icon={faFileWaveform} className="icon" />, path: '/diagnostics-result', isDefaultMedicalSheet: true },
  // { name: 'Dialysis Request', code: 'DIALYSIS_REQUEST', icon: <GiKidneys className="icon" />, path: '/dialysis-request' },
  { name: 'Vaccination', code: 'VACCINATION', icon: <FontAwesomeIcon icon={faSyringe} className="icon" />, path: '/vaccination', type: "Specialty" },
  { name: 'Prescription', code: 'PRESCRIPTION', icon: <FontAwesomeIcon icon={faFilePrescription} className="icon" />, path: '/prescription', isDefaultMedicalSheet: true },
  // { name: 'Medication Order', code: 'DRUG_ORDER', icon: <FontAwesomeIcon icon={faPills} className="icon" />, path: '/medication-order' },
  { name: 'Diagnostics Order', code: 'DIAGNOSTICS_ORDER', icon: <FontAwesomeIcon icon={faVials} className="icon" />, path: '/diagnostics-order', isDefaultMedicalSheet: true },
  { name: 'Consultation', code: 'CONSULTATION', icon: <FontAwesomeIcon icon={faStethoscope} className="icon" />, path: '/consultation', isDefaultMedicalSheet: true },
  // { name: 'Operation Requests', code: 'OPERATION_REQUESTS', icon: <FontAwesomeIcon icon={faBedPulse} className="icon" />, path: '/operation-request' },
  { name: 'Procedures', code: 'PROCEDURES', icon: <FontAwesomeIcon icon={faNotesMedical} className="icon" />, path: '/procedures', isDefaultMedicalSheet: true },
  { name: 'Patient History', code: 'PATIENT_HISTORY', icon: <FontAwesomeIcon icon={faClockRotateLeft} className="icon" />, path: '/patient-history', isDefaultMedicalSheet: true, isDefaultNurseMedicalSheet: true },
  { name: 'Referral Request', code: 'REFERRAL_REQUEST', icon: <FontAwesomeIcon icon={faUserDoctor} className="icon" />, path: '/referral-request', isDefaultMedicalSheet: true },
  // { name: 'Multidisciplinary Team Notes', code: 'MULTIDISCIPLINARY_TEAM_NOTES', icon: <FontAwesomeIcon icon={faComment} className="icon" />, path: '/multidisciplinary-team-notes' },
  // { name: 'Discharge Planning', code: 'DISCHARGE_PLANNING', icon: <FontAwesomeIcon icon={faRightFromBracket} className="icon" />, path: '/discharge-planning' },
  // { name: 'Bedside Procedures', code: 'BEDSIDE_PROCEDURES_REQUEST', icon: <FontAwesomeIcon icon={faSuitcaseMedical} className="icon" />, path: '/bedside-procedures-requests' },
  // { name: 'Blood Order', code: 'BLOOD_ORDER', icon: <FontAwesomeIcon icon={faDroplet} className="icon" />, path: '/blood-order' },
  // { name: 'Intake Output Balance', code: 'INTAKE_OUTPUT_BALANCE', icon: <FontAwesomeIcon icon={faSquarePollHorizontal} className="icon" />, path: '/intake-output-balance' },
  // { name: 'Care Plan & Goals', code: 'CARE_PLAN_AND_GOALS', icon: <FontAwesomeIcon icon={faNotesMedical} className="icon" />, path: '/care-plan-and-goals' },
  // { name: 'Johns Hopkins Tool', code: 'JOHNS_HOPKINS_FALL_RISK_ASSESSMENT_TOOL', icon: <FontAwesomeIcon icon={faPersonFallingBurst} className="icon" />, path: '/johns-hopkins-tool' },
  { name: 'Medications Record', code: 'MEDICATIONS_RECORD', icon: <FontAwesomeIcon icon={faPills} className="icon" />, path: '/medications-record', isDefaultMedicalSheet: true },
  { name: 'Vaccine Record', code: 'VACCINE_RECCORD', icon: <FontAwesomeIcon icon={faSyringe} className="icon" />, path: '/vaccine-record', isDefaultMedicalSheet: true },
  // { name: 'Cardiology', code: 'CARDIOLOGY', icon: <FontAwesomeIcon icon={faHeartPulse} className="icon" />, path: '/cardiology', type: "Specialty" },
  { name: 'Dental Care', code: 'DENTAL_CARE', icon: <FontAwesomeIcon icon={faTooth} className="icon" />, path: '/dental-care', type: "Specialty" },
  { name: 'Dental Procedures', code: 'DENTAL_PROCEDURES', icon: <FontAwesomeIcon icon={faTooth} className="icon" />, path: '/dental-procedures', type: "Specialty" },
  // { name: 'Optometric Exam', code: 'OPTOMETRIC_EXAM', icon: <FontAwesomeIcon icon={faEye} className="icon" />, path: '/optometric-exam', type: "Specialty" },
  // { name: 'Audiometry Puretone', code: 'AUDIOMETRY_PURETONE', icon: <FontAwesomeIcon icon={faEarListen} className="icon" />, path: '/audiometry', type: "Specialty" },
  {
    name: 'Progress Notes / Additional Notes',
    code: 'PROGRESS_NOTES',
    icon: <FontAwesomeIcon icon={faFileLines} className="icon" />,
    path: '/progress-notes',
    isDefaultMedicalSheet: true,
    isDefaultNurseMedicalSheet: true
  },
  // { name: 'Psychological Exam', code: 'PSYCHOLOGICAL_EXAM', icon: <FontAwesomeIcon icon={faBrain} className="icon" />, path: '/psychological-exam', type: "Specialty" },
  // { name: 'DayCase', code: 'DAY_CASE', icon: <FontAwesomeIcon icon={faBed} className="icon" />, path: '/day-case' },
  // { name: 'IV Fluid Order', code: 'IV_FLUID_ORDER', icon: <FontAwesomeIcon icon={faSyringe} className="icon" />, path: '/iv-fluid-order' },
  // { name: 'Morse Fall Scale', code: 'MORSE_FALL_SCALE', icon: <FontAwesomeIcon icon={faPersonFallingBurst} className="icon" />, path: '/morse-fall-scale' },
  // { name: 'STRATIFY Scale', code: 'STRATIFY_SCALE', icon: <FontAwesomeIcon icon={faPersonFallingBurst} className="icon" />, path: '/stratify-scale' },
  // { name: 'Hendrich II Fall Risk Model', code: 'HENDRICH_FALL_RISK', icon: <FontAwesomeIcon icon={faPersonFallingBurst} className="icon" />, path: '/hendrich-fall-risk' },
  // { name: 'Doctor Round', code: 'DOCTOR_ROUND', icon: <FontAwesomeIcon icon={faUserDoctor} className="icon" />, path: '/doctor-round' },
  // { name: 'Nutrition State', code: 'NUTRITION_STATE_ASSESSMENT', icon: <FontAwesomeIcon icon={faLeaf} className="icon" />, path: '/nutrition-state-asssessment' },
  // { name: 'Dietary Request', code: 'DIETARY_REQUEST', icon: <FontAwesomeIcon icon={faLeaf} className="icon" />, path: '/dietary-request' },
  // { name: 'MAR', code: 'MEDICATION_ADMINISTRATION_RECORD', icon: <FontAwesomeIcon icon={faCapsules} className="icon" />, path: '/medication-administration-record' },
  // { name: 'Physiotherapy Plan', code: 'PHYSIOTHERAPY_PLAN', icon: <FontAwesomeIcon icon={faPersonWalking} className="icon" />, path: '/physiotherapy-plan', type: "Specialty" },
  // { name: 'Occupational Therapy', code: 'OCCUPATIONAL_THERAPY', icon: <FontAwesomeIcon icon={faPersonWalking} className="icon" />, path: '/occupational-therapy', type: "Specialty" },
  // { name: 'Speech Therapy', code: 'SPEECH_THERAPY', icon: <FontAwesomeIcon icon={faPersonWalking} className="icon" />, path: '/speech-therapy', type: "Specialty" },
  // { name: 'IV Fluid Administration', code: 'IV_FLUID_ADMINISTRATION', icon: <FontAwesomeIcon icon={faSyringe} className="icon" />, path: '/iv-fluid-administration' },
  // { name: 'Continuous Observation', code: 'CONTINUOUS_OBSERVATIONS', icon: <FontAwesomeIcon icon={faSyringe} className="icon" />, path: '/continuous-observation' },
  { name: 'FLACC Neonates Pain Assessment', code: 'FLACC_NEONATES_PAIN_ASSESSMENT', icon: <FontAwesomeIcon icon={faSyringe} className="icon" />, path: '/FLACC-neonates-pain-assessment' },
  // { name: 'Sliding Scale', code: 'SLIDING_SCALE', icon: <FontAwesomeIcon icon={faSyringe} className="icon" />, path: '/sliding-scale' },
  { name: "Previous Measurements", code: "PREVIOUS_MEASUREMENTS", icon: <FontAwesomeIcon icon={faRuler} className="icon" />, path: "/previous-measurements", isDefaultMedicalSheet: true },
  // { name: "Attachments", code: "ATTACHMENTS", icon: <FontAwesomeIcon icon={faPaperclip} className="icon" />, path: "/attachments" },
  // { name: "Service & Products", code: "SERVICE_AND_PRODUCTS", icon: <FontAwesomeIcon icon={faBoxOpen} className="icon" />, path: "/service-products" },
  // { name: "Chief Complain", code: "CHIEF_COMPLAIN", icon: <FontAwesomeIcon icon={faStethoscope} className="icon" />, path: "/chief-complain" },
  { name: "Physical Examination", code: "PHYSICAL_EXAMINATION", icon: <FontAwesomeIcon icon={faHeartbeat} className="icon" />, path: "/physical-examination" },
  // { name: "Pain Assessment", code: "PAIN_ASSESSMENT", icon: <FontAwesomeIcon icon={faThermometerHalf} className="icon" />, path: "/pain-assessment" },
  // { name: "General Assessment", code: "GENERAL_ASSESSMENT", icon: <FontAwesomeIcon icon={faClipboardCheck} className="icon" />, path: "/general-assessment" },
  // { name: "Functional Assessment", code: "FUNCTIONAL_ASSESSMENT", icon: <FontAwesomeIcon icon={faWalking} className="icon" />, path: "/functional-assessment" },
  // { name: "Repositioning", code: "REPOSITIONING", icon: <FontAwesomeIcon icon={faRedoAlt} className="icon" />, path: "/repositioning" },
  // { name: "Medication Reconciliation", code: "MEDICATION_RECONCILIATION", icon: <FontAwesomeIcon icon={faPills} className="icon" />, path: "/medication-reconciliation" },
  // { name: "Wound Care Documentation", code: "WOUND_CARE_DOCUMENTATION", icon: <FontAwesomeIcon icon={faBandAid} className="icon" />, path: "/wound-care-documentation" },
  // { name: "Physician Order Summary", code: "PHYSICIAN_ORDER_SUMMARY", icon: <FontAwesomeIcon icon={faFileMedical} className="icon" />, path: "/physician-order-summary" },
  // { name: "Pediatric", code: "PEDIATRIC", icon: <FontAwesomeIcon icon={faChild} className="icon" />, path: '/pediatric', type: "Specialty" },
  { name: "Service And Product", code: "SERVICEANDPRODUCTS", icon: <FontAwesomeIcon icon={faBoxOpen} className="icon" />, path: '/service-and-products', isDefaultNurseMedicalSheet: true },
  { name: "Forms", code: "FORMS", icon: <FontAwesomeIcon icon={faBoxOpen} className="icon" />, path: '/form-template-use', isDefaultMedicalSheet: true },
  {
    name: 'Nurse Assessment',
    code: 'NURSE_ASSESSMENT',
    icon: <FontAwesomeIcon icon={faNotesMedical} className="icon" />,
    path: '/nurse-assessment'
  },
  {
    name: 'Physician Assessment',
    code: 'PHYSICIAN_ASSESSMENT',
    icon: <FontAwesomeIcon icon={faUserDoctor} className="icon" />,
    path: '/physician-assessment'
    , isDefaultMedicalSheet: true
  },

  { name: "UCC Medication Order", code: "UCC_MEDICATION_ORDER", icon: <FontAwesomeIcon icon={faBoxOpen} className="icon" />, path: '/ucc-medication-order' },
  {
    name: 'Nephrology Assessment',
    code: 'NEPHROLOGY_ASSESSMENT',
    icon: <GiKidneys className="icon" />,
    path: '/nephrology-assessment',
    type: 'Specialty'
  },
  {
    name: 'Dialysis Session',
    code: 'DIALYSIS_SESSION',
    icon: <GiKidneys className="icon" />,
    path: '/dialysis-session',
    type: 'Specialty'
  },
];


export const MODULES: Module[] =
  [
    {
      name: "System Configurations",
      description: "",
      icon: "FaCog",
      viewOrder: 0.5,
      screens: [
        { name: "Organization Definition", code: "ORGANIZATION_DEFINITION", description: "", icon: "FaBuilding", viewOrder: 0, navPath: "organization-definition" },
        { name: "Configurations", code: "CONFIGURATIONS", description: "", icon: "FaSliders", viewOrder: 2, navPath: "configurations" },
        { name: "Email Settings", code: "EMAIL_SETTINGS", description: "", icon: "FaEnvelope", viewOrder: 0.5, navPath: "email-settings" },
        { name: "WhatsApp Settings", code: "WHATSAPP_SETTINGS", description: "", icon: "FaWhatsapp", viewOrder: 0.6, navPath: "whatsapp-settings" },
        { name: "Mobile App Configuration", code: "MOBILE_APP_CONFIG", description: "Keys and values used by the mobile application", icon: "FaMobileScreen", viewOrder: 0.7, navPath: "mobile-app-configuration" },
        // { name: "General Settings", code: "GENERAL_SETTINGS", description: "", icon: "FaGear", viewOrder: 1, navPath: "general-settings" },
        { name: "User", code: "USER", description: "", icon: "FaPersonArrowDownToLine", viewOrder: 9, navPath: "users-new" },
        { name: "Facilities", code: "FACILITIES", description: "", icon: "FaBuilding", viewOrder: 10, navPath: "facilities" },
        { name: "Organization Holidays", code: "ORGANIZATION_HOLIDAY", description: "", icon: "FaBuilding", viewOrder: 11, navPath: "organization-holidays" },
        { name: "System Configuration", code: "SYSTEM_CONFIGURATION_SETUP", description: "", icon: "FaGear", viewOrder: 12, navPath: "system-configuration" },
        { name: "Encounter Status Management", code: "ENCOUNTER_STATUS_MANAGEMENT", description: "", icon: "FaFilePen", viewOrder: 4, navPath: "encounter-status-management" },
      ],
    },

    {
      name: "System Setup",
      description: "",
      icon: "FaWrench",
      viewOrder: 1,
      screens: [

        { name: "Allergens", code: "ALLERGENS", description: "Allergens setup", icon: "Fa500Px", viewOrder: 10, navPath: "allergens" },
        { name: "Analyzer", code: "ANALYZER", description: "Analyzer setup", icon: "FaMicroscope", viewOrder: 10, navPath: "analyzer-setup" },
        { name: "Potential Duplicate", code: "POTENTIAL_DUPLICATE", description: "", icon: "FaInstalod", viewOrder: 15, navPath: "potintial-duplicate" },
        { name: "Brand Medications", code: "BRAND_MEDICATIONS", description: "", icon: "FaBottleDroplet", viewOrder: 8, navPath: "brand-medications" },
        { name: "Lists Of Value", code: "LISTS_OF_VALUE", description: "", icon: "FaList", viewOrder: 8, navPath: "lov-setup" },
        // { name: "Modules And Screens", code: "MODULES_AND_SCREENS", description: "", icon: "FaDesktop", viewOrder: 0, navPath: "modules-setup" },
        // { name: "Data Validation Manager", code: "DATA_VALIDATION_MANAGER", description: "", icon: "FaDatabase", viewOrder: 1, navPath: "dvm" },
        // { name: "Access Roles", code: "ACCESS_ROLES", description: "", icon: "FaKey", viewOrder: 2, navPath: "access-roles" },
        { name: "Uom Group", code: "UOM_GROUP", description: "", icon: "FaBox", viewOrder: 7, navPath: "uom-group" },
        { name: "Prescription Instructions", code: "PRESCRIPTION_INSTRUCTIONS", description: "", icon: "FaPrescriptionBottle", viewOrder: 15, navPath: "prescription-instructions" },
        { name: "Frequency Setup", code: "MED_FREQUENCY_SETUP", description: "How each medication frequency is split into doses", icon: "FaClock", viewOrder: 15, navPath: "med-frequency-setup" },
        { name: "Age Group", code: "AGE_GROUP", description: "Age Group Setup", icon: "FaBaby", viewOrder: 10, navPath: "age-group" },
        { name: "Practitioners", code: "PRACTITIONERS", description: "", icon: "FaBriefcaseMedical", viewOrder: 5, navPath: "practitioners" },
        { name: "Active Ingredients", code: "ACTIVE_INGREDIENTS", description: "", icon: "FaPills", viewOrder: 7, navPath: "active-ingredients" },
        { name: "Metadata", code: "METADATA", description: "", icon: "FaTags", viewOrder: 0, navPath: "metadata" },
        { name: "Dental Actions", code: "DENTAL_ACTIONS", description: "", icon: "FaTeeth", viewOrder: 9, navPath: "dental-actions" },
        { name: "Dental Chart Setup", code: "DENTAL_CHART_SETUP", description: "Age-based Adult / Pediatric / Mixed chart configuration", icon: "FaTeethOpen", viewOrder: 9, navPath: "dental-chart-setup" },
        { name: "Dental Tooth Numbering Setup", code: "DENTAL_TOOTH_NUMBERING_SETUP", description: "Named tooth-numbering methods and display labels", icon: "FaTeethOpen", viewOrder: 9, navPath: "dental-tooth-numbering-setup" },
        { name: "Vital Sign Setup", code: "VITAL_SIGN_SETUP", description: "Normal ranges for vital signs", icon: "FaHeartbeat", viewOrder: 9, navPath: "vital-sign-setup" },
        { name: "Follow Up Setup", code: "FOLLOW_UP_SETUP", description: "Follow up period, departments and discounts", icon: "FaCalendarCheck", viewOrder: 9, navPath: "follow-up-setup" },
        { name: "Users", code: "USERS", description: "", icon: "FaUsers", viewOrder: 4, navPath: "" },
        { name: "Catalog Setup", code: "CATALOG_SETUP", description: "Diagnostic tests catalog", icon: "FaBook", viewOrder: 14, navPath: "catalog" },
        { name: "Diagnostics Setup", code: "DIAGNOSTICS_SETUP", description: "Define Diagnostic tests (Lab, Rad, Path)", icon: "FaMicroscope", viewOrder: 13, navPath: "diagnostics-test" },
        { name: "Vaccine Setup", code: "VACCINE_SETUP", description: "Vaccine", icon: "FaSyringe", viewOrder: 9, navPath: "vaccine-setup" },
        { name: "Procedure Setup", code: "PROCEDURE_SETUP", description: "", icon: "FaProductHunt", viewOrder: 10, navPath: "procedure-setup" },
        { name: "Room Bed Setup", code: "ROOM_BED_SETUP", description: "", icon: "FaBed", viewOrder: 16, navPath: "room" },
        { name: "Medication Matrix Setup", code: "MEDICATION_MATRIX_SETUP", description: "", icon: "FaMendeley", viewOrder: 12, navPath: "med-matrix-setup" },
        { name: "Services Setup", code: "SERVICES_SETUP", description: "", icon: "FaSprayCanSparkles", viewOrder: 11, navPath: "services-setup" },
        { name: "Vaccine Schedule Setup", code: "VACCINE_SCHEDULE_SETUP", description: "define vaccine age time", icon: "FaSyringe", viewOrder: 8, navPath: "" },
        { name: "Checklists", code: "CHECKLISTS", description: "Cheklist", icon: "FaAdn", viewOrder: 5, navPath: "checklists" },
        { name: "Operation Setup", code: "OPERATION_SETUP", description: "Major Operations", icon: "FaHeadSideMask", viewOrder: 10, navPath: "operation-setup" },
        { name: "Purchase Approval", code: "PURCHASE_APPROVAL", description: "", icon: "FaBoxOpen", viewOrder: 10, navPath: "purchase-approvals-setup" },
        { name: "Questionnaire Setup", code: "QUESTIONNAIRE_SETUP", description: "", icon: "FaClipboardQuestion", viewOrder: 5, navPath: "questionnaire-setup" },
        { name: "Medication Schedule Setup", code: "MEDICATION_SCHEDULE_SETUP", description: "", icon: "FaPlay", viewOrder: 9, navPath: "medication-schedule" },
        { name: "Visit Duration", code: "VISIT_DURATION", description: "", icon: "FaClock", viewOrder: 9, navPath: "visit-duration-setup" },
        { name: "Tasks & Activities Setup", code: "ACTIVITY_SETUP", description: "Activity types, categories, due rules and teams", icon: "FaListCheck", viewOrder: 9, navPath: "activity-setup" },
        { name: "AI Services", code: "AI_SERVICES", description: "Setup for AI services", icon: "FaRobot", viewOrder: 9.5, navPath: "ai-services" },
        { name: "Language setup", code: "LANGUAGE_SETUP", description: "", icon: "FaClock", viewOrder: 20, navPath: "language-setup" },
        { name: "Clinical Protocols Setup", code: "CLINICAL_PROTOCOLS_SETUP", description: "where to define clinical protocols dynamically", icon: "FaStethoscope", viewOrder: 1, navPath: "" },
        { name: "Shift Setup", code: "SHIFT_SETUP", description: "", icon: "FaClock", viewOrder: 13, navPath: "shift-setup" },
        { name: "Supplier Setup", code: "SUPPLIER_SETUP", description: "Supplier Setup", icon: "FaRedRiver", viewOrder: 15, navPath: "supplier-setup" },
        { name: "Surgical Kits Setup", code: "SURGICAL_KITS_SETUP", description: "", icon: "FaCheckToSlot", viewOrder: 10, navPath: "surgical-kits-setup" },
        { name: "Form Template Setup", code: "FORM_TEMPLATE", description: "Form Template Setup", icon: "FaBook", viewOrder: 14, navPath: "form-template" },
        { name: "Test Report Template Setup", code: "TEST_REPORT_TEMPLATE_SETUP", description: "to link test radiology or pathology to specific template", icon: "FaList", viewOrder: 0, navPath: "report-result-template" },
        { name: "Country Setup", code: "COUNTRY_SETUP", description: "Manage countries", icon: "FaGlobe", viewOrder: 0, navPath: "country-setup" },
        { name: "Products Setup", code: "PRODUCTS_SETUP", description: "setup for products that will be used in warehouse transactions", icon: "FaSitemap", viewOrder: 11, navPath: "inventory-management-product-setup" },
        { name: "Payor Setup", code: "PAYER", description: "Insurance companies", icon: "FaGlobe", viewOrder: 21, navPath: "nphies-payers?tab=insurance" },
        {
          name: "Price Lists",
          code: "PRICE_LISTS",
          description: "",
          icon: "FaMoneyBill",
          viewOrder: 0,
          navPath: "price-list",
        },
      {
          name: "Patients List",
          code: "PATIENTS_LIST",
          description: "",
          icon: "FaMoneyBill",
          viewOrder: 0,
          navPath: "patients-list",
      },
        { name: "Policy Definition", code: "POLICY_DEFINITION", description: "Policy Definition", icon: "FaGlobe", viewOrder: 23, navPath: "policy-definition" },
        {
          name: 'Patient Merge Config',
          code: 'PATIENT_MERGE_CONFIG',
          description: "Policy Definition",
          icon: "faUserDoctor",
          viewOrder: 24,
          navPath: 'patient-merge-config'
        },
        {
          name: "Payer Companies",
          code: "NPHIES_PAYER",
          description: "Payer Companies",
          icon: "FaBuilding",
          viewOrder: 24,
          navPath: "nphies-payers"
        },
        {
          name: "Waseel SBS Setup",
          code: "WASEEL_SBS_SETUP",
          description: "Waseel SBS Setup",
          icon: "FaBuilding",
          viewOrder: 25,
          navPath: "waseel-sbs-setup"
        },
        {
          name: "Price List Setup",
          code: "PRICE_LIST_SETUP",
          description: "Price List Setup",
          icon: "FaListAlt",
          viewOrder: 26,
          navPath: "price-list-setup"
        },
        {
          name: "Item Price Dashboard",
          code: "PRICE_LIST_SETUP",
          description: "Compare item prices across facility price lists",
          icon: "FaListAlt",
          viewOrder: 26.5,
          navPath: "price-list-item-dashboard"
        },
        {
          name: "Billing Rule Setup",
          code: "BILLING_RULE_SETUP",
          description: "Billing Rule Setup",
          icon: "FaGavel",
          viewOrder: 27,
          navPath: "billing-rule-setup"
        },
        {
          name: "Financial Document Numbering",
          code: "FINANCIAL_DOCUMENT_NUMBERING",
          description: "Financial Document Numbering Setup",
          icon: "FaHashtag",
          viewOrder: 28,
          navPath: "financial-document-numbering"
        },
        {
          name: "Billing Configuration",
          code: "BILLING_CONFIGURATION",
          description: "Billing Configuration",
          icon: "FaCog", // or FaMoneyCheckAlt, FaSlidersH, etc.
          viewOrder: 29,
          navPath: "billing-configuration"
        },
        {
          name: "Tax Configuration",
          code: "TAX_CONFIGURATION",
          description: "Tax Configuration",
          icon: "FaPercentage",
          viewOrder: 30,
          navPath: "tax-setup"
        },
        {
          name: "Discount Configuration",
          code: "DISCOUNT_CONFIGURATION",
          description: "Discount Configuration",
          icon: "FaTags",
          viewOrder: 31,
          navPath: "discount-setup"
        }
        // { name: "Skill Definition", code: "SKILL_DEFINITION", description: "Skill Definition", icon: "FaGlobe", viewOrder: 24, navPath: "skill-definition" },

      ],
    },
    {
      name: "Document Management",
      description: "Define documents and manage versions",
      icon: "FaFileLines",
      viewOrder: 1.1,
      screens: [
        {
          name: "Document Definitions",
          code: "DOCUMENT_MANAGEMENT",
          description: "Define documents and upload versions",
          icon: "FaUpload",
          viewOrder: 0,
          navPath: "document-management"
        }
      ]
    },
    {
      name: "Notification Management",
      description: "",
      icon: "FaBell",
      viewOrder: 0.6,
      screens: [
        { name: "Notification Rule", code: "NOTIFICATION_RULE", description: "", icon: "FaListCheck", viewOrder: 0, navPath: "notification-rule" },
        { name: "Email Notification", code: "EMAIL_NOTIFICATION", description: "", icon: "FaEnvelope", viewOrder: 1, navPath: "email-notification" },
        { name: "SMS Notification", code: "SMS_NOTIFICATION", description: "", icon: "FaCommentSms", viewOrder: 2, navPath: "sms-notification" },
        { name: "In-App Notification", code: "IN_APP_NOTIFICATION", description: "", icon: "FaDesktop", viewOrder: 3, navPath: "in-app-notification" },
        { name: "WhatsApp Notification", code: "WHATSAPP_NOTIFICATION", description: "", icon: "FaWhatsapp", viewOrder: 4, navPath: "whatsapp-notification" },
        { name: "Push Notification", code: "PUSH_NOTIFICATION", description: "", icon: "FaMobileAlt", viewOrder: 5, navPath: "push-notification" },
      ],
    },
    {
      name: "Patient Survey and Complaints",
      description: "Patient satisfaction survey and patient complaints",
      icon: "FaClipboardQuestion",
      viewOrder: 0.7,
      screens: [
        { name: "Survey Questions Setup", code: "SURVEY_QUESTIONS_SETUP", description: "Survey sections, questions and page texts", icon: "FaListCheck", viewOrder: 0, navPath: "survey-questions-setup" },
        {
          name: "Patient Satisfaction Survey Responses",
          code: "PATIENT_SATISFACTION_SURVEY_RESPONSES",
          description: "View submitted patient satisfaction survey responses",
          icon: "FaClipboardQuestion",
          viewOrder: 1,
          navPath: "patient-satisfaction-survey-responses"
        },
        {
          name: "Patient Complaints",
          code: "PATIENT_COMPLAINTS",
          description: "Register, assign, and resolve patient complaints",
          icon: "FaComments",
          viewOrder: 2,
          navPath: "patient-complaints",
        },
      ],
    },
    {
      name: "Coding Module",
      description: "Coding Module",
      icon: "FaCodepen",
      viewOrder: 1,
      screens: [
        { name: "CPT", code: "CPT", description: "", icon: "FaMicroscope", viewOrder: 0, navPath: "cpt-setup" },
        { name: "ICD 10", code: "ICD_10", description: "list of ICD-10 codes for diagnosis", icon: "FaStethoscope", viewOrder: 0, navPath: "icd10-setup" },
        { name: "LOINC", code: "LOINC", description: "", icon: "FaDebian", viewOrder: 0, navPath: "loinc-setup" },
        { name: "CDT CODES", code: "CDT_CODES", description: "International dental procedures codes", icon: "FaTooth", viewOrder: 1, navPath: "cdt-setup" },
        { name: "Enums", code: "SNOMED_CT", description: "", icon: "FaDigitalOcean", viewOrder: 0, navPath: "enums" },
      ],
    },
    {
      name: "Tasks",
      description: "Follow-up tasks across patients: yours, your team's and everyone's",
      icon: "FaListCheck",
      viewOrder: 2,
      screens: [
        { name: "Task Calendar", code: "TASK_CALENDAR", description: "Month, week and agenda of follow-up tasks. Drag a task to reschedule it.", icon: "FaCalendarDays", viewOrder: 0, navPath: "task-calendar" },
        { name: "My Tasks", code: "MY_TASKS", description: "Tasks assigned to you", icon: "FaUserCheck", viewOrder: 1, navPath: "my-tasks" },
        { name: "Team Tasks", code: "TEAM_TASKS", description: "Tasks for your job role", icon: "FaUsers", viewOrder: 2, navPath: "team-tasks" },
        { name: "All Tasks", code: "ALL_TASKS", description: "Every task, for supervisors", icon: "FaListCheck", viewOrder: 3, navPath: "all-tasks" },
      ],
    },
    {
      name: "Front Desk Office",
      description: null,
      icon: "FaRegIdBadge",
       departmentTypes: ["REGISTRATION"],
      viewOrder: 2,
      screens: [

        { name: "Patient Registration", code: "PATIENT_REGISTRATION", description: "", icon: "FaFilePen", viewOrder: 1, navPath: "patient-profile" },
        { name: "Information Desk", code: "INFORMATION_DESK", description: "Search and view registered patients in specific facility", icon: "FaPersonRays", viewOrder: 0, navPath: "information-desk" },
        { name: "Files Merge", code: "FILES_MERGE", description: "", icon: "FaFolderTree", viewOrder: 3, navPath: "merge-patient-files" },
        { name: "Facility Patients", code: "FACILITY_PATIENTS", description: "", icon: "FaFilePen", viewOrder: 4, navPath: "facility-patients" },
        { name: "Encounters List", code: "ENCOUNTERS_LIST", description: "", icon: "FaList", viewOrder: 4, navPath: "patients-encounters-list" },
        { name: "Lab & Rad Walk-in", code: "DIAGNOSTIC_WALK_IN", description: "Register walk-in patients for lab / radiology tests", icon: "FaFlaskVial", viewOrder: 5, navPath: "diagnostic-walk-in" },
        moduleReportsScreen("PATIENT"),
      ],
    },
    {
      name: "Reports ",
      description: null,
      icon: "FaChartColumn",
      viewOrder: 2,
      screens: [
        { name: "Report Designer", code: "STIMULSOFT_REPORT_DESIGNER", description: "Design Stimulsoft report templates", icon: "FaFilePen", viewOrder: 5, navPath: "report-designer" },
        { name: "Dashboard Designer", code: "STIMULSOFT_DASHBOARD_DESIGNER", description: "Design Stimulsoft dashboard templates", icon: "FaChartBar", viewOrder: 6, navPath: "dashboard-designer" }
      ]
    }
    ,
    {
      name: "Scheduling",
      description: "",
      icon: "FaCalendarDay",
      viewOrder: 3,
       departmentTypes: ["REGISTRATION"],
      screens: [
        {
          name: "Scheduling Screen",
          code: "SCHEDULING_SCREEN",
          description: "",
          icon: "FaCalendarDays",
          viewOrder: 0,
          navPath: "schedule-screen",
        },
        {
          name: "Availability Templates",
          code: "AVAILABILITY_TEMPLATES_NEW",
          description: "",
          icon: "FaCalendarDays",
          viewOrder: 1,
          navPath: "availability-templates",
        }, {
          name: "Apply Template",
          code: "APPLY_TEMPLATE",
          description: "",
          icon: "FaCalendarCheck",
          viewOrder: 1,
          navPath: "apply-template",
        },
        moduleReportsScreen("APPOINTMENT"),
      ],
    },
    {
      name: "Teleconsultation",
      description: "",
      icon: "FaVideo",
      viewOrder: 4,
      screens: [{
        name: "Teleconsultation Requests",
        code: "TELE_CONSULTATIONS_REQUESTS",
        description: "",
        icon: "FaVideo",
        viewOrder: 0, navPath: "tele-consultation-screen"
      }],

    },
    {
      name: "EMR Module",
      description: null,
      icon: "FaFileWaveform",
      viewOrder: 4,
    departmentTypes: ["OUTPATIENT_CLINIC", "INPATIENT_WARD", "DAY_CASE", "EMERGENCY_ROOM"],
      screens: [
        {
          name: "Electronic Medical Records",
          code: "ELECTRONIC_MEDICAL_RECORDS",
          description: "",
          icon: "FaFileWaveform", viewOrder: 2, navPath: "patient-EMR"
        },

      ],
    },
    {
      name: "Clinics Management",
      description: null,
      icon: "FaStethoscope",
      viewOrder: 4,
      departmentTypes: ["OUTPATIENT_CLINIC"],
      screens: [

        {
          name: "OPD Visit List",
          code: "OPD_VISIT_LIST",
          description: "", icon: "FaList",
          viewOrder: 1, navPath: "opd-visit-list"
        },
        {
          name: "Patients Visits List",
          code: "PATIENTS_VISITS_LIST",
          description: "", icon: "FaList",
          viewOrder: 1, navPath: "encounter-list"
        },
        { name: "My Favorite Tests", code: "REVIEW_RESULTS", description: "", icon: "FaRegMessage", viewOrder: 3, navPath: "review-results" },
        moduleReportsScreen("ENCOUNTER"),
        { name: "Tests Results", code: "TESTS_RESULTS", description: "", icon: "FaRegMessage", viewOrder: 3, navPath: "tests-results" },

      ],
    },
    {
      name: "Inpatient Care",
      description: "",
      icon: "FaBed",
      viewOrder: 5,
      screens: [
        {
          name: "Inpatient List",
          code: "INPATIENT_LIST",
          description: "",
          icon: "FaBedPulse",
          viewOrder: 1, navPath: "inpatient-encounters-list"
        },
        { name: "Waiting List", code: "WAITING_LIST", description: "", icon: "FaClock", viewOrder: 0, navPath: "waiting-encounters-list" },
        moduleReportsScreen("INPATIENT"),

      ],
    },
    {
      name: "Day Case",
      description: "",
      icon: "FaPersonShelter",
      viewOrder: 6,
      screens: [{
        name: "Day Case Patient List",
        code: "DAY_CASE_PATIENT_LIST",
        description: "",
        icon: "FaPersonWalkingArrowRight", viewOrder: 0, navPath: "day-case-list"
      },
        moduleReportsScreen("DAY_CASE"),

      ],
    },
    {
      name: "Clinical Dashboard",
      description: "",
      icon: "FaChartBar",
      viewOrder: 5.5,
      departmentTypes: ["EMERGENCY_ROOM"],
      screens: [
        {
          name: "ER Bed Board",
          code: "ER_BED_BOARD",
          description: "",
          icon: "FaBed",
          viewOrder: 0,
          navPath: "ER-bed-board",
        },
      ],
    },
    {
      name: "Emergency",
      description: "",
      icon: "FaExplosion",
      viewOrder: 6,
       departmentTypes: ["EMERGENCY_ROOM"],
      screens: [
        {
          name: "ER Triage",
          code: "ER_TRIAGE",
          description: "", icon: "FaCommentMedical", viewOrder: 1, navPath: "ER-triage"
        },

        { name: "Er Department", code: "ER_DEPARTMENT", description: "", icon: "FaBriefcaseMedical", viewOrder: 3, navPath: "ER-department" },
        { name: "Er Dashboard", code: "ER_DASHBOARD", description: "", icon: "FaChartBar", viewOrder: 0, navPath: "ER-dashboard" },
        moduleReportsScreen("EMERGENCY"),

      ],
    },
    {
      name: "Urgent Care",
      description: "",
      icon: "FaNotesMedical",
      viewOrder: 6,
        departmentTypes: ["EMERGENCY_ROOM"],
      screens: [
        { name: "Urgent Care Triage", code: "URGENT_CARE_TRIAGE", description: "", icon: "FaCommentMedical", viewOrder: 1, navPath: "urgent-care-triage" },
        { name: "Urgent Care Department", code: "URGENT_CARE_DEPARTMENT", description: "", icon: "FaBriefcaseMedical", viewOrder: 2, navPath: "urgent-care-department-list" },
        moduleReportsScreen("URGENT_CARE"),
      ],
    },
    {
      name: "Procedures",
      description: "",
      icon: "FaSquareParking",
      viewOrder: 7,
      screens: [{
        name: "Procedure Requests List",
        code: "PROCEDURE_REQUESTS_LIST",
        description: "",
        icon: "FaClipboardUser", viewOrder: 0, navPath: "procedure-module"
      },
        moduleReportsScreen("PROCEDURE"),
      ],
    },
    {
      name: "Operation Theater",
      description: "",
      icon: "FaHeartPulse",
      viewOrder: 8,
      screens: [
        {
          name: "Operation Requests",
          code: "OPERATION_REQUESTS",
          description: "",
          icon: "FaOutdent", viewOrder: 1, navPath: "operation-module"
        },
        { name: "Recovery Room", code: "RECOVERY_ROOM", description: "", icon: "FaClover", viewOrder: 2, navPath: "recovery-module" },
        { name: "Operation Room Materials", code: "OPERATION_ROOM_MATERIALS", description: "", icon: "FaSyringe", viewOrder: 0, navPath: "operation-room-materials" },
        moduleReportsScreen("OPERATION"),

      ],
    },
    {
      name: "Laboratory",
      description: "",
      icon: "FaFlask",
      viewOrder: 9,
departmentTypes: ["LABORATORY"],
      screens: [{
        name: "Clinical Laboratory",
        code: "CLINICAL_LABORATORY",
        description: "", icon: "FaFlaskVial",
        viewOrder: 0, navPath: "lab-module",
      },
        moduleReportsScreen("LABORATORY"),
      ],
    },
    {
      name: "Radiology",
      description: "",
      icon: "FaXRay",
      viewOrder: 10,
      departmentTypes: ["RADIOLOGY"],
      screens: [{
        name: "Imaging Radiology",
        code: "IMAGING_RADIOLOGY",
        description: "",
        icon: "FaSkull", viewOrder: 0, navPath: "rad-module",
      },
        moduleReportsScreen("RADIOLOGY"),
      ],
    },
    {
      name: "Pharmacy",
      description: "",
      icon: "FaPrescriptionBottleMedical",
      viewOrder: 11,
      screens: [
        {
          name: "Internal Drug Orders",
          code: "INTERNAL_DRUG_ORDERS",
          description: "", icon: "FaPills", viewOrder: 0, navPath: "pharmacy-internal-orders"
        },
        { name: "ePrescriptions", code: "EPRESCRIPTIONS", description: "", icon: "FaPrescription", viewOrder: 1, navPath: "pharmacy-ePrescriptions" },
        { name: "Controlled Medications", code: "CONTROLLED_MEDICATIONS", description: "", icon: "FaBiohazard", viewOrder: 2, navPath: "pharmacy-controlled-medications" },
        moduleReportsScreen("PHARMACY"),
      ],
    },
    {
      name: "Inventory Management",
      description: "",
      icon: "FaBoxesPacking",
      viewOrder: 12,
      screens: [
        {
          name: "Inventory Transfer",
          code: "INVENTORY_TRANSFER",
          description: "",
          icon: "FaTrowelBricks",
          viewOrder: 1,
          navPath: "inventory-transfer",
        },
        {
          name: "Inventory Transactions",
          code: "INVENTORY_TRANSACTIONS",
          description: "",
          icon: "FaTentArrowLeftRight",
          viewOrder: 0,
          navPath: "inventory-transaction",
        },
        {
          name: "Inventory Transfer Approval",
          code: "INVENTORY_TRANSFER_APPROVAL",
          icon: "FaBatteryHalf",
          viewOrder: 2,
          navPath: "inventory-transfer-approval",
        },
        {
          name: "Department Stock",
          code: "DEPARTMENT_STOCK",
          description: "",
          icon: "FaPills",
          viewOrder: 2,
          navPath: "department-stock"
        },
        {
          name: "Products Catalog",
          code: "PRODUCTS_CATALOG",
          description: "",
          icon: "FaBoxOpen",
          viewOrder: 3,
          navPath: "product-catalog",
        },
        {
          name: "Warehouse Setup",
          code: "WAREHOUSE_SETUP",
          description: "",
          icon: "FaBox",
          viewOrder: 11,
          navPath: "warehouse-setup",
        },
        {
          name: "Warehouse Items Setup",
          code: "WAREHOUSE_ITEMS_SETUP",
          description: "",
          icon: "FaBoxArchive",
          viewOrder: 11,
          navPath: "warehouse-items-setup",
        },
        { name: "Products Setup", code: "PRODUCTS_SETUP", description: "setup for products that will be used in warehouse transactions", icon: "FaSitemap", viewOrder: 11, navPath: "inventory-management-product-setup" },


      ],
    },
    {
      name: "Inventory Management New",
      description: "",
      icon: "FaBoxesPacking",
      viewOrder: 12,
      screens: [
        {
          name: "Inventory Transfer",
          code: "INVENTORY_TRANSFER",
          description: "",
          icon: "FaTrowelBricks",
          viewOrder: 1,
          navPath: "inventory-management-transfer",
        },
        {
          name: "Inventory Transactions",
          code: "INVENTORY_TRANSACTIONS",
          description: "",
          icon: "FaTentArrowLeftRight",
          viewOrder: 0,
          navPath: "inventory-management-transaction",
        },
        {
          name: "Inventory Transfer Approval",
          code: "INVENTORY_TRANSFER_APPROVAL",
          icon: "FaBatteryHalf",
          viewOrder: 2,
          navPath: "inventory-management-transfer-approval",
        },
        {
          name: "Department Stock",
          code: "DEPARTMENT_STOCK",
          description: "",
          icon: "FaPills",
          viewOrder: 2,
          navPath: "inventory-management-department-stock"
        },
        {
          name: "Products Catalog",
          code: "PRODUCTS_CATALOG",
          description: "",
          icon: "FaBoxOpen",
          viewOrder: 3,
          navPath: "inventory-management-product-catalog",
        },
        {
          name: "Warehouse Setup",
          code: "WAREHOUSE_SETUP",
          description: "",
          icon: "FaBox",
          viewOrder: 11,
          navPath: "inventory-management-warehouse-setup",
        },
        {
          name: "Warehouse Items Setup",
          code: "WAREHOUSE_ITEMS_SETUP",
          description: "",
          icon: "FaBoxArchive",
          viewOrder: 11,
          navPath: "inventory-management-warehouse-items-setup",
        },
        { name: "Products Setup", code: "PRODUCTS_SETUP", description: "setup for products that will be used in warehouse transactions", icon: "FaSitemap", viewOrder: 11, navPath: "inventory-product-setup" },


      ],
    },
    {
      name: "Billing & Finance",
      description: "",
      icon: "FaMoneyBill1",
      viewOrder: 12,
      departmentTypes: ["REGISTRATION"],
      screens: [
        {
          name: "Ledger Account",
          code: "LEDGER_ACCOUNT",
          description: "",
          icon: "FaMobileRetro",
          viewOrder: 1,
          navPath: "billing-accounting",

        },
        {
          name: "Claims",
          code: "CLAIMS",
          description: "Insurance claims generated from finalized invoices",
          icon: "FaFileInvoiceDollar",
          viewOrder: 2,
          navPath: "billing-claims",
        },
        {
          name: "Insurance Receivables",
          code: "INSURANCE_RECEIVABLES",
          description: "Insurance payer receivables and claim payment progress",
          icon: "FaMoneyBillTrendUp",
          viewOrder: 3,
          navPath: "insurance-receivables",
        },
        {
          name: "Patients List",
          code: "PATIENTS_LIST",
          description: "",
          icon: "FaMoneyBill",
          viewOrder: 0,
          navPath: "patients-list",
        },
        {
          name: "Price Lists",
          code: "PRICE_LISTS",
          description: "",
          icon: "FaMoneyBill",
          viewOrder: 0,
          navPath: "price-list",
        },
        moduleReportsScreen("BILLING"),
      ],
    },
    {
      name: "Purchasing",
      description: "",
      icon: "FaMobileRetro",
      viewOrder: 13,
      screens: [
        { name: "Supplier Management", code: "SUPPLIER_MANAGEMENT", description: "", icon: "FaBriefcase", viewOrder: 3, navPath: "" },
        { name: "Quotation Management", code: "QUOTATION_MANAGEMENT", description: "", icon: "FaPenClip", viewOrder: 4, navPath: "" },
        { name: "Payment Tracking", code: "PAYMENT_TRACKING", description: "", icon: "FaCoins", viewOrder: 7, navPath: "" },
        { name: "List of Requisition", code: "LIST_OF_REQUISITION", description: "", icon: "FaMoneyBills", viewOrder: 5, navPath: "list-of-requisition" },
        { name: "Purchase Return", code: "PURCHASE_RETURN", description: "", icon: "FaArrowLeft", viewOrder: 8, navPath: "" },
        { name: "Purchase Requisition", code: "PURCHASE_REQUISITION", description: "", icon: "FaRegPaperPlane", viewOrder: 0, navPath: "purchasing-requisition" },
        { name: "Requisition Approval", code: "REQUISITION_APPROVAL", description: "", icon: "FaRegThumbsUp", viewOrder: 1, navPath: "" },
        { name: "Purchase Orders", code: "PURCHASE_ORDERS", description: "", icon: "FaCubes", viewOrder: 2, navPath: "" },
        { name: "Goods Receipt Note", code: "GOODS_RECEIPT_NOTE", description: "", icon: "FaBoxTissue", viewOrder: 6, navPath: "" },

      ],
    },
    {
      name: "Waseel Integration",
      description: null,
      icon: "FaRegIdBadge",
      viewOrder: 2,
      screens: [
        { name: "Pre Authorization Requests", code: "WASEEL_PRE_AUTHORIZATION_REQUESTS", description: "", icon: "FaFilePen", viewOrder: 1, navPath: "waseel-pre-authorization-requests" },
        { name: "Eligibility Requests", code: "WASEEL_ELIGIBILITY_REQUESTS", description: "", icon: "FaFilePen", viewOrder: 2, navPath: "insurance-eligibility-requests" },
        { name: "Claims", code: "CLAIMS", description: "Waseel insurance claim submissions", icon: "FaFileInvoiceDollar", viewOrder: 3, navPath: "billing-claims" },
      ],
    },

{
 name:"Point of Sale",
 description: null,
      icon: "FaCashRegister",
      viewOrder: 2,
      screens: [
       { name: "Check-In", code: "POINT_OF_SALE_CHECK_IN", description: "", icon: "FaSignInAlt", viewOrder: 3, navPath: "pos-check-in" },
        { name: "Configuration", code: "POINT_OF_SALE_CONFIGRATION", description: "", icon: "FaCogs", viewOrder: 3, navPath: "pos-configration" },
        { name: "Webhook Logs", code: "POINT_OF_SALE_WEBHOOK_LOGS", description: "", icon: "FaClockRotateLeft", viewOrder: 4, navPath: "pos-webhook-logs" },

      ]

}
  ];
