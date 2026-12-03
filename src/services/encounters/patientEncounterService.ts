import { createApi } from '@reduxjs/toolkit/query/react';
import { BaseQuery } from '../../newApi';
import { parseLinkHeader } from '@/utils/paginationHelper';
import { PatientEncounter, PatientEncounterDischarge, PatientEncounterFieldAudit } from '@/types/model-types-new';

type Id = number | string;

/**
 * Follow up details of a visit for the Payment screen (GET /encounter/{id}/follow-up), checked against the
 * coverage being chosen; null when the visit is not a follow up of a Follow Up Setup episode.
 */
export type FollowUpVisitInfo = {
  encounterId: number;
  episodeId: number;
  indexEncounterId: number;
  indexEncounterNumber?: string | null;
  indexVisitDate?: string | null;
  /** Coverage the follow up rules belong to, e.g. "Insurance - Bupa" or "Cash" */
  firstVisitCoverage: string;
  /** false = billed as a regular visit; outsideRulesReason says why */
  underRules: boolean;
  outsideRulesReason?: string | null;
  followUpNumber?: number | null;
  maxFollowUps: number;
  periodDays: number;
  periodStart: 'INDEX_VISIT' | 'LAST_VISIT' | string;
  billingType: 'CASH' | 'INSURANCE' | string;
  feeMode?: 'FULL' | 'FREE' | 'DISCOUNT' | null;
  feeDiscountType?: 'PERCENTAGE' | 'FIXED_AMOUNT' | null;
  feeDiscountValue?: number | null;
  rules?: { ruleType: string; ruleOption: string }[];
};

export type DiagnosticCheckoutResultLine = {
  name?: string | null;
  value?: string | null;
  unit?: string | null;
  status?: string | null;
};

export type DiagnosticCheckoutApproval = {
  orderTestId: number;
  testId?: number | null;
  testName?: string | null;
  orderType: 'LABORATORY' | 'RADIOLOGY' | string;
  orderNumber?: string | null;
  urgent?: boolean | null;
  testStatus?: string | null;
  processingStatus?: string | null;
  approvalStatus?: string | null;
  imageStatus?: string | null;
  accessionNumber?: string | null;
  status?: string | null;
  message?: string | null;
  results?: DiagnosticCheckoutResultLine[] | null;
};

/** One backend completion requirement; `code` is the stable identifier (CHIEF_COMPLAINT, VITAL_SIGNS, ...). */
export type CompletionRequirement = {
  code: string;
  label: string;
  completed: boolean;
};

export type PatientEncounterCompletionValidation = {
  encounterId: number;
  coverageType: 'SELF_PAY' | 'INSURANCE' | null;
  patientInsuranceId: number | null;
  insuranceVisit: boolean;

  chiefComplaint: boolean;
  historyOfPresentIllness: boolean;
  physicalExaminationSummary: boolean;
  primaryDiagnosis: boolean;
  assessment: boolean;
  treatmentPlan: boolean;

  medicalHistory: boolean;
  surgicalHistory: boolean;
  socialHistory: boolean;

  patientProblems: boolean;
  familyHistory: boolean;
  hospitalizations: boolean;
  currentMedication: boolean;

  vitalSigns: boolean;
  bodyMeasurements: boolean;
  /** False when a Waseel insurance visit without investigations has no reason why none was done. */
  investigationNotPerformedReason: boolean;
  canComplete: boolean;
  missing: string[];
  requirements: CompletionRequirement[];
  diagnosticApprovals?: DiagnosticCheckoutApproval[];
};

export type EncounterAmendment = {
  id: number;
  encounterId: number;
  sessionNumber: number;
  typeOfReopen?: string | null;
  status: string;
  reason?: string;
  reopenedBy?: string;
  reopenedAt?: string;
};

export type EncounterAmendmentSummary = {
  encounterId: number;
  amendmentCount: number;
  amendmentOpen: boolean;
  latestSessionNumber?: number | null;
  latestTypeOfReopen?: string | null;
  latestReason?: string | null;
  amendedBy?: string | null;
  amendedAt?: string | null;
  openSessionId?: number | null;
};

export type AmendmentHistoryFieldChange = {
  field: string;
  oldValue?: string | null;
  newValue?: string | null;
};

export type EncounterDashboardPreference = {
  userId: number;
  encounterId: number;
  customized: boolean;
  widgetKeys: string[];
};

export type AmendmentHistoryChange = {
  module: string;
  medicalSheet?: string | null;
  action: 'ADDED' | 'CHANGED' | 'REMOVED' | 'CANCELLED' | string;
  recordId?: number | null;
  changedBy?: string | null;
  changedAt?: string | null;
  changes: AmendmentHistoryFieldChange[];
};

export type AmendmentHistorySession = {
  sessionId: number;
  sessionNumber: number;
  typeOfReopen?: string | null;
  reason?: string | null;
  status: string;
  amendedBy?: string | null;
  amendedAt?: string | null;
  closedBy?: string | null;
  closedAt?: string | null;
  changes: AmendmentHistoryChange[];
};

type PagedParams = {
  page: number;
  size: number;
  sort?: string;
  timestamp?: number;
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

export type EncounterExecutedServiceLine = {
  id: number;
  cancelled: boolean;
  paymentStatus: string | null;
  chargedAt: string | null;
  source: string | null;
  type: string | null;
  code: string | null;
  item: string | null;
  quantity: number | null;
  priceSource: string | null;
  unitPrice: number | null;
  netAmount: number | null;
  patientShareAmount: number | null;
  insuranceShareAmount: number | null;
  currency: string | null;
  grossAmount: number | null;
  patientPaidAmount: number | null;
  setupUnitPrice: number | null;
  discountPercentage: number | null;
  taxAmount: number | null;
  taxRate: number | null;
  coverageStatus: string | null;
  priceListName?: string | null;
};

export type EncounterListVM = {
  id: number;
  patientId: number | null;
  patientFullName: string;
  mrn: string | null;
  age: number | null;
  gender: string | null;
  documentType: string | null;
  documentNumber: string | null;
  primaryMobileNumber: string | null;
  encounterNumber: string | null;
  encounterDate: string | null;
  encounterTime: string | null;
  encounterType: string | null;
  departmentId: number | null;
  departmentName: string | null;
  practitionerId: number | null;
  practitionerName: string | null;
  defaultServiceName: string | null;
  amount: number | null;
  calculatedTotal: number | null;
  patientTotal: number | null;
  insuranceTotal: number | null;
  patientPaidTotal: number | null;
  paymentStatus: string | null;
  coverageType: string | null;
  paymentType: string | null;
  insuranceName: string | null;
  triageStarted: boolean;
  doctorStartDateTime: string | null;
  encounterStatus: string | null;
  treatmentStatus: string | null;
  isObserved: boolean;
};

const mapPaged = (response: any[], meta: any): PagedResult<any> => {
  const headers = meta?.response?.headers;
  return {
    data: response,
    totalCount: Number(headers?.get('X-Total-Count') ?? 0),
    links: parseLinkHeader(headers?.get('Link'))
  };
};

export const patientEncounterService = createApi({
  reducerPath: 'patientEncountersApi',
  baseQuery: BaseQuery,
  tagTypes: ['PatientEncounter', 'EncounterDashboardPreference'],
  endpoints: builder => ({
    createEncounter: builder.mutation<PatientEncounter, { body: PatientEncounter }>({
      query: ({ body }) => ({
        url: '/api/patient/encounter',
        method: 'POST',
        body
      }),
      invalidatesTags: ['PatientEncounter']
    }),

    updateEncounter: builder.mutation<PatientEncounter, { id: Id; body: PatientEncounter }>({
      query: ({ id, body }) => ({
        url: `/api/patient/encounter/${id}`,
        method: 'PUT',
        body
      }),
      invalidatesTags: (_res, _err, { id }) => [{ type: 'PatientEncounter', id }, 'PatientEncounter']
    }),
    startTriageEncounter: builder.mutation<PatientEncounter, { id: Id }>({
      query: ({ id }) => ({
        url: `/api/patient/encounter/${id}/start-triage`,
        method: 'PUT',
      }),
      invalidatesTags: (_res, _err, { id }) => [{ type: 'PatientEncounter', id }, 'PatientEncounter']
    }),
    updateHistoryOfPresentIllness: builder.mutation<
      PatientEncounter,
      { id: Id; historyOfPresentIllness: string }
    >({
      query: ({ id, historyOfPresentIllness }) => ({
        url: `/api/patient/encounter/${id}/history-of-present-illness`,
        method: 'PATCH',
        body: {
          historyOfPresentIllness
        }
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'PatientEncounter', id },
        'PatientEncounter'
      ]
    }),
    countTodayEncountersByFacility: builder.query<number, { facilityId: Id }>({
      query: ({ facilityId }) => ({
        url: `/api/patient/encounter/facility/${facilityId}/count/today`,
        method: 'GET'
      }),
      providesTags: ['PatientEncounter']
    }),

    filterEncounters: builder.query<
      PagedResult<PatientEncounter>,
      {
        departmentId: Id;
        departmentIds?: Id[];
        fromDate?: string;
        toDate?: string;
        statuses?: string | string[];
        statusIn?: string[];
        patientName?: string;
        mrn?: string;
        primaryMobileNumber?: string;
        documentNumber?: string;
        dateOfBirth?: string;
        encounterReasons?: string[];
        chiefComplaint?: string;
        priorities?: string[];
        hasPrescription?: boolean;
        hasOrder?: boolean;
        isObserved?: boolean;
        practitionerId?: Id;
        sortByPriority?: boolean
      } & PagedParams
    >({
      query: ({
        departmentId,
        departmentIds,
        fromDate,
        toDate,
        statuses,
        statusIn,
        patientName,
        mrn,
        primaryMobileNumber,
        documentNumber,
        dateOfBirth,
        encounterReasons,
        chiefComplaint,
        priorities,
        hasPrescription,
        hasOrder,
        isObserved,
        practitionerId,
        sortByPriority,
        page,
        size,
        sort = 'id,desc'
      }) => {
        const src = statuses ?? statusIn;
        const statusesCsv = Array.isArray(src) ? src.join(',') : src;

        return {
          url: `/api/patient/encounter`,
          method: 'GET',
          params: {
            departmentId,
            departmentIds,
            fromDate,
            toDate,
            statuses: statusesCsv,
            patientName,
            mrn,
            primaryMobileNumber,
            documentNumber,
            dateOfBirth,
            encounterReasons,
            chiefComplaint,
            priorities,
            hasPrescription,
            hasOrder,
            isObserved,
            practitionerId,
            sortByPriority,
            page,
            size,
            sort
          }
        };
      },
      transformResponse: (response: any, meta) => {
        const rows = Array.isArray(response) ? response : response?.content ?? [];
        return mapPaged(rows, meta);
      },
      providesTags: res =>
        res
          ? [...res.data.map(e => ({ type: 'PatientEncounter' as const, id: e.id })), 'PatientEncounter']
          : ['PatientEncounter']
    }),

    searchEncounters: builder.query<
      PagedResult<PatientEncounter>,
      {
        facilityId?: Id;
        departmentId?: Id;
        fromDate?: string;
        toDate?: string;
        statuses?: string | string[];
        statusIn?: string[];
        patientName?: string;
        mrn?: string;
        primaryMobileNumber?: string;
        documentNumber?: string;
        dateOfBirth?: string;
        encounterNumber?: string;
        encounterReasons?: string[];
        chiefComplaint?: string;
        priorities?: string[];
        hasPrescription?: boolean;
        hasOrder?: boolean;
        isObserved?: boolean;
      } & PagedParams
    >({
      query: ({
        facilityId,
        departmentId,
        fromDate,
        toDate,
        statuses,
        statusIn,
        patientName,
        mrn,
        primaryMobileNumber,
        documentNumber,
        dateOfBirth,
        encounterNumber,
        encounterReasons,
        chiefComplaint,
        priorities,
        hasPrescription,
        hasOrder,
        isObserved,
        page,
        size,
        sort = 'id,desc',
      }) => {
        const src = statuses ?? statusIn;

        const statusesCsv = Array.isArray(src)
          ? src.join(',')
          : src;

        return {
          url: `/api/patient/encounter/search`,
          method: 'GET',
          params: {
            facilityId,
            departmentId,
            fromDate,
            toDate,
            statuses: statusesCsv,
            patientName,
            mrn,
            primaryMobileNumber,
            documentNumber,
            dateOfBirth,
            encounterNumber,
            encounterReasons,
            chiefComplaint,
            priorities,
            hasPrescription,
            hasOrder,
            isObserved,
            page,
            size,
            sort,
          },
        };
      },

      transformResponse: (response: any, meta) => {
        const rows = Array.isArray(response)
          ? response
          : response?.content ?? [];

        return mapPaged(rows, meta);
      },

      providesTags: res =>
        res
          ? [
            ...res.data.map(e => ({
              type: 'PatientEncounter' as const,
              id: e.id,
            })),
            'PatientEncounter',
          ]
          : ['PatientEncounter'],
    }),


    filterOpdEncounters: builder.query<
      PagedResult<PatientEncounter>,
      {
        facilityId: Id;
        fromDate?: string;
        toDate?: string;
        statuses?: string | string[];
        statusIn?: string[];
        patientName?: string;
        mrn?: string;
        primaryMobileNumber?: string;
        documentNumber?: string;
        dateOfBirth?: string;
        encounterNumber?: string;
        encounterReasons?: string[];
        chiefComplaint?: string;
        priorities?: string[];
        practitionerId?: Id;
      } & PagedParams
    >({
      query: ({
        facilityId,
        fromDate,
        toDate,
        statuses,
        statusIn,
        patientName,
        mrn,
        primaryMobileNumber,
        documentNumber,
        dateOfBirth,
        encounterNumber,
        encounterReasons,
        chiefComplaint,
        priorities,
        practitionerId,
        page,
        size,
        sort = 'id,desc'
      }) => {
        const src = statuses ?? statusIn;

        const statusesCsv = Array.isArray(src)
          ? src.join(',')
          : src;

        return {
          url: `/api/patient/encounter/opd`,
          method: 'GET',
          params: {
            facilityId,
            fromDate,
            toDate,
            statuses: statusesCsv,
            patientName,
            mrn,
            primaryMobileNumber,
            documentNumber,
            dateOfBirth,
            encounterNumber,
            encounterReasons,
            chiefComplaint,
            priorities,
            practitionerId,
            page,
            size,
            sort
          }
        };
      },

      transformResponse: (response: any, meta) => {
        const rows = Array.isArray(response)
          ? response
          : response?.content ?? [];

        return mapPaged(rows, meta);
      },

      providesTags: res =>
        res
          ? [
            ...res.data.map(e => ({
              type: 'PatientEncounter' as const,
              id: e.id
            })),
            'PatientEncounter'
          ]
          : ['PatientEncounter']
    }),


    getEncounterList: builder.query<
      PagedResult<EncounterListVM>,
      {
        facilityId?: Id;
        fromDate?: string;
        toDate?: string;
        patientName?: string;
        mrn?: string;
        ageFrom?: number;
        ageTo?: number;
        gender?: string;
        documentType?: string;
        documentNumber?: string;
        primaryMobileNumber?: string;
        dateOfBirth?: string;
        encounterType?: string;
        encounterNumber?: string;
        departmentId?: Id;
        practitionerId?: Id;
        defaultServiceName?: string;
        amountFrom?: number;
        amountTo?: number;
        paymentStatus?: string;
        coverageType?: string;
        paymentType?: string;
        insuranceName?: string;
        triageStarted?: boolean;
        doctorStartedFrom?: string;
        doctorStartedTo?: string;
        encounterStatusIn?: string[];
        treatmentStatusIn?: string[];
        encounterReasons?: string[];
      } & PagedParams
    >({
      query: ({
        facilityId,
        fromDate,
        toDate,
        patientName,
        mrn,
        ageFrom,
        ageTo,
        gender,
        documentType,
        documentNumber,
        primaryMobileNumber,
        dateOfBirth,
        encounterType,
        encounterNumber,
        departmentId,
        practitionerId,
        defaultServiceName,
        amountFrom,
        amountTo,
        paymentStatus,
        coverageType,
        paymentType,
        insuranceName,
        triageStarted,
        doctorStartedFrom,
        doctorStartedTo,
        encounterStatusIn,
        treatmentStatusIn,
        encounterReasons,
        page,
        size,
        sort = 'id,desc',
      }) => ({
        url: `/api/patient/encounter/list`,
        method: 'GET',
        params: {
          facilityId,
          fromDate,
          toDate,
          patientName,
          mrn,
          ageFrom,
          ageTo,
          gender,
          documentType,
          documentNumber,
          primaryMobileNumber,
          dateOfBirth,
          encounterType,
          encounterNumber,
          departmentId,
          practitionerId,
          defaultServiceName,
          amountFrom,
          amountTo,
          paymentStatus,
          coverageType,
          paymentType,
          insuranceName,
          triageStarted,
          doctorStartedFrom,
          doctorStartedTo,
          encounterStatusIn,
          treatmentStatusIn,
          encounterReasons,
          page,
          size,
          sort,
        },
      }),

      transformResponse: (response: any, meta) => {
        const rows = Array.isArray(response)
          ? response
          : response?.content ?? [];

        return mapPaged(rows, meta);
      },

      providesTags: res =>
        res
          ? [
            ...res.data.map(e => ({
              type: 'PatientEncounter' as const,
              id: e.id,
            })),
            'PatientEncounter',
          ]
          : ['PatientEncounter'],
    }),

    getEncounterExecutedServices: builder.query<
      {
        encounterId: number;
        encounterNumber: string | null;
        patientName: string | null;
        coverageType: string | null;
        calculatedTotal: number | null;
        patientTotal: number | null;
        insuranceTotal: number | null;
        lines: EncounterExecutedServiceLine[];
      },
      number
    >({
      query: encounterId => ({
        url: `/api/patient/encounter/${encounterId}/executed-services`,
        method: 'GET',
      }),
    }),


    searchBillingPendingQueue: builder.query<
      PagedResult<PatientEncounter>,
      {
        facilityId?: Id;
        departmentId?: Id;
        fromDate?: string;
        toDate?: string;
        statuses?: string | string[];
        statusIn?: string[];
        patientName?: string;
        mrn?: string;
        primaryMobileNumber?: string;
        documentNumber?: string;
        dateOfBirth?: string;
        encounterNumber?: string;
        encounterReasons?: string[];
        chiefComplaint?: string;
        priorities?: string[];
        practitionerId?: Id;
      } & PagedParams
    >({
      query: ({
        facilityId,
        departmentId,
        fromDate,
        toDate,
        statuses,
        statusIn,
        patientName,
        mrn,
        primaryMobileNumber,
        documentNumber,
        dateOfBirth,
        encounterNumber,
        encounterReasons,
        chiefComplaint,
        priorities,
        practitionerId,
        page,
        size,
        sort = 'id,desc',
      }) => {
        const src = statuses ?? statusIn;

        const statusesCsv = Array.isArray(src)
          ? src.join(',')
          : src;

        return {
          url: `/api/patient/encounter/billing-pending-queue`,
          method: 'GET',
          params: {
            facilityId,
            departmentId,
            fromDate,
            toDate,
            statuses: statusesCsv,
            patientName,
            mrn,
            primaryMobileNumber,
            documentNumber,
            dateOfBirth,
            encounterNumber,
            encounterReasons,
            chiefComplaint,
            priorities,
            practitionerId,
            page,
            size,
            sort,
          },
        };
      },

      transformResponse: (response: any, meta) => {
        const rows = Array.isArray(response)
          ? response
          : response?.content ?? [];

        return mapPaged(rows, meta);
      },

      providesTags: res =>
        res
          ? [
            ...res.data.map(e => ({
              type: 'PatientEncounter' as const,
              id: e.id,
            })),
            'PatientEncounter',
          ]
          : ['PatientEncounter'],
    }),


    getPreviousEncountersSameDepartment: builder.query<
      PagedResult<PatientEncounter>,
      { patientId: Id; departmentId: Id } & PagedParams
    >({
      query: ({ patientId, departmentId, page, size, sort = 'id,asc' }) => ({
        url: `/api/patient/encounter/patient/${patientId}/department/${departmentId}/previous`,
        method: 'GET',
        params: { page, size, sort }
      }),
      transformResponse: (response: any, meta) => {
        const rows = Array.isArray(response) ? response : response?.content ?? [];
        return mapPaged(rows, meta);
      },
      providesTags: res =>
        res
          ? [...res.data.map(e => ({ type: 'PatientEncounter' as const, id: e.id })), 'PatientEncounter']
          : ['PatientEncounter']
    }),

    countTodayDepartmentTotalPatients: builder.query<number, { departmentId: Id }>({
      query: ({ departmentId }) => ({
        url: `/api/patient/encounter/department/${departmentId}/count/today/total-patients`,
        method: 'GET'
      }),
      providesTags: ['PatientEncounter']
    }),

    countTodayDepartmentActiveCases: builder.query<number, { departmentId: Id }>({
      query: ({ departmentId }) => ({
        url: `/api/patient/encounter/department/${departmentId}/count/today/active`,
        method: 'GET'
      }),
      providesTags: ['PatientEncounter']
    }),

    countTodayDepartmentCompleted: builder.query<number, { departmentId: Id }>({
      query: ({ departmentId }) => ({
        url: `/api/patient/encounter/department/${departmentId}/count/today/completed`,
        method: 'GET'
      }),
      providesTags: ['PatientEncounter']
    }),

    /** Whether the visit is locked until pre-authorization (nurse station has no start endpoint). */
    getEncounterPreAuthorizationLock: builder.query<
      { locked: boolean; message: string | null },
      Id
    >({
      query: id => ({
        url: `/api/patient/encounter/${id}/pre-authorization-lock`,
        method: 'GET'
      }),
      keepUnusedDataFor: 0
    }),

    startEncounter: builder.mutation<PatientEncounter, { id: Id }>({
      query: ({ id }) => ({
        url: `/api/patient/encounter/${id}/start`,
        method: 'POST'
      }),
      invalidatesTags: (_res, _err, { id }) => [{ type: 'PatientEncounter', id }, 'PatientEncounter']
    }),

    cancelEncounter: builder.mutation<
      PatientEncounter,
      { id: Id; cancellationReason?: string }
    >({
      query: ({ id, cancellationReason }) => ({
        url: `/api/patient/encounter/${id}/cancel`,
        method: 'POST',
        body: {
          cancellationReason: cancellationReason?.trim() ?? ''
        }
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'PatientEncounter', id },
        'PatientEncounter'
      ]
    }),

    dischargeEncounter: builder.mutation<
      PatientEncounter,
      { id: Id; body: PatientEncounterDischarge }
    >({
      query: ({ id, body }) => ({
        url: `/api/patient/encounter/${id}/discharge`,
        method: 'POST',
        body
      }),
      invalidatesTags: (_res, _err, { id }) => [{ type: 'PatientEncounter', id }, 'PatientEncounter']
    }),

    saveInvestigationNotPerformedReason: builder.mutation<
      PatientEncounter,
      { id: Id; investigationNotPerformedReason: string }
    >({
      query: ({ id, investigationNotPerformedReason }) => ({
        url: `/api/patient/encounter/${id}/investigation-not-performed-reason`,
        method: 'PUT',
        body: { investigationNotPerformedReason }
      }),
      invalidatesTags: (_res, _err, { id }) => [{ type: 'PatientEncounter', id }, 'PatientEncounter']
    }),

    completeEncounter: builder.mutation<PatientEncounter, { id: Id }>({
      query: ({ id }) => ({
        url: `/api/patient/encounter/${id}/complete`,
        method: 'POST'
      }),

      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log('completeEncounter success:', data);
        } catch (error) {
          console.error('completeEncounter error:', error);
        }
      },

      invalidatesTags: (_res, _err, { id }) => [
        { type: 'PatientEncounter', id },
        'PatientEncounter'
      ]
    }),
    reopenEncounter: builder.mutation<PatientEncounter, { id: Id }>({
      query: ({ id }) => ({
        url: `/api/patient/encounter/${id}/reopen`,
        method: 'POST'
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'PatientEncounter', id },
        'PatientEncounter'
      ]
    }),
    startAmendment: builder.mutation<
      EncounterAmendment,
      { encounterId: Id; typeOfReopen: string; reason: string }
    >({
      query: ({ encounterId, typeOfReopen, reason }) => ({
        url: `/api/patient/encounter/${encounterId}/amendments`,
        method: 'POST',
        body: { typeOfReopen, reason }
      }),
      invalidatesTags: (_res, _err, { encounterId }) => [
        { type: 'PatientEncounter', id: encounterId },
        'PatientEncounter'
      ]
    }),
    finishAmendment: builder.mutation<
      EncounterAmendment,
      { encounterId: Id; sessionId: Id }
    >({
      query: ({ encounterId, sessionId }) => ({
        url: `/api/patient/encounter/${encounterId}/amendments/${sessionId}/finish`,
        method: 'POST'
      }),
      invalidatesTags: (_res, _err, { encounterId }) => [
        { type: 'PatientEncounter', id: encounterId },
        'PatientEncounter'
      ]
    }),
    getAmendments: builder.query<EncounterAmendment[], Id>({
      query: id => ({
        url: `/api/patient/encounter/${id}/amendments`
      }),
      providesTags: (_res, _err, id) => [{ type: 'PatientEncounter', id }]
    }),
    getAmendmentSummaries: builder.query<EncounterAmendmentSummary[], number[]>({
      query: encounterIds => ({
        url: '/api/patient/encounter/amendment-summaries',
        params: { encounterIds }
      }),
      providesTags: ['PatientEncounter']
    }),
    getAmendmentHistory: builder.query<
      { data: AmendmentHistorySession[]; totalCount: number },
      { encounterId: Id; page?: number; size?: number }
    >({
      query: ({ encounterId, page = 0, size = 10 }) => ({
        url: `/api/patient/encounter/${encounterId}/amendment-history`,
        params: { page, size }
      }),
      transformResponse: (
        response: AmendmentHistorySession[],
        meta
      ): { data: AmendmentHistorySession[]; totalCount: number } => ({
        data: response ?? [],
        totalCount: Number(meta?.response?.headers?.get('X-Total-Count') ?? 0)
      }),
      providesTags: (_res, _err, { encounterId }) => [
        { type: 'PatientEncounter', id: encounterId }
      ]
    }),

    closeEncounterForBilling: builder.mutation<PatientEncounter, { id: Id }>({
      query: ({ id }) => ({
        url: `/api/patient/encounter/${id}/close-billing`,
        method: 'POST'
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'PatientEncounter', id },
        'PatientEncounter'
      ]
    }),

    reassignPractitioner: builder.mutation<
      PatientEncounter,
      { encounterId: Id; practitionerId: Id }
    >({
      query: ({ encounterId, practitionerId }) => ({
        url: `/api/patient/encounter/${encounterId}/reassign-practitioner`,
        method: 'PUT',
        body: { practitionerId }
      }),
      invalidatesTags: (_res, _err, { encounterId }) => [
        { type: 'PatientEncounter', id: encounterId },
        'PatientEncounter'
      ]
    }),

    countTodayDepartmentCancelled: builder.query<number, { departmentId: Id }>({
      query: ({ departmentId }) => ({
        url: `/api/patient/encounter/department/${departmentId}/count/today/cancelled`,
        method: 'GET'
      }),
      providesTags: ['PatientEncounter']
    }),
    getEncounterById: builder.query<PatientEncounter, { id: Id }>({
      query: ({ id }) => ({
        url: `/api/patient/encounter/${id}`,
        method: 'GET'
      }),
      providesTags: (_res, _err, { id }) => [{ type: 'PatientEncounter', id }]
    }),
    // 204 (no body) when the visit is not a follow up of a Follow Up Setup episode
    getEncounterFollowUp: builder.query<
      FollowUpVisitInfo | null,
      { id: Id; coverageType?: string | null; patientInsuranceId?: Id | null }
    >({
      query: ({ id, coverageType, patientInsuranceId }) => ({
        url: `/api/patient/encounter/${id}/follow-up`,
        method: 'GET',
        params: {
          coverageType: coverageType || undefined,
          patientInsuranceId: patientInsuranceId || undefined
        }
      }),
      transformResponse: (response: FollowUpVisitInfo | '' | null) => (response ? response : null),
      providesTags: (_res, _err, { id }) => [{ type: 'PatientEncounter', id }]
    }),
    getEncounterByNumber: builder.query<PatientEncounter, { encounterNumber: string }>({
      query: ({ encounterNumber }) => ({
        url: `/api/patient/encounter/by-number/${encodeURIComponent(encounterNumber)}`,
        method: 'GET'
      }),
      providesTags: result =>
        result?.id != null
          ? [{ type: 'PatientEncounter', id: result.id }]
          : ['PatientEncounter']
    }),
    getEncounterCoverage: builder.query<
      {
        encounterId: number;
        coverageType: 'SELF_PAY' | 'INSURANCE' | null;
        patientInsuranceId: number | null;
        insuranceVisit?: boolean;
      },
      { encounterId: Id }
    >({
      query: ({ encounterId }) => ({
        url: `/api/patient/encounter/${encounterId}/coverage`,
        method: 'GET'
      }),
      providesTags: (_res, _err, { encounterId }) => [
        { type: 'PatientEncounter', id: encounterId }
      ]
    }),

    getEncounterCompletionValidation: builder.query<
      PatientEncounterCompletionValidation,
      { encounterId: Id; includeDiagnostics?: boolean }
    >({
      query: ({ encounterId, includeDiagnostics }) => ({
        url: `/api/patient/encounter/${encounterId}/completion-validation`,
        method: 'GET',
        params: includeDiagnostics ? { includeDiagnostics: true } : undefined
      }),
      providesTags: (_res, _err, { encounterId }) => [
        { type: 'PatientEncounter', id: encounterId },
      ],
    }),


    getEncounterAudit: builder.query<PatientEncounterFieldAudit[], { id: Id }>({
      query: ({ id }) => ({
        url: `/api/patient/encounter/${id}/audit`,
        method: 'GET'
      }),
      providesTags: (_res, _err, { id }) => [{ type: 'PatientEncounter', id }]
    }),
    getEncountersByPatient: builder.query<PagedResult<PatientEncounter>, { patientId: Id } & PagedParams>({
      query: ({ patientId, page, size, sort = 'createdDate,desc' }) => ({
        url: `/api/patient/encounter/patient/${patientId}`,
        method: 'GET',
        params: { page, size, sort }
      }),
      transformResponse: (response: any, meta) => {
        const rows = Array.isArray(response) ? response : response?.content ?? [];
        return mapPaged(rows, meta);
      },
      providesTags: res =>
        res
          ? [...res.data.map(e => ({ type: 'PatientEncounter' as const, id: e.id })), 'PatientEncounter']
          : ['PatientEncounter']
    }),

    getEncountersByAppointment: builder.query<string, { appointmentId: Id }>({
      query: ({ appointmentId }) => ({
        url: `/api/patient/encounter/appointment/${appointmentId}`,
        method: 'GET'
      }),
      providesTags: ['PatientEncounter']
    }),

    getPreviousClosedEncounter: builder.query<PatientEncounter | null, { encounterId: Id }>({
      query: ({ encounterId }) => ({
        url: `/api/patient/encounter/${encounterId}/previous-encounter-completed`,
        method: 'GET',
        responseHandler: async (response: Response) => {
          const text = await response.text();
          if (!text) return null;
          try {
            return JSON.parse(text);
          } catch {
            return null;
          }
        }
      }),
      providesTags: ['PatientEncounter']
    }),
    moveWaitingListToNew: builder.mutation<PatientEncounter, { id: Id }>({
      query: ({ id }) => ({
        url: `/api/patient/encounter/${id}/move-to-new`,
        method: 'POST'
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'PatientEncounter', id },
        'PatientEncounter'
      ]
    }),
    // ✅ Date Range Counts

    countDepartmentTotalByDateRange: builder.query<
      number,
      { departmentId: Id; fromDate: string; toDate: string }
    >({
      query: ({ departmentId, fromDate, toDate }) => ({
        url: `/api/patient/encounter/department/${departmentId}/count/date-range/total`,
        method: 'GET',
        params: { fromDate, toDate }
      }),
      providesTags: ['PatientEncounter']
    }),

    countDepartmentWaitingListByDateRange: builder.query<
      number,
      { departmentId: Id; fromDate: string; toDate: string }
    >({
      query: ({ departmentId, fromDate, toDate }) => ({
        url: `/api/patient/encounter/department/${departmentId}/count/date-range/waiting-list`,
        method: 'GET',
        params: { fromDate, toDate }
      }),
      providesTags: ['PatientEncounter']
    }),

    countDepartmentTriageByDateRange: builder.query<
      number,
      { departmentId: Id; fromDate: string; toDate: string }
    >({
      query: ({ departmentId, fromDate, toDate }) => ({
        url: `/api/patient/encounter/department/${departmentId}/count/date-range/triage`,
        method: 'GET',
        params: { fromDate, toDate }
      }),
      providesTags: ['PatientEncounter']
    }),

    countDepartmentDischargedByDateRange: builder.query<
      number,
      { departmentId: Id; fromDate: string; toDate: string }
    >({
      query: ({ departmentId, fromDate, toDate }) => ({
        url: `/api/patient/encounter/department/${departmentId}/count/date-range/discharged`,
        method: 'GET',
        params: { fromDate, toDate }
      }),
      providesTags: ['PatientEncounter']
    }),
    getEncountersByIds: builder.query<PatientEncounter[], { ids: Id[] }>({
      query: ({ ids }) => ({
        url: `/api/patient/encounter/by-ids`,
        method: 'POST',
        body: ids
      }),
      providesTags: res =>
        res
          ? [...res.map(e => ({ type: 'PatientEncounter' as const, id: e.id })), 'PatientEncounter']
          : ['PatientEncounter']
    }),
    assignNurse: builder.mutation<void, { encounterId: Id; nurseId: Id }>({
  query: ({ encounterId, nurseId }) => ({
    url: `/api/patient/encounter/${encounterId}/assigned-nurse/${nurseId}`,
    method: 'PUT',
  }),
  invalidatesTags: (_res, _err, { encounterId }) => [
    { type: 'PatientEncounter', id: encounterId },
    'PatientEncounter',
  ],
}),
    getEncounterDashboardPreference: builder.query<
      EncounterDashboardPreference,
      { encounterId: number; userId: Id }
    >({
      query: ({ encounterId }) => ({
        url: `/api/patient/encounter-dashboard-preferences/${encounterId}`,
        method: 'GET'
      }),
      providesTags: (_result, _error, { encounterId, userId }) => [
        { type: 'EncounterDashboardPreference', id: `${userId}:${encounterId}` }
      ]
    }),
    saveEncounterDashboardPreference: builder.mutation<
      EncounterDashboardPreference,
      { encounterId: number; userId: Id; widgetKeys: string[] }
    >({
      query: ({ encounterId, widgetKeys }) => ({
        url: `/api/patient/encounter-dashboard-preferences/${encounterId}`,
        method: 'PUT',
        body: { widgetKeys }
      }),
      async onQueryStarted({ encounterId, userId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            patientEncounterService.util.upsertQueryData(
              'getEncounterDashboardPreference',
              { encounterId, userId },
              data
            )
          );
        } catch {
          // Customize reports the failure and leaves the previous cache in place.
        }
      },
      invalidatesTags: (_result, error, { encounterId, userId }) =>
        error
          ? []
          : [{ type: 'EncounterDashboardPreference', id: `${userId}:${encounterId}` }]
    })
  }),

});

export const {
  useCreateEncounterMutation,
  useUpdateEncounterMutation,
  useCountTodayEncountersByFacilityQuery,
  useLazyCountTodayEncountersByFacilityQuery,
  useGetPreviousEncountersSameDepartmentQuery,
  useLazyGetPreviousEncountersSameDepartmentQuery,
  useGetEncounterFollowUpQuery,

  useStartEncounterMutation,
  useLazyGetEncounterPreAuthorizationLockQuery,
  useCancelEncounterMutation,
  useDischargeEncounterMutation,
  useCompleteEncounterMutation,
  useSaveInvestigationNotPerformedReasonMutation,
  useCloseEncounterForBillingMutation,
  useReassignPractitionerMutation,

  useFilterEncountersQuery,
  useLazyFilterEncountersQuery,

  useFilterOpdEncountersQuery,
  useLazyFilterOpdEncountersQuery,

  useSearchEncountersQuery,
  useLazySearchEncountersQuery,
  useCountTodayDepartmentTotalPatientsQuery,
  useCountTodayDepartmentActiveCasesQuery,
  useCountTodayDepartmentCompletedQuery,
  useCountTodayDepartmentCancelledQuery,
  useGetEncounterByIdQuery,
  useLazyGetEncounterByIdQuery,
  useGetEncounterByNumberQuery,
  useLazyGetEncounterByNumberQuery,
  useGetEncounterCoverageQuery,
  useGetEncounterCompletionValidationQuery,
  useLazyGetEncounterCompletionValidationQuery,
  useGetEncountersByPatientQuery,
  useLazyGetEncountersByPatientQuery,
  useGetEncountersByAppointmentQuery,
  useLazyGetEncountersByAppointmentQuery,
  useGetPreviousClosedEncounterQuery,
  useMoveWaitingListToNewMutation,
  useCountDepartmentTotalByDateRangeQuery,
  useCountDepartmentWaitingListByDateRangeQuery,
  useCountDepartmentTriageByDateRangeQuery,
  useCountDepartmentDischargedByDateRangeQuery,
  useGetEncountersByIdsQuery,
  useLazyGetEncountersByIdsQuery,
  useUpdateHistoryOfPresentIllnessMutation,
  useStartTriageEncounterMutation,
  useSearchBillingPendingQueueQuery,
  useLazySearchBillingPendingQueueQuery,
  useGetEncounterListQuery,
  useLazyGetEncounterListQuery,
  useGetEncounterExecutedServicesQuery,
  useLazyGetEncounterExecutedServicesQuery,
  useReopenEncounterMutation,
  useStartAmendmentMutation,
  useFinishAmendmentMutation,
  useGetAmendmentsQuery,
  useLazyGetAmendmentsQuery,
  useGetAmendmentSummariesQuery,
  useGetAmendmentHistoryQuery,
  useLazyGetEncounterAuditQuery,
  useGetEncounterAuditQuery,
  useAssignNurseMutation,
  useGetEncounterDashboardPreferenceQuery,
  useLazyGetEncounterDashboardPreferenceQuery,
  useSaveEncounterDashboardPreferenceMutation
} = patientEncounterService;