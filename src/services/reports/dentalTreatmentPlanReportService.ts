import { createApi } from '@reduxjs/toolkit/query/react';
import { BaseQuery } from '@/newApi';

export const dentalTreatmentPlanReportService = createApi({
  reducerPath: 'dentalTreatmentPlanReportApi',
  baseQuery: BaseQuery,
  endpoints: builder => ({
    getDentalTreatmentPlanPdf: builder.query<
      Blob,
      { planId: number; lang?: string; attachmentIds?: number[] }
    >({
      query: ({ planId, lang = 'en', attachmentIds = [] }) => ({
        url: `/api/analytics/dental-treatment-plans/${planId}/pdf`,
        method: 'GET',
        params: {
          lang,
          ...(attachmentIds.length ? { attachmentIds: attachmentIds.join(',') } : {})
        },
        responseHandler: response => response.blob()
      })
    }),
    getDentalVisitReportPdf: builder.query<
      Blob,
      { encounterId: number; lang?: string; scanIds?: number[]; xrayIds?: number[] }
    >({
      query: ({ encounterId, lang = 'en', scanIds = [], xrayIds = [] }) => ({
        url: `/api/analytics/dental-visit-reports/${encounterId}/pdf`,
        method: 'GET',
        params: {
          lang,
          ...(scanIds.length ? { scanIds: scanIds.join(',') } : {}),
          ...(xrayIds.length ? { xrayIds: xrayIds.join(',') } : {})
        },
        responseHandler: response => response.blob()
      })
    })
  })
});

export const { useLazyGetDentalTreatmentPlanPdfQuery, useLazyGetDentalVisitReportPdfQuery } =
  dentalTreatmentPlanReportService;
