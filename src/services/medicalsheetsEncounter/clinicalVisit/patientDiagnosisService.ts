import { createApi } from '@reduxjs/toolkit/query/react';
import { BaseQuery } from '../../../newApi';
import * as modelTypes from '@/types/model-types-new';

type Id = number | string;

export const patientDiagnosisService = createApi({
  reducerPath: 'patientDiagnosisApi',
  baseQuery: BaseQuery,
  tagTypes: ['PatientDiagnosis'],
  endpoints: builder => ({
    createPatientDiagnosis: builder.mutation<
      modelTypes.PatientDiagnosis,
      modelTypes.PatientDiagnosis
    >({
      query: data => ({
        url: `/api/patient/patient-diagnoses`,
        method: 'POST',
        body: data
      }),
      invalidatesTags: ['PatientDiagnosis']
    }),

    updatePatientDiagnosis: builder.mutation<
      modelTypes.PatientDiagnosis,
      { id: Id; data: modelTypes.PatientDiagnosis }
    >({
      query: ({ id, data }) => ({
        url: `/api/patient/patient-diagnoses/${id}`,
        method: 'PUT',
        body: data
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'PatientDiagnosis', id },
        'PatientDiagnosis'
      ]
    }),

    getLatestPatientDiagnosis: builder.query<
      modelTypes.PatientDiagnosis,
      { encounterId: Id; timestamp?: number }
    >({
      query: ({ encounterId }) => ({
        url: `/api/patient/patient-diagnoses/latest`,
        params: { encounterId }
      }),
      providesTags: (_res, _err, { encounterId }) => [
        { type: 'PatientDiagnosis', id: `latest-${encounterId}` },
        'PatientDiagnosis'
      ]
    }),

    getPrimaryByEncounterId: builder.query<
      modelTypes.PatientDiagnosis,
      { encounterId: Id; timestamp?: number }
    >({
      query: ({ encounterId }) => ({
        url: `/api/patient/patient-diagnoses/by-encounter/${encounterId}/primary`,
        params: { encounterId }
      }),
      providesTags: (_res, _err, { encounterId }) => [
        { type: 'PatientDiagnosis', id: `primary-${encounterId}` },
        'PatientDiagnosis'
      ]
    }),

    getPatientDiagnosesByPatientId: builder.query<
      modelTypes.PatientDiagnosis[],
      {
        patientId: Id;
        encounterId?: Id;
        currentEncounter?: boolean;
        page?: number;
        size?: number;
        sort?: string;
        timestamp?: number;
      }
    >({
      query: ({ patientId, encounterId, currentEncounter, page = 0, size = 20, sort = 'createdDate,desc' }) => ({
        url: `/api/patient/patient-diagnoses/patient/${patientId}`,
        params: {
          page,
          size,
          sort,
          ...(encounterId != null ? { encounterId, currentEncounter: currentEncounter ?? true } : {})
        }
      }),
      providesTags: (_res, _err, { patientId }) => [
        { type: 'PatientDiagnosis', id: `patient-${patientId}` },
        'PatientDiagnosis'
      ]
    }),
    getPatientDiagnosesByEncounterId: builder.query<
      modelTypes.PatientDiagnosis[],
      { encounterId: Id; timestamp?: number }
    >({
      query: ({ encounterId }) => ({
        url: `/api/patient/patient-diagnoses/by-encounter/${encounterId}`
      }),
      providesTags: (_res, _err, { encounterId }) => [
        { type: 'PatientDiagnosis', id: `encounter-${encounterId}` },
        'PatientDiagnosis'
      ]
    }),

    getPrimaryPatientDiagnosisByEncounterId: builder.query<
      modelTypes.PatientDiagnosis,
      { encounterId: Id; timestamp?: number }
    >({
      query: ({ encounterId }) => ({
        url: `/api/patient/patient-diagnoses/by-encounter/${encounterId}/primary`
      }),
      providesTags: (_res, _err, { encounterId }) => [
        { type: 'PatientDiagnosis', id: `primary-${encounterId}` },
        'PatientDiagnosis'
      ]
    }),
    // Whether the primary diagnosis of this visit must carry an onset date (insurance visits)
    getOnsetDateRequired: builder.query<boolean, { encounterId: Id }>({
      query: ({ encounterId }) => ({
        url: `/api/patient/patient-diagnoses/onset-date-required/${encounterId}`,
        method: 'GET'
      })
    }),

    // Onset date counted back from the visit date, e.g. 3 DAYS before the visit
    getOnsetDatePreview: builder.query<string, { encounterId: Id; duration: number; unit: string }>({
      query: ({ encounterId, duration, unit }) => ({
        url: `/api/patient/patient-diagnoses/onset-date/${encounterId}`,
        params: { duration, unit }
      })
    }),

    existsPatientDiagnosisByEncounterId: builder.query<boolean, { encounterId: Id }>({
      query: ({ encounterId }) => ({
        url: `/api/patient/patient-diagnosis/exists/${encounterId}`,
        method: 'GET'
      })
    }),

    hardDeletePatientDiagnosis: builder.mutation<void, { id: Id }>({
      query: ({ id }) => ({
        url: `/api/patient/patient-diagnoses/${id}/hard`,
        method: 'DELETE'
      }),
      invalidatesTags: ['PatientDiagnosis']
    }),

    getDiagnosisFlagsByEncounterIds: builder.query<
      modelTypes.PatientDiagnosisFlag[],
      { encounterIds: Id[] }
    >({
      query: ({ encounterIds }) => ({
        url: `/api/patient/patient-diagnoses/flags/by-encounters`,
        params: {
          encounterIds
        }
      }),
      providesTags: ['PatientDiagnosis']
    })
  })
});

export const {
  useCreatePatientDiagnosisMutation,
  useUpdatePatientDiagnosisMutation,
  useGetLatestPatientDiagnosisQuery,
  useLazyGetLatestPatientDiagnosisQuery,
  useGetPatientDiagnosesByPatientIdQuery,
  useLazyGetPatientDiagnosesByPatientIdQuery,

  useGetPatientDiagnosesByEncounterIdQuery,
  useLazyGetPatientDiagnosesByEncounterIdQuery,

  useGetPrimaryPatientDiagnosisByEncounterIdQuery,
  useLazyGetPrimaryPatientDiagnosisByEncounterIdQuery,

  useHardDeletePatientDiagnosisMutation,
  useExistsPatientDiagnosisByEncounterIdQuery,
  useLazyExistsPatientDiagnosisByEncounterIdQuery,
  useGetDiagnosisFlagsByEncounterIdsQuery,
  useLazyGetDiagnosisFlagsByEncounterIdsQuery,
  useGetPrimaryByEncounterIdQuery,
  useGetOnsetDateRequiredQuery,
  useGetOnsetDatePreviewQuery
} = patientDiagnosisService;
