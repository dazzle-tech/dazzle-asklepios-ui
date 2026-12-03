export type Filters = {
  payerNphiesId: string | null;
  encounterDateRange: [Date, Date] | null;
  status: string | null;
  waseelStatus: string | null;
  encounterNumber: string | null;
  medicalRecordNumber: string | null;
  claimType: string | null;
  claimSubType: string | null;
  claimReference: string | null;
  provClaimNo: string | null;
  uploadName: string | null;
  preAuthRefNo: string | null;
};

const currentMonthToToday = (): [Date, Date] => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return [new Date(today.getFullYear(), today.getMonth(), 1), today];
};

/** Registry defaults: accepted claims for encounters of this month. The payor is chosen by the user. */
export const createInitialFilters = (): Filters => ({
  payerNphiesId: null,
  encounterDateRange: currentMonthToToday(),
  status: 'ACCEPTED',
  waseelStatus: null,
  encounterNumber: null,
  medicalRecordNumber: null,
  claimType: null,
  claimSubType: null,
  claimReference: null,
  provClaimNo: null,
  uploadName: null,
  preAuthRefNo: null
});

/** Encounter number and patient MRN typed in a filter bar. */
export type PatientSearch = {
  encounterNumber: string | null;
  medicalRecordNumber: string | null;
};

export const EMPTY_PATIENT_SEARCH: PatientSearch = { encounterNumber: null, medicalRecordNumber: null };

/** Filters chosen from the "Filter By" list. Payor, date, status, encounter and MRN are always shown. */
export type ExtraFilterKey =
  | 'claimType'
  | 'claimSubType'
  | 'claimReference'
  | 'provClaimNo'
  | 'uploadName'
  | 'preAuthRefNo';

export type FilterOption = {
  label: string;
  value: ExtraFilterKey;
  type: 'text' | 'select';
  data?: { label: string; value: string }[];
};

export const CLAIM_STATUS_OPTIONS = [
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Submitting', value: 'SUBMITTING' },
  { label: 'Submitted', value: 'SUBMITTED' },
  { label: 'Accepted', value: 'ACCEPTED' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Failed', value: 'FAILED' }
];

export const SETTLEMENT_STATUS_OPTIONS = [
  { label: 'Ready for submission', value: 'READY_FOR_SUBMISSION' },
  { label: 'Partially submitted', value: 'PARTIALLY_SUBMITTED' },
  { label: 'Invoices successfully submitted', value: 'INVOICES_SUCCESSFULLY_SUBMITTED' },
  { label: 'Requires action', value: 'REQUIRES_ACTION' }
];

export const WASEEL_CLAIM_TYPE_OPTIONS = [
  { label: 'Professional', value: 'PROFESSIONAL' },
  { label: 'Dental', value: 'DENTAL' },
  { label: 'Pharmacy', value: 'PHARMACY' }
];

export const WASEEL_CLAIM_SUB_TYPE_OPTIONS = [
  { label: 'Outpatient', value: 'OUTPATIENT' },
  { label: 'Emergency', value: 'EMERGENCY' }
];

/** Statement of account for every claim type; the server gets no claim type for it. */
export const ALL_CLAIM_TYPES = 'ALL';

export const STATEMENT_CLAIM_TYPE_OPTIONS = [
  { label: 'All', value: ALL_CLAIM_TYPES },
  ...WASEEL_CLAIM_TYPE_OPTIONS
];

export const toClaimTypeParam = (claimType?: string | null) =>
  claimType === ALL_CLAIM_TYPES ? null : claimType ?? null;

export const isProfessionalClaimType = (claimType?: string | null) =>
  String(claimType ?? '').toUpperCase() === 'PROFESSIONAL';

export const subTypeOptionsForClaimType = (claimType?: string | null) =>
  isProfessionalClaimType(claimType)
    ? WASEEL_CLAIM_SUB_TYPE_OPTIONS
    : WASEEL_CLAIM_SUB_TYPE_OPTIONS.filter(option => option.value === 'OUTPATIENT');

export const filterOptions: FilterOption[] = [
  { label: 'Type', value: 'claimType', type: 'select', data: WASEEL_CLAIM_TYPE_OPTIONS },
  { label: 'Sub Type', value: 'claimSubType', type: 'select', data: WASEEL_CLAIM_SUB_TYPE_OPTIONS },
  { label: 'Claim Reference', value: 'claimReference', type: 'text' },
  { label: 'Provider Claim No', value: 'provClaimNo', type: 'text' },
  { label: 'Upload Name', value: 'uploadName', type: 'text' },
  { label: 'Pre-Auth Ref No', value: 'preAuthRefNo', type: 'text' }
];

export type ClaimRowHandlers = {
  onPreview: (row: import('@/types/model-types-new').ClaimTrackingResponse) => void;
  onRefreshFromWaseel: (row: import('@/types/model-types-new').ClaimTrackingResponse) => void;
  onShowLog: (row: import('@/types/model-types-new').ClaimTrackingResponse) => void;
  onSettleAccount: (row: import('@/types/model-types-new').ClaimTrackingResponse) => void;
  onViewZatcaInvoice: (row: import('@/types/model-types-new').ClaimTrackingResponse) => void;
  onSendToZatca: (row: import('@/types/model-types-new').ClaimTrackingResponse) => void;
  onPrintInvoice: (row: import('@/types/model-types-new').ClaimTrackingResponse) => void;
};
