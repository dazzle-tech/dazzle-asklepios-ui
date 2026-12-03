import { createApi } from '@reduxjs/toolkit/query/react';
import { BaseQuery } from '@/newApi';
import { parseLinkHeader } from '@/utils/paginationHelper';

export type TeleconsultationRequestStatus =
  | 'REQUESTED'
  | 'ACCEPTED'
  | 'IN_CALL'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'NO_SHOW';

export type TeleconsultationPriority = 'NORMAL' | 'URGENT';

export type TeleconsultationRequest = {
  id: number;
  patientId: number;
  patientName?: string | null;
  patientMrn?: string | null;
  facilityId: number;
  departmentId: number;
  departmentName?: string | null;
  chiefComplaint: string;
  priority: TeleconsultationPriority;
  status: TeleconsultationRequestStatus;
  appointmentId?: number | null;
  encounterId?: number | null;
  encounterNumber?: string | null;
  visitStatus?: string | null;
  progressNote?: string | null;
  requestedAt?: string | null;
  requestedBy?: string | null;
  acceptedAt?: string | null;
  acceptedBy?: string | null;
  rejectedAt?: string | null;
  rejectedBy?: string | null;
  rejectionReason?: string | null;
  cancelledAt?: string | null;
  cancelledBy?: string | null;
  cancellationReason?: string | null;
  callStartedAt?: string | null;
  callStartedBy?: string | null;
  callEndedAt?: string | null;
  callEndedBy?: string | null;
  patientJoinedAt?: string | null;
  patientInCall?: boolean;
  completedAt?: string | null;
  completedBy?: string | null;
};

export type TeleconsultationCallLog = {
  id: number;
  requestId: number;
  startedBy?: string | null;
  startedAt?: string | null;
  closedBy?: string | null;
  closedAt?: string | null;
};

type PagedResult = {
  data: TeleconsultationRequest[];
  totalCount: number;
};

type SearchParams = {
  facilityId: number;
  status?: TeleconsultationRequestStatus | '';
  priority?: TeleconsultationPriority | '';
  patientName?: string;
  departmentId?: number | '';
  page: number;
  size: number;
};

export const teleconsultationRequestService = createApi({
  reducerPath: 'teleconsultationRequestApi',
  baseQuery: BaseQuery,
  tagTypes: ['TeleconsultationRequest'],
  endpoints: builder => ({
    getTeleconsultationRequests: builder.query<PagedResult, SearchParams>({
      query: ({ facilityId, status, priority, patientName, departmentId, page, size }) => ({
        url: '/api/patient/teleconsultation-requests',
        params: {
          facilityId,
          status: status || undefined,
          priority: priority || undefined,
          patientName: patientName?.trim() || undefined,
          departmentId: departmentId || undefined,
          page,
          size,
          sort: 'requestedAt,desc'
        }
      }),
      transformResponse: (response: TeleconsultationRequest[], meta) => {
        const headers = meta?.response?.headers;
        return {
          data: response ?? [],
          totalCount: Number(headers?.get('X-Total-Count') ?? response?.length ?? 0),
          links: parseLinkHeader(headers?.get('Link'))
        };
      },
      providesTags: ['TeleconsultationRequest']
    }),
    createTeleconsultationRequest: builder.mutation<
      TeleconsultationRequest,
      {
        patientId: number;
        facilityId: number;
        departmentId?: number;
        chiefComplaint: string;
        priority?: TeleconsultationPriority;
      }
    >({
      query: body => ({
        url: '/api/patient/teleconsultation-requests',
        method: 'POST',
        body
      }),
      invalidatesTags: ['TeleconsultationRequest']
    }),
    acceptTeleconsultationRequest: builder.mutation<TeleconsultationRequest, number>({
      query: id => ({
        url: `/api/patient/teleconsultation-requests/${id}/accept`,
        method: 'POST'
      }),
      invalidatesTags: ['TeleconsultationRequest']
    }),
    rejectTeleconsultationRequest: builder.mutation<TeleconsultationRequest, { id: number; reason: string }>({
      query: ({ id, reason }) => ({
        url: `/api/patient/teleconsultation-requests/${id}/reject`,
        method: 'POST',
        body: { reason }
      }),
      invalidatesTags: ['TeleconsultationRequest']
    }),
    cancelTeleconsultationRequest: builder.mutation<TeleconsultationRequest, { id: number; reason: string }>({
      query: ({ id, reason }) => ({
        url: `/api/patient/teleconsultation-requests/${id}/cancel`,
        method: 'POST',
        body: { reason }
      }),
      invalidatesTags: ['TeleconsultationRequest']
    }),
    startTeleconsultationCall: builder.mutation<TeleconsultationRequest, number>({
      query: id => ({
        url: `/api/patient/teleconsultation-requests/${id}/start-call`,
        method: 'POST'
      }),
      invalidatesTags: ['TeleconsultationRequest']
    }),
    markTeleconsultationPatientJoined: builder.mutation<TeleconsultationRequest, number>({
      query: id => ({
        url: `/api/patient/teleconsultation-requests/${id}/patient-joined`,
        method: 'POST'
      }),
      invalidatesTags: ['TeleconsultationRequest']
    }),
    markTeleconsultationPatientLeft: builder.mutation<TeleconsultationRequest, number>({
      query: id => ({
        url: `/api/patient/teleconsultation-requests/${id}/patient-left`,
        method: 'POST'
      }),
      invalidatesTags: ['TeleconsultationRequest']
    }),
    endTeleconsultationCall: builder.mutation<TeleconsultationRequest, number>({
      query: id => ({
        url: `/api/patient/teleconsultation-requests/${id}/end-call`,
        method: 'POST'
      }),
      invalidatesTags: ['TeleconsultationRequest']
    }),
    completeTeleconsultationRequest: builder.mutation<TeleconsultationRequest, number>({
      query: id => ({
        url: `/api/patient/teleconsultation-requests/${id}/complete`,
        method: 'POST'
      }),
      invalidatesTags: ['TeleconsultationRequest']
    }),
    getTeleconsultationCallLogs: builder.query<TeleconsultationCallLog[], number>({
      query: id => `/api/patient/teleconsultation-requests/${id}/call-logs`,
      providesTags: ['TeleconsultationRequest']
    }),
    saveTeleconsultationProgressNote: builder.mutation<
      TeleconsultationRequest,
      { id: number; note: string }
    >({
      query: ({ id, note }) => ({
        url: `/api/patient/teleconsultation-requests/${id}/progress-note`,
        method: 'PUT',
        body: { note }
      }),
      invalidatesTags: ['TeleconsultationRequest']
    })
  })
});

export const {
  useGetTeleconsultationRequestsQuery,
  useGetTeleconsultationCallLogsQuery,
  useCreateTeleconsultationRequestMutation,
  useAcceptTeleconsultationRequestMutation,
  useRejectTeleconsultationRequestMutation,
  useCancelTeleconsultationRequestMutation,
  useStartTeleconsultationCallMutation,
  useMarkTeleconsultationPatientJoinedMutation,
  useMarkTeleconsultationPatientLeftMutation,
  useEndTeleconsultationCallMutation,
  useCompleteTeleconsultationRequestMutation,
  useSaveTeleconsultationProgressNoteMutation
} = teleconsultationRequestService;
