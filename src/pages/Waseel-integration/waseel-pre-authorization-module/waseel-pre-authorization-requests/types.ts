import type {
  LocalPreAuthorizationDecision,
  PreAuthorizationTrackingResponse
} from '@/types/model-types-new';

export type Filters = {
  preAuthId: string;
  approvalNumber: string;
  encounterId: string;
  patientId: string;
  patientInsuranceId: string;
  status: string | null;
  outcome: string | null;
  requestDateFrom: string | null;
  requestDateTo: string | null;
};

export const initialFilters: Filters = {
  preAuthId: '',
  approvalNumber: '',
  encounterId: '',
  patientId: '',
  patientInsuranceId: '',
  status: null,
  outcome: null,
  requestDateFrom: null,
  requestDateTo: null
};

/** Outcomes Waseel returns for a pre-authorization (submit, search and communication responses). */
export const outcomeOptions = [
  { label: 'Queued', value: 'Queued' },
  { label: 'Pended', value: 'Pended' },
  { label: 'Processing Complete', value: 'Processing Complete' },
  { label: 'Error', value: 'Error' }
];

/** The status filter reads its options from the PreAuthorizationRequestStatus enum. */
export const STATUS_FILTER = 'status';

export type FilterOption = {
  label: string;
  value: keyof Filters | string;
  type: 'text' | 'select' | 'date';
  data?: { label: string; value: string }[];
};

export const filterOptions: FilterOption[] = [
  { label: 'Approval Number', value: 'approvalNumber', type: 'text' },
  { label: 'Status', value: STATUS_FILTER, type: 'select' },
  { label: 'Outcome', value: 'outcome', type: 'select', data: outcomeOptions },
  { label: 'Request Date From', value: 'requestDateFrom', type: 'date' },
  { label: 'Request Date To', value: 'requestDateTo', type: 'date' }
];

export type PreAuthorizationRowHandlers = {
  onView: (row: PreAuthorizationTrackingResponse) => void;
  onRefreshFromWaseel: (row: PreAuthorizationTrackingResponse) => void;
  onResubmit: (row: PreAuthorizationTrackingResponse) => void;
  onCommunication: (row: PreAuthorizationTrackingResponse) => void;
  onViewCommunications: (row: PreAuthorizationTrackingResponse) => void;
  onCancel: (row: PreAuthorizationTrackingResponse) => void;
  onDecide: (row: PreAuthorizationTrackingResponse, decision: LocalPreAuthorizationDecision) => void;
};
