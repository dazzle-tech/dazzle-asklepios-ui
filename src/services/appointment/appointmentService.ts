import { createApi } from '@reduxjs/toolkit/query/react';
import { BaseQuery, onQueryStarted } from '@/newApi';
import { parseLinkHeader } from '@/utils/paginationHelper';
import type {
  AppointmentFromTemplate,
  AppointmentFromTemplateBookPatientDTO,
  AppointmentFromTemplateQuickAppointmentDTO,
  AppointmentFromTemplateQuickAppointmentResponseVM,
  AppointmentFromTemplateCancelDTO,
  AppointmentFromTemplateNoShowDTO,
  AppointmentFromTemplateRescheduleDTO,
  AppointmentTransferVM,
  BulkAppointmentRescheduleDTO,
  BulkAppointmentRescheduleResponseVM,
  BulkAppointmentTransferDTO,
  BulkAppointmentTransferResponseVM,
  BulkReschedulePreviewVM,
  DiagnosticTestAppointmentRescheduleDTO,
  AppointmentSearchFilterMultiDepartmentDTO,
  AvailabilityTemplateResponseVM
} from '@/types/model-types-new';

type Id = number | string;
type AppointmentStatus = string;

type PagedParams = { page: number; size: number; sort?: string; timestamp?: number };
const APPOINTMENT_BASE_URL = '/api/patient/appointments';

type AppointmentLog = {
  id: number;
  appointmentId: number;
  operationType: string;
  logDate: string;
  logBy?: string | null;
  facilityId: number;
  departmentId: number;
  availabilityGenerationBatchId?: number | null;
  resourceType: string;
  resourceId: number;
  capacityIndex?: number | null;
  startDatetime: string;
  endDatetime: string;
  patientId?: number | null;
  defaultServiceId?: number | null;
  defaultPractitionerId?: number | null;
  reason?: string | null;
  bookingMode: string;
  status: string;
  service?: string | null;
  serviceGroupId?: number | null;
  deferred: boolean;
  deferredAt?: string | null;
  noShowReason?: string | null;
  cancelReason?: string | null;
  cancelledBy?: string | null;
  priority: string;
  originType?: string | null;
  originName?: string | null;
  note?: string | null;
  followUpEncounterId?: number | null;
  createdBy: string;
  createdDate: string;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
  confirmedAt?: Date | null;
  checkedInAt?: Date | null;

};

type LinkMap = {
  next?: string | null;
  prev?: string | null;
  first?: string | null;
  last?: string | null;
};

type PagedResult<T> = {
  data: T[];
  totalCount: number;
  links?: LinkMap;
};

/** Backend sometimes returns malformed JSON with HTTP 200 on appointment mutations. */
const parseJsonAppointmentResponse = (response: string): AppointmentFromTemplate => {
  if (!response) return {} as AppointmentFromTemplate;
  try {
    return JSON.parse(response) as AppointmentFromTemplate;
  } catch {
    return {} as AppointmentFromTemplate;
  }
};

export type DiagnosticWalkInDTO = {
  facilityId: number;
  patientId: number;
  practitionerId: number;
  testIds: number[];
  priority?: 'NORMAL' | 'URGENT';
  isUrgent?: boolean;
  note?: string | null;
};

export type DiagnosticWalkInVisitVM = {
  visitType: 'LAB' | 'RAD';
  departmentId: number;
  departmentName?: string;
  appointmentId: number;
  encounterId: number;
  encounterNumber: string;
  orderId: number;
  orderNumber?: string;
  testIds: number[];
};

export const appointmentFromTemplateService = createApi({
  reducerPath: 'appointmentFromTemplateApi',
  baseQuery: BaseQuery,
  tagTypes: ['AppointmentFromTemplate'],
  endpoints: builder => ({
    bookPatientAppointment: builder.mutation<
      AppointmentFromTemplate,
      AppointmentFromTemplateBookPatientDTO
    >({
      query: body => ({
        url: `${APPOINTMENT_BASE_URL}/book-patient`,
        method: 'PUT',
        body,
        // Backend sometimes returns malformed JSON with HTTP 200.
        // Read as text first to avoid RTKQ PARSING_ERROR on successful booking.
        responseHandler: 'text'
      }),
      transformResponse: parseJsonAppointmentResponse,
      invalidatesTags: ['AppointmentFromTemplate']
    }),

    createQuickAppointment: builder.mutation<
      AppointmentFromTemplateQuickAppointmentResponseVM,
      AppointmentFromTemplateQuickAppointmentDTO
    >({
      query: body => ({
        url: `${APPOINTMENT_BASE_URL}/quick-appointment`,
        method: 'POST',
        body
      }),
      invalidatesTags: ['AppointmentFromTemplate']
    }),

    createDiagnosticWalkIn: builder.mutation<DiagnosticWalkInVisitVM[], DiagnosticWalkInDTO>({
      query: body => ({
        url: `${APPOINTMENT_BASE_URL}/diagnostic-walk-in`,
        method: 'POST',
        body
      }),
      invalidatesTags: ['AppointmentFromTemplate']
    }),

    rescheduleAppointment: builder.mutation<
      AppointmentFromTemplate,
      AppointmentFromTemplateRescheduleDTO
    >({
      query: body => ({
        url: `${APPOINTMENT_BASE_URL}/reschedule`,
        method: 'POST',
        body
      }),
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      },
      invalidatesTags: ['AppointmentFromTemplate']
    }),

    rescheduleDiagnosticTestAppointment: builder.mutation<
      AppointmentFromTemplate,
      DiagnosticTestAppointmentRescheduleDTO
    >({
      query: body => ({
        url: `${APPOINTMENT_BASE_URL}/reschedule-diagnostic-test`,
        method: 'POST',
        body
      }),
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      },
      invalidatesTags: ['AppointmentFromTemplate']
    }),

    getAppointmentsByStatusBetweenDates: builder.query<
      PagedResult<AppointmentFromTemplate>,
      {
        status: AppointmentStatus[];
        startDatetime: string;
        endDatetime: string;
      } & PagedParams
    >({
      query: ({ status, startDatetime, endDatetime, page, size, sort = 'id,asc' }) => {
        const query = new URLSearchParams();
        (status ?? []).forEach(s => {
          if (s) query.append('status', s);
        });
        query.set('startDatetime', startDatetime);
        query.set('endDatetime', endDatetime);
        query.set('page', String(page));
        query.set('size', String(size));
        query.set('sort', sort);
        return {
          url: `${APPOINTMENT_BASE_URL}/by-status-and-dates?${query.toString()}`,
          method: 'GET'
        };
      },
      transformResponse: (response: AppointmentFromTemplate[], meta) => {
        const headers = meta?.response?.headers;
        return {
          data: response ?? [],
          totalCount: Number(headers?.get('X-Total-Count') ?? 0),
          links: parseLinkHeader(headers?.get('Link'))
        };
      },
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      },
      providesTags: ['AppointmentFromTemplate']
    }),

    getAppointmentsByStatusBetweenDatesWithoutPagination: builder.query<
      AppointmentFromTemplate[],
      {
        status: AppointmentStatus[];
        startDatetime: string;
        endDatetime: string;
      }
    >({
      query: ({ status, startDatetime, endDatetime }) => {
        const query = new URLSearchParams();
        (status ?? []).forEach(s => {
          if (s) query.append('status', s);
        });
        query.set('startDatetime', startDatetime);
        query.set('endDatetime', endDatetime);
        return {
          url: `${APPOINTMENT_BASE_URL}/by-status-and-dates/without-pagination?${query.toString()}`,
          method: 'GET'
        };
      },
      transformResponse: (response: AppointmentFromTemplate[]) => response ?? [],
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      },
      providesTags: ['AppointmentFromTemplate']
    }),

    getCancelledAppointments: builder.query<
      PagedResult<AppointmentFromTemplate>,
      {
        startDatetime: string;
        endDatetime: string;
        departmentId?: Id | null;
      } & PagedParams
    >({
      query: ({ startDatetime, endDatetime, departmentId, page, size, sort = 'id,asc' }) => {
        const params: Record<string, string | number> = {
          startDatetime,
          endDatetime,
          page,
          size,
          sort
        };
        if (departmentId != null && Number(departmentId) > 0) {
          params.departmentId = Number(departmentId);
        }
        return {
          url: `${APPOINTMENT_BASE_URL}/cancelled`,
          method: 'GET',
          params
        };
      },
      transformResponse: (response: AppointmentFromTemplate[], meta) => {
        const headers = meta?.response?.headers;
        return {
          data: response ?? [],
          totalCount: Number(headers?.get('X-Total-Count') ?? 0),
          links: parseLinkHeader(headers?.get('Link'))
        };
      },
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      },
      providesTags: ['AppointmentFromTemplate']
    }),

    getAppointmentsByBatchId: builder.query<
      PagedResult<AppointmentFromTemplate>,
      { batchId: Id } & PagedParams
    >({
      query: ({ batchId, page, size, sort = 'id,asc' }) => ({
        url: `${APPOINTMENT_BASE_URL}/by-batch-id/${batchId}`,
        method: 'GET',
        params: { page, size, sort }
      }),
      transformResponse: (response: AppointmentFromTemplate[], meta) => {
        const headers = meta?.response?.headers;
        return {
          data: response ?? [],
          totalCount: Number(headers?.get('X-Total-Count') ?? 0),
          links: parseLinkHeader(headers?.get('Link'))
        };
      },
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      },
      providesTags: ['AppointmentFromTemplate']
    }),
    

    getAppointmentsByDepartmentBetweenDates: builder.query<
      PagedResult<AppointmentFromTemplate>,
      {
        departmentId: Id;
        startDatetime: string;
        endDatetime: string;
      } & PagedParams
    >({
      query: ({ departmentId, startDatetime, endDatetime, page, size, sort = 'id,asc' }) => ({
        url: `${APPOINTMENT_BASE_URL}/by-department-and-dates`,
        method: 'GET',
        params: { departmentId, startDatetime, endDatetime, page, size, sort }
      }),
      transformResponse: (response: AppointmentFromTemplate[], meta) => {
        const headers = meta?.response?.headers;
        return {
          data: response ?? [],
          totalCount: Number(headers?.get('X-Total-Count') ?? 0),
          links: parseLinkHeader(headers?.get('Link'))
        };
      },
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      },
      providesTags: ['AppointmentFromTemplate']
    }),

    getAppointmentById: builder.query<AppointmentFromTemplate, { id: Id }>({
      query: ({ id }) => ({
        url: `${APPOINTMENT_BASE_URL}/${id}`,
        method: 'GET'
      }),
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      },
      providesTags: ['AppointmentFromTemplate']
    }),

    getAppointmentsByPatient: builder.query<
      PagedResult<{
        id: number;
        startDatetime?: string | null;
        endDatetime?: string | null;
        status?: string | null;
        service?: string | null;
      }>,
      { patientId: Id; page?: number; size?: number; sort?: string }
    >({
      query: ({ patientId, page = 0, size = 200, sort = 'startDatetime,desc' }) => ({
        url: `${APPOINTMENT_BASE_URL}/by-patient/${patientId}`,
        method: 'GET',
        params: { page, size, sort }
      }),
      transformResponse: (response: any[], meta) => {
        const headers = meta?.response?.headers;
        return {
          data: response ?? [],
          totalCount: Number(headers?.get('X-Total-Count') ?? response?.length ?? 0),
          links: parseLinkHeader(headers?.get('Link'))
        };
      },
      providesTags: ['AppointmentFromTemplate']
    }),

    searchAppointments: builder.query<
      PagedResult<AppointmentFromTemplate>,
      { filter: AppointmentSearchFilterMultiDepartmentDTO } & PagedParams
    >({
      query: ({ filter, page, size, sort = 'id,asc' }) => ({
        url: `${APPOINTMENT_BASE_URL}/search`,
        method: 'POST',
        params: { page, size, sort },
        body: filter
      }),
      transformResponse: (response: AppointmentFromTemplate[], meta) => {
        const headers = meta?.response?.headers;
        return {
          data: response ?? [],
          totalCount: Number(headers?.get('X-Total-Count') ?? 0),
          links: parseLinkHeader(headers?.get('Link'))
        };
      },
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      },
      providesTags: ['AppointmentFromTemplate']
    }),

    filterAppointmentsWithoutPagination: builder.query<
      AppointmentFromTemplate[],
      { filter: AppointmentSearchFilterMultiDepartmentDTO }
    >({
      query: ({ filter }) => ({
        url: `${APPOINTMENT_BASE_URL}/search/without-pagination`,
        method: 'POST',
        body: filter
      }),
      transformResponse: (response: AppointmentFromTemplate[]) => response ?? [],
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      },
      providesTags: ['AppointmentFromTemplate']
    }),

    cancelAppointment: builder.mutation<AppointmentFromTemplate, AppointmentFromTemplateCancelDTO>({
      query: body => ({
        url: `${APPOINTMENT_BASE_URL}/cancel`,
        method: 'PUT',
        body,
        responseHandler: 'text'
      }),
      transformResponse: parseJsonAppointmentResponse,
      invalidatesTags: ['AppointmentFromTemplate']
    }),

    noShowAppointment: builder.mutation<AppointmentFromTemplate, AppointmentFromTemplateNoShowDTO>({
      query: body => ({
        url: `${APPOINTMENT_BASE_URL}/no-show`,
        method: 'PUT',
        body,
        responseHandler: 'text'
      }),
      transformResponse: parseJsonAppointmentResponse,
      invalidatesTags: ['AppointmentFromTemplate']
    }),

    confirmAppointment: builder.mutation<AppointmentFromTemplate, { id: Id }>({
      query: ({ id }) => ({
        url: `${APPOINTMENT_BASE_URL}/${id}/confirm`,
        method: 'PUT'
      }),
      invalidatesTags: ['AppointmentFromTemplate']
    }),

    undoConfirmAppointment: builder.mutation<AppointmentFromTemplate, { id: Id }>({
      query: ({ id }) => ({
        url: `${APPOINTMENT_BASE_URL}/${id}/undo-confirm`,
        method: 'PUT'
      }),
      invalidatesTags: ['AppointmentFromTemplate']
    }),

    checkInAppointment: builder.mutation<AppointmentFromTemplate, { id: Id }>({
      query: ({ id }) => ({
        url: `${APPOINTMENT_BASE_URL}/${id}/check-in`,
        method: 'PUT'
      }),
      invalidatesTags: ['AppointmentFromTemplate']
    }),

    getBulkReschedulePreview: builder.query<
      BulkReschedulePreviewVM,
      {
        batchId: Id;
        includeFreeSlots: boolean;
        departmentId?: number | null;
        templateName?: string | null;
        /** Client-only cache key; not sent to the API */
        refreshKey?: number;
      }
    >({
      query: ({ batchId, includeFreeSlots, departmentId, templateName }) => {
        const params: Record<string, boolean | number | string> = { includeFreeSlots };
        if (departmentId != null && Number(departmentId) > 0) {
          params.departmentId = Number(departmentId);
        }
        const trimmedTemplateName = templateName?.trim();
        if (trimmedTemplateName) {
          params.templateName = trimmedTemplateName;
        }
        return {
          url: `${APPOINTMENT_BASE_URL}/bulk-reschedule/preview/${batchId}`,
          method: 'GET',
          params
        };
      },
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      }
    }),

    cancelBulkRescheduleAppointments: builder.mutation<void, { batchId: Id }>({
      query: ({ batchId }) => ({
        url: `${APPOINTMENT_BASE_URL}/bulk-reschedule/cancel/${batchId}`,
        method: 'PUT'
      }),
      invalidatesTags: ['AppointmentFromTemplate']
    }),

    notifyPatientForBulkReschedule: builder.mutation<void, { batchId: Id }>({
      query: ({ batchId }) => ({
        url: `${APPOINTMENT_BASE_URL}/bulk-reschedule/notify-patient/${batchId}`,
        method: 'POST'
      })
    }),

    bulkRescheduleAppointments: builder.mutation<
      BulkAppointmentRescheduleResponseVM,
      BulkAppointmentRescheduleDTO
    >({
      query: body => ({
        url: `${APPOINTMENT_BASE_URL}/bulk-reschedule`,
        method: 'POST',
        body,
        validateStatus: response => response.status === 200 || response.status === 409
      }),
      invalidatesTags: (result, _error, _arg) => (result?.success ? ['AppointmentFromTemplate'] : [])
    }),

    getTransferSourceAppointments: builder.query<
      AppointmentTransferVM[],
      { startDate: string; endDate: string }
    >({
      query: ({ startDate, endDate }) => ({
        url: `${APPOINTMENT_BASE_URL}/transfer/sources`,
        method: 'GET',
        params: { startDate, endDate }
      }),
      transformResponse: (response: AppointmentTransferVM[]) => response ?? [],
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      },
      providesTags: ['AppointmentFromTemplate']
    }),

    getTransferTargetAppointments: builder.query<
      AppointmentTransferVM[],
      { departmentId: Id; startDate: string; endDate: string }
    >({
      query: ({ departmentId, startDate, endDate }) => ({
        url: `${APPOINTMENT_BASE_URL}/transfer/targets`,
        method: 'GET',
        params: { departmentId, startDate, endDate }
      }),
      transformResponse: (response: AppointmentTransferVM[]) => response ?? [],
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      },
      providesTags: ['AppointmentFromTemplate']
    }),

    bulkAppointmentTransfer: builder.mutation<
      BulkAppointmentTransferResponseVM,
      BulkAppointmentTransferDTO
    >({
      query: body => ({
        url: `${APPOINTMENT_BASE_URL}/bulk-transfer`,
        method: 'POST',
        body
      }),
      invalidatesTags: (result, _error, _arg) => (result?.success ? ['AppointmentFromTemplate'] : [])
    }),

    getAppointmentLogs: builder.query<AppointmentLog[], { appointmentId: Id }>({
      query: ({ appointmentId }) => ({
        url: `${APPOINTMENT_BASE_URL}/${appointmentId}/logs`,
        method: 'GET'
      }),
      async onQueryStarted(arg, api) {
        await onQueryStarted(arg, api);
      },
      providesTags: ['AppointmentFromTemplate']
    })
  })
});

export const {
  useBookPatientAppointmentMutation,
  useCreateQuickAppointmentMutation,
  useCreateDiagnosticWalkInMutation,
  useRescheduleAppointmentMutation,
  useRescheduleDiagnosticTestAppointmentMutation,
  useGetAppointmentsByStatusBetweenDatesQuery,
  useLazyGetAppointmentsByStatusBetweenDatesQuery,
  useGetAppointmentsByStatusBetweenDatesWithoutPaginationQuery,
  useLazyGetAppointmentsByStatusBetweenDatesWithoutPaginationQuery,
  useGetCancelledAppointmentsQuery,
  useLazyGetCancelledAppointmentsQuery,
  useGetAppointmentsByBatchIdQuery,
  useLazyGetAppointmentsByBatchIdQuery,
  useGetAppointmentsByDepartmentBetweenDatesQuery,
  useLazyGetAppointmentsByDepartmentBetweenDatesQuery,
  useGetAppointmentByIdQuery,
  useLazyGetAppointmentByIdQuery,
  useGetAppointmentsByPatientQuery,
  useSearchAppointmentsQuery,
  useLazySearchAppointmentsQuery,
  useFilterAppointmentsWithoutPaginationQuery,
  useLazyFilterAppointmentsWithoutPaginationQuery,
  useCancelAppointmentMutation,
  useNoShowAppointmentMutation,
  useConfirmAppointmentMutation,
  useUndoConfirmAppointmentMutation,
  useCheckInAppointmentMutation,
  useGetBulkReschedulePreviewQuery,
  useLazyGetBulkReschedulePreviewQuery,
  useCancelBulkRescheduleAppointmentsMutation,
  useNotifyPatientForBulkRescheduleMutation,
  useBulkRescheduleAppointmentsMutation,
  useGetTransferSourceAppointmentsQuery,
  useLazyGetTransferSourceAppointmentsQuery,
  useGetTransferTargetAppointmentsQuery,
  useLazyGetTransferTargetAppointmentsQuery,
  useBulkAppointmentTransferMutation,
  useGetAppointmentLogsQuery,
  useLazyGetAppointmentLogsQuery
} = appointmentFromTemplateService;
