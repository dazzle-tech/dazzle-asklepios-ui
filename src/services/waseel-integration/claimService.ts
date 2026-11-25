import { createApi } from '@reduxjs/toolkit/query/react';
import { BaseQuery, onQueryStarted } from '../../newApi';
import { parseLinkHeader } from '@/utils/paginationHelper';
import type {
  ClaimAccountSettlementRequest,
  ClaimAccountSettlementResponse,
  ClaimEncounterCareResponse,
  ClaimItemDecisionDetailResponse,
  ClaimWaseelResponseLogResponse,
  ClaimBatchSubmitResponse,
  ClaimSubmissionResponse,
  ClaimTrackingResponse,
  PendingClaimInvoiceResponse,
  WaseelClaimStatusOption,
  WaseelClaimUploadResponse,
  ZatcaClaimInvoiceResponse,
  ZatcaSubmissionResponse
} from '@/types/model-types-new';

export type { ClaimTrackingResponse, ClaimSubmissionResponse, WaseelClaimUploadResponse, PendingClaimInvoiceResponse, ClaimBatchSubmitResponse, ClaimAccountSettlementResponse };

type PagedParams = {
  page: number;
  size: number;
  sort?: string;
  timestamp?: number;
};

export type ClaimTrackingQuery = PagedParams & {
  status?: string | null;
  claimType?: string | null;
  claimSubType?: string | null;
  claimReference?: string | null;
  provClaimNo?: string | null;
  uploadName?: string | null;
  preAuthRefNo?: string | null;
  encounterId?: string | null;
  patientId?: string | null;
  encounterNumber?: string | null;
  medicalRecordNumber?: string | null;
  encounterDateFrom?: string | null;
  encounterDateTo?: string | null;
  payorId?: number | null;
  payerNphiesId?: string | null;
  waseelStatus?: string | null;
  latestPerEncounter?: boolean;
};

export type ClaimTrackingSyncResponse = {
  checked: number;
  updated: number;
};

/** Only filled filters are sent, so an empty field never narrows the search. */
const filledParams = (filters: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value != null && String(value).trim() !== '')
  );

type PagedResult<T> = {
  data: T[];
  totalCount: number;
  links?: ReturnType<typeof parseLinkHeader>;
};

const mapPaged = <T,>(
  response: any,
  meta: { response?: { headers?: Headers } }
): PagedResult<T> => {
  const headers = meta?.response?.headers;

  const rows: T[] = Array.isArray(response) ? response : response?.content ?? [];

  const headerRaw = headers?.get('X-Total-Count');
  const headerCount =
    headerRaw == null || headerRaw.trim() === '' ? Number.NaN : Number(headerRaw);
  const bodyCount = Number(response?.totalElements);
  const totalCount = Number.isFinite(bodyCount)
    ? bodyCount
    : Number.isFinite(headerCount)
      ? headerCount
      : rows.length;

  return {
    data: rows,
    totalCount,
    links: parseLinkHeader(headers?.get('Link'))
  };
};

export const claimApi = createApi({
  reducerPath: 'claimApi',
  baseQuery: BaseQuery,
  tagTypes: ['ClaimTracking', 'ClaimAccountSettlement', 'ZatcaInvoice'],

  endpoints: builder => ({
    getClaimTracking: builder.query<PagedResult<ClaimTrackingResponse>, ClaimTrackingQuery>({
      query: ({ page, size, sort = 'id,desc', timestamp: _timestamp, ...filters }) => ({
        url: '/api/patient/internal/waseel/claims/tracking',
        method: 'GET',
        params: {
          page,
          size,
          sort,
          ...filledParams(filters)
        }
      }),
      transformResponse: mapPaged<ClaimTrackingResponse>,
      providesTags: ['ClaimTracking']
    }),

    /** Refreshes the open claims of a registry search from Waseel; the status filter is not sent. */
    syncClaimTracking: builder.mutation<
      ClaimTrackingSyncResponse,
      Omit<
        ClaimTrackingQuery,
        'page' | 'size' | 'sort' | 'timestamp' | 'status' | 'waseelStatus' | 'latestPerEncounter'
      >
    >({
      query: filters => ({
        url: '/api/patient/internal/waseel/claims/tracking/sync',
        method: 'POST',
        params: filledParams(filters)
      }),
      invalidatesTags: ['ClaimTracking']
    }),

    getClaimTrackingById: builder.query<ClaimTrackingResponse, number>({
      query: id => ({
        url: `/api/patient/internal/waseel/claims/tracking/${id}`,
        method: 'GET'
      }),
      providesTags: (_res, _err, id) => [{ type: 'ClaimTracking', id }]
    }),

    getClaimByInvoice: builder.query<ClaimTrackingResponse | null, number>({
      query: financialDocumentId => ({
        url: `/api/patient/internal/waseel/invoices/${financialDocumentId}/claim`,
        method: 'GET'
      }),
      providesTags: (_res, _err, financialDocumentId) => [
        { type: 'ClaimTracking', id: `invoice-${financialDocumentId}` }
      ]
    }),

    getClaimsByEncounter: builder.query<ClaimSubmissionResponse[], number>({
      query: encounterId => ({
        url: `/api/patient/internal/waseel/encounters/${encounterId}/claims`,
        method: 'GET'
      }),
      providesTags: ['ClaimTracking']
    }),

    submitClaimForInvoice: builder.mutation<
      ClaimSubmissionResponse,
      {
        financialDocumentId: number;
        claimType?: string | null;
        claimSubType?: string | null;
      }
    >({
      query: ({ financialDocumentId, claimType, claimSubType }) => ({
        url: `/api/patient/internal/waseel/invoices/${financialDocumentId}/claims/submit`,
        method: 'POST',
        params: {
          ...(claimType ? { claimType } : {}),
          ...(claimSubType ? { claimSubType } : {})
        }
      }),
      invalidatesTags: (_res, _err, { financialDocumentId }) => [
        'ClaimTracking',
        { type: 'ClaimTracking', id: `invoice-${financialDocumentId}` }
      ],
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      }
    }),

    getClaimUploadSummary: builder.query<WaseelClaimUploadResponse, number>({
      query: uploadId => ({
        url: `/api/patient/internal/waseel/claims/uploads/${uploadId}`,
        method: 'GET'
      })
    }),

    refreshClaimUploadSummary: builder.mutation<WaseelClaimUploadResponse, number>({
      query: uploadId => ({
        url: `/api/patient/internal/waseel/claims/uploads/${uploadId}`,
        method: 'GET'
      }),
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      }
    }),

    refreshClaimStatus: builder.mutation<ClaimTrackingResponse, number>({
      query: id => ({
        url: `/api/patient/internal/waseel/claims/tracking/${id}/refresh`,
        method: 'POST'
      }),
      invalidatesTags: (_res, _err, id) => [
        'ClaimTracking',
        { type: 'ClaimTracking', id }
      ],
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      }
    }),

    /** Waseel statuses for the registry filter, as Waseel writes them. */
    getWaseelClaimStatuses: builder.query<WaseelClaimStatusOption[], void>({
      query: () => ({
        url: '/api/patient/internal/waseel/claims/waseel-statuses',
        method: 'GET'
      })
    }),

    /** The clinic and doctor of the claimed visit. */
    getClaimEncounterCare: builder.query<ClaimEncounterCareResponse, number>({
      query: id => ({
        url: `/api/patient/internal/waseel/claims/tracking/${id}/encounter-care`,
        method: 'GET'
      })
    }),

    /** Waseel responses that changed the claim's decision, newest first. */
    getClaimWaseelResponses: builder.query<ClaimWaseelResponseLogResponse[], number>({
      query: id => ({
        url: `/api/patient/internal/waseel/claims/tracking/${id}/waseel-responses`,
        method: 'GET'
      }),
      providesTags: ['ClaimTracking']
    }),

    getClaimAccountSettlement: builder.query<ClaimAccountSettlementResponse, number>({
      query: id => ({
        url: `/api/patient/internal/waseel/claims/tracking/${id}/account-settlement`,
        method: 'GET'
      }),
      providesTags: (_res, _err, id) => [{ type: 'ClaimAccountSettlement', id }]
    }),

    /** How one claim item settles: invoice line, payer adjudication, the steps between them, Waseel's item JSON. */
    getClaimItemDecisionDetail: builder.query<
      ClaimItemDecisionDetailResponse,
      { claimId: number; claimItemId: number }
    >({
      query: ({ claimId, claimItemId }) => ({
        url: `/api/patient/internal/waseel/claims/tracking/${claimId}/account-settlement/items/${claimItemId}`,
        method: 'GET'
      }),
      providesTags: (_res, _err, { claimId }) => [{ type: 'ClaimAccountSettlement', id: claimId }]
    }),

    /** Takes the approved amount off the insurance balance and moves the unapproved part to the patient. */
    settleClaimAccount: builder.mutation<
      ClaimAccountSettlementResponse,
      { id: number } & ClaimAccountSettlementRequest
    >({
      query: ({ id, ...body }) => ({
        url: `/api/patient/internal/waseel/claims/tracking/${id}/account-settlement`,
        method: 'POST',
        body
      }),
      invalidatesTags: (_res, _err, { id }) => [
        'ClaimTracking',
        { type: 'ClaimAccountSettlement', id }
      ],
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      }
    }),

    /** The settled claim invoice as it would be sent to ZATCA, and the latest attempt. */
    getClaimZatcaInvoice: builder.query<ZatcaClaimInvoiceResponse, number>({
      query: id => ({
        url: `/api/patient/internal/zatca/claims/${id}/invoice`,
        method: 'GET'
      }),
      providesTags: (_res, _err, id) => [{ type: 'ZatcaInvoice', id }]
    }),

    sendClaimZatcaInvoice: builder.mutation<ZatcaSubmissionResponse, number>({
      query: id => ({
        url: `/api/patient/internal/zatca/claims/${id}/invoice`,
        method: 'POST'
      }),
      invalidatesTags: (_res, _err, id) => ['ClaimTracking', { type: 'ZatcaInvoice', id }],
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      }
    }),

    getPendingClaimInvoices: builder.query<
      PagedResult<PendingClaimInvoiceResponse>,
      {
        payorId?: number | null;
        payerNphiesId?: string | null;
        fromDate?: string | null;
        toDate?: string | null;
        claimType?: string | null;
        claimSubType?: string | null;
        encounterDateFrom?: string | null;
        encounterDateTo?: string | null;
        medicalRecordNumber?: string | null;
        encounterNumber?: string | null;
        page: number;
        size: number;
      }
    >({
      query: ({
        payorId,
        payerNphiesId,
        fromDate,
        toDate,
        claimType,
        claimSubType,
        encounterDateFrom,
        encounterDateTo,
        medicalRecordNumber,
        encounterNumber,
        page,
        size
      }) => ({
        url: '/api/patient/internal/waseel/claims/pending-invoices',
        method: 'GET',
        params: {
          ...(payorId != null ? { payorId } : {}),
          ...(payerNphiesId ? { payerNphiesId } : {}),
          ...(fromDate ? { fromDate } : {}),
          ...(toDate ? { toDate } : {}),
          ...(claimType ? { claimType } : {}),
          ...(claimSubType ? { claimSubType } : {}),
          ...(encounterDateFrom ? { encounterDateFrom } : {}),
          ...(encounterDateTo ? { encounterDateTo } : {}),
          ...(medicalRecordNumber?.trim()
            ? { medicalRecordNumber: medicalRecordNumber.trim() }
            : {}),
          ...(encounterNumber?.trim()
            ? { encounterNumber: encounterNumber.trim() }
            : {}),
          page,
          size
        }
      }),
      transformResponse: mapPaged<PendingClaimInvoiceResponse>,
      providesTags: ['ClaimTracking']
    }),

    submitClaimBatch: builder.mutation<
      ClaimBatchSubmitResponse,
      {
        financialDocumentIds: number[];
        claimType: string;
        claimSubType: string;
      }
    >({
      query: body => ({
        url: '/api/patient/internal/waseel/claims/submit-batch',
        method: 'POST',
        body
      }),
      invalidatesTags: ['ClaimTracking'],
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      }
    }),

    returnClaimsForResubmit: builder.mutation<
      { returnedCount: number; skippedCount: number },
      { claimIds: number[] }
    >({
      query: body => ({
        url: '/api/patient/internal/waseel/claims/return-for-resubmit',
        method: 'POST',
        body
      }),
      invalidatesTags: ['ClaimTracking'],
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      }
    })
  })
});

export const {
  useGetClaimTrackingQuery,
  useLazyGetClaimTrackingQuery,
  useSyncClaimTrackingMutation,
  useGetClaimTrackingByIdQuery,
  useLazyGetClaimTrackingByIdQuery,
  useGetClaimByInvoiceQuery,
  useGetClaimsByEncounterQuery,
  useSubmitClaimForInvoiceMutation,
  useLazyGetClaimUploadSummaryQuery,
  useRefreshClaimUploadSummaryMutation,
  useRefreshClaimStatusMutation,
  useGetClaimWaseelResponsesQuery,
  useGetClaimEncounterCareQuery,
  useGetWaseelClaimStatusesQuery,
  useGetClaimAccountSettlementQuery,
  useGetClaimItemDecisionDetailQuery,
  useSettleClaimAccountMutation,
  useGetClaimZatcaInvoiceQuery,
  useSendClaimZatcaInvoiceMutation,
  useGetPendingClaimInvoicesQuery,
  useSubmitClaimBatchMutation,
  useReturnClaimsForResubmitMutation
} = claimApi;
