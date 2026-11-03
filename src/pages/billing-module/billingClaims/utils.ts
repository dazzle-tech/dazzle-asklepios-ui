import type { ClaimTrackingQuery } from '@/services/waseel-integration/claimService';
import type { ClaimTrackingItemResponse, ClaimTrackingResponse } from '@/types/model-types-new';
import type { ExtraFilterKey, Filters } from './types';

export type ClaimTrackingFilterParams = Omit<ClaimTrackingQuery, 'page' | 'size' | 'sort' | 'timestamp'>;

export const toStartOfDayIso = (date?: Date | null) => {
  if (!date) return null;
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  return start.toISOString();
};

/** Start of the day after {@code date}, used as an exclusive upper bound. */
export const toExclusiveEndIso = (date?: Date | null) => {
  if (!date) return null;
  const end = new Date(date);
  end.setHours(0, 0, 0, 0);
  end.setDate(end.getDate() + 1);
  return end.toISOString();
};

const trimmed = (value?: string | null) => {
  const text = String(value ?? '').trim();
  return text || null;
};

export type PayorOption = { nphiesId: string; label: string };

export const formatPayorOptionLabel = (nameEn?: string | null, nphiesId?: string | null) => {
  const name = nameEn?.trim();
  const code = nphiesId?.trim();
  if (name && code) {
    return `${name} (${code})`;
  }
  return name || code || '-';
};

/** Local payor id for a NPHIES payer, so claims stored under either id are found. */
export const resolveLocalPayorId = (
  nphiesId: string,
  localPayors?: Array<{ id?: number | null; nphiesId?: string | null }> | null
) => {
  const normalized = nphiesId.trim().toLowerCase();
  const match = (localPayors ?? []).find(
    payor => String(payor?.nphiesId ?? '').trim().toLowerCase() === normalized
  );
  return match?.id != null ? Number(match.id) : null;
};

/** Builds the registry search from the always-visible filters plus the one picked in "Filter By". */
export const toClaimTrackingFilterParams = (
  filters: Filters,
  selectedFilter: ExtraFilterKey | null,
  payorId: number | null
): ClaimTrackingFilterParams => {
  const params: ClaimTrackingFilterParams = {
    payerNphiesId: trimmed(filters.payerNphiesId),
    payorId,
    submittedFrom: toStartOfDayIso(filters.submittedRange?.[0]),
    submittedTo: toExclusiveEndIso(filters.submittedRange?.[1]),
    status: filters.status,
    waseelStatus: filters.waseelStatus,
    encounterNumber: trimmed(filters.encounterNumber),
    medicalRecordNumber: trimmed(filters.medicalRecordNumber)
  };
  if (selectedFilter) {
    params[selectedFilter] = trimmed(filters[selectedFilter]);
  }
  return params;
};

/** Colour of a Waseel payer decision, from the same palette as the claim status. */
export const getWaseelStatusColor = (status?: string | null) => {
  switch (String(status ?? '').toUpperCase()) {
    case 'APPROVED':
      return getStatusColor('ACCEPTED');
    case 'REJECTED':
    case 'ERROR':
      return getStatusColor('REJECTED');
    case 'PENDED':
    case 'QUEUED':
      return getStatusColor('SUBMITTING');
    default:
      return getStatusColor(null);
  }
};

export const getStatusColor = (status?: string | null) => {
  const normalized = String(status ?? '').toUpperCase();

  if (normalized === 'ACCEPTED' || normalized === 'SUBMITTED') return '#16a34a';
  if (normalized === 'REJECTED' || normalized === 'FAILED') return '#dc2626';
  if (normalized === 'SUBMITTING' || normalized === 'DRAFT') return '#d97706';

  return '#2563eb';
};

/** Statement membership uses the same palette as claim statuses. */
export const getMembershipStatusColor = (status?: string | null) => {
  const normalized = String(status ?? '').toUpperCase();
  if (normalized === 'ACTIVE') return getStatusColor('ACCEPTED');
  if (normalized === 'RELEASED') return getStatusColor('REJECTED');
  return getStatusColor(null);
};

/** Full name from the patient basic info, '-' when nothing is known. */
export const formatPatientName = (patient?: any) =>
  [patient?.firstName, patient?.secondName, patient?.thirdName, patient?.lastName]
    .map(part => String(part ?? '').trim())
    .filter(Boolean)
    .join(' ') || '-';

export const formatMoney = (value: unknown) => {
  if (value == null || value === '') return '-';
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

export const getClaimItems = (row: ClaimTrackingResponse): ClaimTrackingItemResponse[] =>
  Array.isArray(row.items) ? row.items : [];

const RETURNABLE_CLAIM_STATUSES = new Set(['SUBMITTING', 'SUBMITTED', 'ACCEPTED']);

export const canReturnClaimForResubmit = (row: ClaimTrackingResponse) =>
  row.id != null && RETURNABLE_CLAIM_STATUSES.has(String(row.status ?? '').toUpperCase());

const contains = (value: unknown, search: unknown) =>
  String(value ?? '')
    .toLowerCase()
    .includes(String(search ?? '').toLowerCase());

export const filterClaimRows = (
  rows: ClaimTrackingResponse[],
  filters: Filters
): ClaimTrackingResponse[] => {
  return rows.filter(row => {
    if (filters.status && String(row.status ?? '').toUpperCase() !== filters.status.toUpperCase()) {
      return false;
    }
    if (filters.claimType && String(row.claimType ?? '').toUpperCase() !== filters.claimType.toUpperCase()) {
      return false;
    }
    if (
      filters.claimSubType &&
      String(row.claimSubType ?? '').toUpperCase() !== filters.claimSubType.toUpperCase()
    ) {
      return false;
    }
    if (filters.claimReference && !contains(row.claimReference, filters.claimReference)) {
      return false;
    }
    if (filters.provClaimNo && !contains(row.provClaimNo, filters.provClaimNo)) {
      return false;
    }
    if (filters.uploadName && !contains(row.uploadName, filters.uploadName)) {
      return false;
    }
    if (filters.preAuthRefNo && !contains(row.preAuthRefNo, filters.preAuthRefNo)) {
      return false;
    }
    return true;
  });
};
