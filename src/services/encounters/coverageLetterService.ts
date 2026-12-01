import { patientEncounterService } from './patientEncounterService';

/** Where the patient copayment of a coverage letter comes from. */
export type CoverageLetterCopaymentSource = 'PERCENTAGE' | 'CONTRACT';

export type CoverageLetterStatus = 'ACTIVE' | 'CANCELLED';

export type CoverageLetterCoveredService = {
  serviceId: number;
  serviceName?: string | null;
  serviceCode?: string | null;
};

/**
 * Coverage letter (instant contract) of a referred patient.
 * `patientInsuranceId` is the coverage account sent as `patientInsuranceId`
 * when the visit coverage type is COVERAGE_LETTER.
 */
export type CoverageLetter = {
  id: number;
  patientId: number;
  patientInsuranceId: number;
  referralId: string;
  referralName: string;
  payorId: number;
  payerName?: string | null;
  validFrom: string;
  validTo: string;
  copaymentPercent?: number | null;
  copaymentSource: CoverageLetterCopaymentSource;
  coverageLimit?: number | null;
  consumedCoverage?: number | null;
  remainingCoverage?: number | null;
  status: CoverageLetterStatus;
  inForceToday: boolean;
  notes?: string | null;
  services: CoverageLetterCoveredService[];
  createdBy?: string | null;
  createdDate?: string | null;
};

export type CoverageLetterSaveRequest = {
  patientId: number;
  referralId: string;
  referralName: string;
  payorId: number;
  validFrom: string;
  validTo: string;
  copaymentPercent?: number | null;
  coverageLimit?: number | null;
  serviceIds?: number[];
  notes?: string | null;
};

export type CoverageLetterAttachment = {
  id: number;
  coverageLetterId: number;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  details?: string | null;
  createdDate?: string | null;
  createdBy?: string | null;
  downloadUrl: string;
};

const BASE_URL = '/api/patient/coverage-letters';

export const coverageLetterService = patientEncounterService
  .enhanceEndpoints({ addTagTypes: ['CoverageLetter', 'CoverageLetterAttachment'] })
  .injectEndpoints({
    endpoints: builder => ({
      /** Letters the patient can be registered on: active and valid on the date (today by default). */
      getUsableCoverageLetters: builder.query<
        CoverageLetter[],
        { patientId: number; date?: string }
      >({
        query: ({ patientId, date }) => ({
          url: `${BASE_URL}/patient/${patientId}/usable`,
          params: date ? { date } : undefined
        }),
        providesTags: result => [
          { type: 'CoverageLetter' as const, id: 'LIST' },
          ...(result ?? []).map(letter => ({ type: 'CoverageLetter' as const, id: letter.id }))
        ]
      }),

      getCoverageLetter: builder.query<CoverageLetter, number>({
        query: id => ({ url: `${BASE_URL}/${id}` }),
        providesTags: (_result, _error, id) => [{ type: 'CoverageLetter', id }]
      }),

      createCoverageLetter: builder.mutation<CoverageLetter, CoverageLetterSaveRequest>({
        query: body => ({ url: BASE_URL, method: 'POST', body }),
        invalidatesTags: [{ type: 'CoverageLetter', id: 'LIST' }]
      }),

      updateCoverageLetter: builder.mutation<
        CoverageLetter,
        { id: number; body: CoverageLetterSaveRequest }
      >({
        query: ({ id, body }) => ({ url: `${BASE_URL}/${id}`, method: 'PUT', body }),
        invalidatesTags: (_result, _error, { id }) => [
          { type: 'CoverageLetter', id },
          { type: 'CoverageLetter', id: 'LIST' }
        ]
      }),

      cancelCoverageLetter: builder.mutation<CoverageLetter, number>({
        query: id => ({ url: `${BASE_URL}/${id}/cancel`, method: 'POST' }),
        invalidatesTags: (_result, _error, id) => [
          { type: 'CoverageLetter', id },
          { type: 'CoverageLetter', id: 'LIST' }
        ]
      }),

      getCoverageLetterAttachments: builder.query<CoverageLetterAttachment[], number>({
        query: coverageLetterId => ({ url: `${BASE_URL}/${coverageLetterId}/attachments` }),
        providesTags: (_result, _error, coverageLetterId) => [
          { type: 'CoverageLetterAttachment', id: coverageLetterId }
        ]
      }),

      uploadCoverageLetterAttachment: builder.mutation<
        CoverageLetterAttachment,
        { coverageLetterId: number; file: File; details?: string }
      >({
        query: ({ coverageLetterId, file, details }) => {
          const formData = new FormData();
          formData.append('file', file);
          return {
            url: `${BASE_URL}/${coverageLetterId}/attachments`,
            method: 'POST',
            params: details?.trim() ? { details: details.trim() } : undefined,
            body: formData
          };
        },
        invalidatesTags: (_result, _error, { coverageLetterId }) => [
          { type: 'CoverageLetterAttachment', id: coverageLetterId }
        ]
      }),

      downloadCoverageLetterAttachment: builder.mutation<Blob, number>({
        query: attachmentId => ({
          url: `${BASE_URL}/attachments/${attachmentId}/file`,
          method: 'GET',
          responseHandler: (response: Response) => response.blob()
        })
      }),

      deleteCoverageLetterAttachment: builder.mutation<
        void,
        { attachmentId: number; coverageLetterId: number }
      >({
        query: ({ attachmentId }) => ({
          url: `${BASE_URL}/attachments/${attachmentId}`,
          method: 'DELETE'
        }),
        invalidatesTags: (_result, _error, { coverageLetterId }) => [
          { type: 'CoverageLetterAttachment', id: coverageLetterId }
        ]
      })
    })
  });

export const {
  useGetUsableCoverageLettersQuery,
  useGetCoverageLetterQuery,
  useCreateCoverageLetterMutation,
  useUpdateCoverageLetterMutation,
  useCancelCoverageLetterMutation,
  useGetCoverageLetterAttachmentsQuery,
  useUploadCoverageLetterAttachmentMutation,
  useDownloadCoverageLetterAttachmentMutation,
  useDeleteCoverageLetterAttachmentMutation
} = coverageLetterService;

/** Label of a letter in pickers: referral, payer and validity. */
export const formatCoverageLetterLabel = (letter: CoverageLetter): string =>
  `${letter.referralId} — ${letter.payerName ?? 'Payer'} (${letter.validFrom} → ${letter.validTo})`;
