import { createApi } from '@reduxjs/toolkit/query/react';
import { BaseQuery, onQueryStarted } from '../../newApi';
import { claimApi } from '@/services/waseel-integration/claimService';
import type {
  ClaimSettlementGroupDetail,
  ClaimSettlementGroupSummary,
  ClaimSettlementLogEntry,
  ClaimSettlementRowResponse,
  ClaimSettlementSubmitResult,
  PendingClaimInvoiceResponse
} from '@/types/model-types-new';

export type { ClaimSettlementRowResponse };

export type ClaimSettlementSearchParams = {
  payerNphiesId?: string | null;
  encounterType?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
  settlementNo?: string | null;
  page?: number;
  size?: number;
  sort?: string;
};

export type SettlementNumberParams = Pick<
  ClaimSettlementSearchParams,
  'payerNphiesId' | 'encounterType' | 'fromDate' | 'toDate'
>;

export type ClaimSettlementPage = {
  content: ClaimSettlementRowResponse[];
  totalElements: number;
};
export interface SettlementReportCriteriaDTO {
  insuranceCompanyId?: number | null;
  settlementDateFrom?: string | null;
  settlementDateTo?: string | null;
  encounterType?: string | null;
  insuranceCompanyName:string|null;
}

export interface SettlementReportRowDTO {
  patientName?: string | null;
  patientId?: string | null;

  invoiceNumber?: string | null;
  visitNumber?: string | null;
  visitType?: string | null;

  settlementNumber?: string | null;
  settlementDate?: string | null;

  insuranceCompany?: string | null;

  claimNumber?: string | null;
  claimDate?: string | null;

  billedAmount?: number | null;
  approvedAmount?: number | null;
  rejectedAmount?: number | null;

  patientShare?: number | null;
  insuranceAmount?: number | null;

  paidAmount?: number | null;
  outstandingAmount?: number | null;

  settlementStatus?: string | null;
}

export interface SettlementReportRequestDTO {
  criteria: SettlementReportCriteriaDTO;
  rows: SettlementReportRowDTO[];
}

export type EligibleSettlementInvoiceQuery = {
  payorId?: number | null;
  payerNphiesId?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
  encounterDateFrom?: string | null;
  encounterDateTo?: string | null;
  claimType?: string | null;
  claimSubType?: string | null;
  medicalRecordNumber?: string | null;
  encounterNumber?: string | null;
  page: number;
  size: number;
};

export type SettlementGroupQuery = {
  payorId?: number | null;
  payerNphiesId?: string | null;
  settlementNo?: string | null;
  status?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
  submittableOnly?: boolean;
  page?: number;
  size?: number;
  sort?: string;
};

export type SettlementInvoicePage = {
  content: PendingClaimInvoiceResponse[];
  totalElements: number;
};

export type SettlementGroupPage = {
  content: ClaimSettlementGroupSummary[];
  totalElements: number;
};

export type CreateSettlementGroupRequest = {
  financialDocumentIds: number[];
  /** Empty means every claim type: one statement line per invoice and claim type. */
  claimType?: string | null;
  /** Empty means every sub type of the claim type. */
  claimSubType?: string | null;
};

const definedParams = (params: object) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value != null && String(value).trim() !== '')
  );

const readPage = <T,>(response: unknown): { content: T[]; totalElements: number } => {
  if (Array.isArray(response)) {
    return { content: response as T[], totalElements: response.length };
  }

  const body = response as {
    content?: T[];
    totalElements?: number;
    data?: { content?: T[]; totalElements?: number } | T[];
  };

  if (Array.isArray(body?.content)) {
    return {
      content: body.content,
      totalElements: Number(body.totalElements ?? body.content.length)
    };
  }

  if (body?.data && !Array.isArray(body.data) && Array.isArray(body.data.content)) {
    return {
      content: body.data.content,
      totalElements: Number(body.data.totalElements ?? body.data.content.length)
    };
  }

  if (Array.isArray(body?.data)) {
    return { content: body.data, totalElements: body.data.length };
  }

  return { content: [], totalElements: 0 };
};
export const claimSettlementApi = createApi({
  reducerPath: 'claimSettlementApi',
  baseQuery: BaseQuery,
  tagTypes: ['ClaimSettlements'],

  endpoints: builder => ({
    getClaimSettlements: builder.query<ClaimSettlementPage, ClaimSettlementSearchParams | void>({
      query: params => ({
        url: '/api/patient/billing/claim-settlements',
        method: 'GET',
        params: {
          payerNphiesId: params?.payerNphiesId || undefined,
          encounterType: params?.encounterType || undefined,
          fromDate: params?.fromDate || undefined,
          toDate: params?.toDate || undefined,
          settlementNo: params?.settlementNo || undefined,
          page: params?.page ?? 0,
          size: params?.size ?? 10,
          sort: params?.sort ?? 'id,desc'
        }
      }),
      transformResponse: (response: any): ClaimSettlementPage => {
        if (Array.isArray(response)) {
          return { content: response, totalElements: response.length };
        }

        if (Array.isArray(response?.content)) {
          return {
            content: response.content,
            totalElements: Number(response.totalElements ?? response.content.length)
          };
        }

        if (Array.isArray(response?.data?.content)) {
          return {
            content: response.data.content,
            totalElements: Number(
              response.data.totalElements ?? response.data.content.length
            )
          };
        }

        if (Array.isArray(response?.data)) {
          return {
            content: response.data,
            totalElements: response.data.length
          };
        }

        return { content: [], totalElements: 0 };
      },
      providesTags: ['ClaimSettlements']
    }),

    getSettlementNumbers: builder.query<string[], SettlementNumberParams | void>({
      query: params => ({
        url: '/api/patient/billing/claim-settlements/numbers',
        method: 'GET',
        params: {
          payerNphiesId: params?.payerNphiesId || undefined,
          encounterType: params?.encounterType || undefined,
          fromDate: params?.fromDate || undefined,
          toDate: params?.toDate || undefined
        }
      }),
      transformResponse: (response: unknown): string[] => {
        const body = Array.isArray(response)
          ? response
          : Array.isArray((response as { data?: unknown })?.data)
            ? (response as { data: unknown[] }).data
            : [];

        return body.filter((value): value is string => typeof value === 'string' && value.trim().length > 0);
      },
      providesTags: ['ClaimSettlements']
    }),

    getEligibleSettlementInvoices: builder.query<
      SettlementInvoicePage,
      EligibleSettlementInvoiceQuery
    >({
      query: params => ({
        url: '/api/patient/billing/claim-settlements/eligible-invoices',
        method: 'GET',
        params: definedParams({
          payorId: params.payorId,
          payerNphiesId: params.payerNphiesId,
          fromDate: params.fromDate,
          toDate: params.toDate,
          encounterDateFrom: params.encounterDateFrom,
          encounterDateTo: params.encounterDateTo,
          claimType: params.claimType,
          claimSubType: params.claimSubType,
          medicalRecordNumber: params.medicalRecordNumber,
          encounterNumber: params.encounterNumber,
          page: params.page,
          size: params.size,
          sort: 'id,desc'
        })
      }),
      transformResponse: (response: unknown) => readPage<PendingClaimInvoiceResponse>(response),
      providesTags: ['ClaimSettlements']
    }),

    createSettlementGroup: builder.mutation<
      ClaimSettlementGroupDetail,
      CreateSettlementGroupRequest
    >({
      query: body => ({
        url: '/api/patient/billing/claim-settlements/groups',
        method: 'POST',
        body
      }),
      invalidatesTags: ['ClaimSettlements'],
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      }
    }),

    getSettlementGroups: builder.query<SettlementGroupPage, SettlementGroupQuery>({
      query: params => ({
        url: '/api/patient/billing/claim-settlements/groups',
        method: 'GET',
        params: definedParams({
          payorId: params.payorId,
          payerNphiesId: params.payerNphiesId,
          settlementNo: params.settlementNo,
          status: params.status,
          fromDate: params.fromDate,
          toDate: params.toDate,
          submittableOnly: params.submittableOnly,
          page: params.page ?? 0,
          size: params.size ?? 10,
          sort: params.sort ?? 'createdDate,desc'
        })
      }),
      transformResponse: (response: unknown) => readPage<ClaimSettlementGroupSummary>(response),
      providesTags: ['ClaimSettlements']
    }),

    getSettlementGroup: builder.query<ClaimSettlementGroupDetail, number>({
      query: id => ({
        url: `/api/patient/billing/claim-settlements/groups/${id}`,
        method: 'GET'
      }),
      providesTags: (_result, _error, id) => [{ type: 'ClaimSettlements', id }]
    }),

    getSettlementInvoiceLog: builder.query<ClaimSettlementLogEntry[], number>({
      query: financialDocumentId => ({
        url: `/api/patient/billing/claim-settlements/invoices/${financialDocumentId}/log`,
        method: 'GET'
      }),
      providesTags: ['ClaimSettlements']
    }),

    submitSettlementGroup: builder.mutation<ClaimSettlementSubmitResult, number>({
      query: id => ({
        url: `/api/patient/billing/claim-settlements/groups/${id}/submit`,
        method: 'POST'
      }),
      invalidatesTags: ['ClaimSettlements'],
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
        try {
          await api.queryFulfilled;
          api.dispatch(claimApi.util.invalidateTags(['ClaimTracking']));
        } catch {
          // The claims screen reports the submission error.
        }
      }
    }),

    generateSettlementPdf: builder.mutation<
      Blob,
      {
        timezone: string;
        lang: string;
        body: SettlementReportRequestDTO;
      }
    >({
      query: ({ timezone, lang, body }) => ({
        url: `/api/analytics/settlement/pdf`,
        method: 'POST',
        params: {
          timezone,
          lang
        },
        body,
        responseHandler: response => response.blob()
      })
    }),

    generateSettlementPdfWithoutPatientAndClaim: builder.mutation<
      Blob,
      {
        timezone: string;
        lang: string;
        body: SettlementReportRequestDTO;
      }
    >({
      query: ({ timezone, lang, body }) => ({
        url: '/api/analytics/settlement/pdf/without-patient-and-claim',
        method: 'POST',
        params: {
          timezone,
          lang
        },
        body,
        responseHandler: response => response.blob()
      })
    })
  })
});
export const {
  useGetClaimSettlementsQuery,
  useLazyGetClaimSettlementsQuery,
  useGetSettlementNumbersQuery,
  useGetEligibleSettlementInvoicesQuery,
  useCreateSettlementGroupMutation,
  useGetSettlementGroupsQuery,
  useGetSettlementGroupQuery,
  useGetSettlementInvoiceLogQuery,
  useSubmitSettlementGroupMutation,
  useGenerateSettlementPdfMutation,
  useGenerateSettlementPdfWithoutPatientAndClaimMutation
} = claimSettlementApi;
  
