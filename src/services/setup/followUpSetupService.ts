import { BaseQuery } from './../../newApi';
import { createApi } from '@reduxjs/toolkit/query/react';
import { parseLinkHeader } from '@/utils/paginationHelper';

type Id = number | string;
type PagedParams = { page: number; size: number; sort?: string };
type LinkMap = { next?: string | null; prev?: string | null; first?: string | null; last?: string | null };
type PagedResult<T> = { data: T[]; totalCount: number; links?: LinkMap };

export type FollowUpBillingType = 'CASH' | 'INSURANCE';
export type FollowUpDiscountType = 'PERCENTAGE' | 'FIXED_AMOUNT';
export type FollowUpFeeMode = 'FULL' | 'FREE' | 'DISCOUNT';

/** One entry of the rule catalog served by the backend (GET /rule-types). */
export interface FollowUpRuleTypeInfo {
  ruleType: string;
  label: string;
  insuranceOnly: boolean;
  options: string[];
  defaultOption: string;
}

export interface FollowUpRule {
  ruleType: string;
  ruleOption: string;
}

/** Consultation fee of follow up number visitNumber (1 = first follow up). */
export interface FollowUpVisitTier {
  visitNumber: number;
  feeMode: FollowUpFeeMode;
  discountType?: FollowUpDiscountType | null;
  discountValue?: number | null;
}

export interface FollowUpSetup {
  id?: number;
  billingType: FollowUpBillingType | null;
  payorId?: number | null;
  payorName?: string | null;
  periodDays: number | null;
  /** null = all departments */
  departmentId?: number | null;
  departmentName?: string | null;
  serviceId?: number | null;
  serviceName?: string | null;
  discountType?: FollowUpDiscountType | null;
  discountValue?: number | null;
  maxFollowUps: number | null;
  isActive?: boolean;
  rules?: FollowUpRule[];
  visitTiers?: FollowUpVisitTier[];
  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export type FollowUpSetupSavePayload = Omit<
  FollowUpSetup,
  'id' | 'payorName' | 'departmentName' | 'serviceName' | 'createdBy' | 'createdDate' | 'lastModifiedBy' | 'lastModifiedDate'
>;

export type FollowUpSetupFilters = {
  billingType?: string;
  payorId?: Id | '';
  departmentId?: Id | '';
  periodDays?: Id | '';
  isActive?: string;
};

const mapPaged = (response: FollowUpSetup[], meta): PagedResult<FollowUpSetup> => {
  const headers = meta?.response?.headers;
  return {
    data: response,
    totalCount: Number(headers?.get('X-Total-Count') ?? 0),
    links: parseLinkHeader(headers?.get('Link'))
  };
};

const blankToUndefined = (value: unknown) => {
  const text = String(value ?? '').trim();
  return text === '' ? undefined : text;
};

export const followUpSetupService = createApi({
  reducerPath: 'followUpSetupApi',
  baseQuery: BaseQuery,
  tagTypes: ['FollowUpSetup'],
  endpoints: builder => ({
    // Rule catalog: which rules exist, their options and defaults
    getFollowUpRuleTypes: builder.query<FollowUpRuleTypeInfo[], void>({
      query: () => '/api/setup/follow-up-setup/rule-types'
    }),

    // Optional filters are ANDed by the backend; empty ones are left out
    getFollowUpSetups: builder.query<PagedResult<FollowUpSetup>, PagedParams & FollowUpSetupFilters>({
      query: ({ page, size, sort = 'id,desc', billingType, payorId, departmentId, periodDays, isActive }) => ({
        url: '/api/setup/follow-up-setup',
        params: {
          page,
          size,
          sort,
          billingType: blankToUndefined(billingType),
          payorId: blankToUndefined(payorId),
          departmentId: blankToUndefined(departmentId),
          periodDays: blankToUndefined(periodDays),
          isActive: blankToUndefined(isActive)
        }
      }),
      transformResponse: mapPaged,
      providesTags: ['FollowUpSetup']
    }),

    addFollowUpSetup: builder.mutation<FollowUpSetup, FollowUpSetupSavePayload>({
      query: body => ({
        url: '/api/setup/follow-up-setup',
        method: 'POST',
        body
      }),
      invalidatesTags: ['FollowUpSetup']
    }),

    updateFollowUpSetup: builder.mutation<FollowUpSetup, { id: Id } & FollowUpSetupSavePayload>({
      query: ({ id, ...body }) => ({
        url: `/api/setup/follow-up-setup/${id}`,
        method: 'PUT',
        body
      }),
      invalidatesTags: ['FollowUpSetup']
    }),

    toggleFollowUpSetupActive: builder.mutation<FollowUpSetup, { id: Id }>({
      query: ({ id }) => ({
        url: `/api/setup/follow-up-setup/${id}/toggle-active`,
        method: 'PATCH'
      }),
      invalidatesTags: ['FollowUpSetup']
    })
  })
});

export const {
  useGetFollowUpRuleTypesQuery,
  useGetFollowUpSetupsQuery,
  useAddFollowUpSetupMutation,
  useUpdateFollowUpSetupMutation,
  useToggleFollowUpSetupActiveMutation
} = followUpSetupService;
