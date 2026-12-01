import { useCallback, useMemo } from 'react';

import { useAppSelector } from '@/hooks';
import { newEncounterBillingSummary } from '@/types/model-types-constructor-new';
import {
  useGetEncounterBillingSummaryQuery,
  useGetWaseelCoverageQuery
} from '@/services/billing/billingTransactionService';
import { useGetEncountersByPatientQuery } from '@/services/encounters/patientEncounterService';
import { useGetPatientServicesAndProductsByEncounterQuery } from '@/services/encounters/patientServicesAndProductsService';
import {
  useGetPatientBalanceQuery,
  useGetPatientLedgerSummaryQuery
} from '@/services/encounters/patientPaymentsService';
import { useGetInsurancesByPatientQuery } from '@/services/patients/patientInsurancesService';
import {
  useGetEncounterInvoiceDetailsQuery,
  useGetPatientFinancialDocumentsQuery,
  type PatientFinancialInvoice
} from '@/services/billing/invoiceGenerationService';
import {
  useGetInvoiceAdjustmentsQuery,
  useGetInvoiceLineItemsQuery
} from '@/services/billing/financialDocumentAdjustmentService';
import {
  buildTimelineEvents,
  findRejectedPreAuthItems,
  findPendingPreAuthItems,
  mergeEncounterSummaryWithInvoiceContext,
  mergeBillingChargeRows,
  resolveEncounterPatientInvoiceId,
  resolvePatientWalletAvailable,
  resolvePatientWalletReserved,
  resolvePatientId
} from '../utils/billingAccountingUtils';
import type { BillingCoverageType } from '../utils/billingAccountingUtils';
import { useBillingCatalogLookups } from './useBillingCatalogLookups';

type UseBillingAccountingDataArgs = {
  patient: any;
  selectedEncounterId: number | null;
  selectedInsuranceId: number | null;
  coverageType: BillingCoverageType;
};

export const useBillingAccountingData = ({
  patient,
  selectedEncounterId,
  selectedInsuranceId,
  coverageType
}: UseBillingAccountingDataArgs) => {
  const authSlice = useAppSelector(state => state.auth);
  const patientId = resolvePatientId(patient);
  const facilityId = authSlice?.tenant?.selectedFacility?.id ?? null;
  const facilityCurrency =
    authSlice?.tenant?.selectedFacility?.defaultCurrency ?? 'SAR';

  const {
    data: encountersResponse,
    isFetching: loadingEncounters,
    isSuccess: encountersQuerySuccess,
    refetch: refetchEncounters
  } = useGetEncountersByPatientQuery(
    { patientId: patientId as number, page: 0, size: 100, sort: 'createdDate,desc' },
    { skip: patientId == null }
  );

  const {
    currentData: billingSummary,
    isLoading: loadingSummaryInitial,
    isFetching: fetchingSummary,
    refetch: refetchSummary
  } = useGetEncounterBillingSummaryQuery(
    { encounterId: selectedEncounterId as number },
    {
      skip: selectedEncounterId == null,
      refetchOnMountOrArgChange: true
    }
  );

  const {
    currentData: pspResponse,
    isLoading: loadingPspInitial,
    isFetching: fetchingPsp,
    refetch: refetchPsp
  } = useGetPatientServicesAndProductsByEncounterQuery(
    {
      encounterId: selectedEncounterId as number,
      page: 0,
      size: 500,
      sort: 'id,asc'
    },
    { skip: selectedEncounterId == null, refetchOnMountOrArgChange: true }
  );

  const {
    data: waseelCoverage,
    isFetching: loadingWaseelCoverage,
    isError: waseelCoverageError,
    refetch: refetchWaseelCoverage
  } = useGetWaseelCoverageQuery(
    {
      patientId: patientId as number,
      patientInsuranceId: selectedInsuranceId
    },
    {
      skip:
        patientId == null ||
        coverageType !== 'INSURANCE' ||
        selectedInsuranceId == null
    }
  );

  const { data: patientWalletBalance, refetch: refetchWalletBalance } =
    useGetPatientBalanceQuery(
      { patientId: patientId as number },
      { skip: patientId == null, refetchOnMountOrArgChange: true }
    );

  const {
    currentData: patientLedgerSummary,
    isLoading: loadingLedgerInitial,
    refetch: refetchLedgerSummary
  } = useGetPatientLedgerSummaryQuery(
    { patientId: patientId as number },
    { skip: patientId == null, refetchOnMountOrArgChange: true }
  );

  const { data: insuranceResponse, isFetching: loadingInsurances } =
    useGetInsurancesByPatientQuery(
      { patientId, page: 0, size: 200, sort: 'id,desc' },
      { skip: patientId == null }
    );

  const {
    currentData: financialDocuments = [],
    isFetching: fetchingFinancialDocuments,
    refetch: refetchFinancialDocuments
  } = useGetPatientFinancialDocumentsQuery(patientId as number, {
    skip: patientId == null,
    refetchOnMountOrArgChange: true
  });

  const {
    data: encounterInvoiceDetails,
    refetch: refetchEncounterInvoiceDetails
  } = useGetEncounterInvoiceDetailsQuery(selectedEncounterId as number, {
    skip: selectedEncounterId == null,
    refetchOnMountOrArgChange: true
  });

  const encounters = patientId == null ? [] : (encountersResponse?.data ?? []);
  const selectedEncounter =
    patientId == null || selectedEncounterId == null
      ? null
      : (encounters.find(encounter => encounter.id === selectedEncounterId) ?? null);

  const fallbackSummary = useMemo(
    () =>
      ({
        ...newEncounterBillingSummary,
        patientId: patientId ?? 0,
        encounterId: selectedEncounterId ?? 0
      }) as NonNullable<typeof billingSummary>,
    [patientId, selectedEncounterId]
  );

  const summaryMatchesEncounter =
    billingSummary != null &&
    Number(billingSummary.encounterId) === Number(selectedEncounterId);

  const summaryReady =
    selectedEncounterId == null ||
    !(loadingSummaryInitial && billingSummary == null);

  const ledgerReady =
    patientId == null ||
    !(loadingLedgerInitial && patientLedgerSummary == null);

  const summary = summaryMatchesEncounter ? billingSummary : fallbackSummary;

  const resolvedInvoiceId = useMemo(
    () =>
      resolveEncounterPatientInvoiceId(
        selectedEncounterId,
        summary,
        financialDocuments as PatientFinancialInvoice[]
      ),
    [selectedEncounterId, summary, financialDocuments]
  );

  const {
    currentData: invoiceAdjustments,
    isFetching: fetchingInvoiceAdjustments,
    refetch: refetchInvoiceAdjustments
  } = useGetInvoiceAdjustmentsQuery(resolvedInvoiceId as number, {
    skip: resolvedInvoiceId == null,
    refetchOnMountOrArgChange: true
  });

  const {
    currentData: invoiceLineItems,
    isFetching: fetchingInvoiceLineItems,
    refetch: refetchInvoiceLineItems
  } = useGetInvoiceLineItemsQuery(resolvedInvoiceId as number, {
    skip: resolvedInvoiceId == null,
    refetchOnMountOrArgChange: true
  });

  const effectiveSummary = useMemo(
    () =>
      mergeEncounterSummaryWithInvoiceContext(
        summary,
        resolvedInvoiceId,
        invoiceAdjustments ?? null
      ),
    [summary, resolvedInvoiceId, invoiceAdjustments]
  );

  const loadingBillingMetrics =
    selectedEncounterId != null &&
    (!summaryReady ||
      !ledgerReady ||
      (resolvedInvoiceId != null &&
        (fetchingInvoiceAdjustments || fetchingInvoiceLineItems) &&
        invoiceAdjustments == null));

  const loadingSummary =
    selectedEncounterId != null &&
    loadingSummaryInitial &&
    billingSummary == null;

  const loadingPsp =
    selectedEncounterId != null && (loadingPspInitial || fetchingPsp);

  const pspRows =
    selectedEncounterId == null ? [] : (pspResponse?.data ?? []);

  const { lookups, lookupsLoading } = useBillingCatalogLookups({
    encounterId: selectedEncounterId,
    pspRows
  });

  const chargeRows = useMemo(
    () =>
      selectedEncounterId == null
        ? []
        : mergeBillingChargeRows(effectiveSummary, pspRows, lookups),
    [effectiveSummary, lookups, pspRows, selectedEncounterId]
  );

  const timelineEvents = useMemo(
    () =>
      patientId == null || selectedEncounterId == null
        ? []
        : buildTimelineEvents(selectedEncounter, effectiveSummary, pspRows),
    [patientId, selectedEncounter, effectiveSummary, pspRows, selectedEncounterId]
  );

  const rejectedPreAuthItems = useMemo(
    () => findRejectedPreAuthItems(pspRows),
    [pspRows]
  );

  const pendingPreAuthItems = useMemo(
    () => findPendingPreAuthItems(pspRows),
    [pspRows]
  );

  const walletBalance = resolvePatientWalletAvailable(
    patientLedgerSummary,
    effectiveSummary?.wallet?.availableBalance,
    patientWalletBalance
  );

  const reservedBalance = resolvePatientWalletReserved(
    patientLedgerSummary,
    effectiveSummary?.wallet?.reservedBalance
  );

  const loadingInsuranceContext =
    coverageType === 'INSURANCE' &&
    selectedInsuranceId != null &&
    loadingWaseelCoverage &&
    waseelCoverage == null;

  const loadingBillingWorkspace =
    selectedEncounterId != null &&
    (loadingBillingMetrics ||
      loadingSummary ||
      loadingPsp ||
      lookupsLoading ||
      loadingInsuranceContext);

  const refreshAll = useCallback(async () => {
    await Promise.all([
      refetchEncounters(),
      selectedEncounterId != null ? refetchSummary() : Promise.resolve(),
      selectedEncounterId != null ? refetchEncounterInvoiceDetails() : Promise.resolve(),
      selectedEncounterId != null ? refetchPsp() : Promise.resolve(),
      refetchWalletBalance(),
      refetchLedgerSummary(),
      patientId != null ? refetchFinancialDocuments() : Promise.resolve(),
      resolvedInvoiceId != null ? refetchInvoiceAdjustments() : Promise.resolve(),
      resolvedInvoiceId != null ? refetchInvoiceLineItems() : Promise.resolve(),
      coverageType === 'INSURANCE' && selectedInsuranceId != null
        ? refetchWaseelCoverage()
        : Promise.resolve()
    ]);
  }, [
    coverageType,
    patientId,
    refetchEncounterInvoiceDetails,
    refetchEncounters,
    refetchFinancialDocuments,
    refetchInvoiceAdjustments,
    refetchInvoiceLineItems,
    refetchLedgerSummary,
    refetchPsp,
    refetchSummary,
    refetchWalletBalance,
    refetchWaseelCoverage,
    resolvedInvoiceId,
    selectedEncounterId,
    selectedInsuranceId
  ]);

  return {
    patientId,
    facilityId,
    facilityCurrency,
    encounters,
    loadingEncounters,
    encountersReady: patientId != null && encountersQuerySuccess,
    selectedEncounter,
    summary: effectiveSummary,
    summaryForDisplay: summaryMatchesEncounter ? billingSummary ?? null : null,
    loadingSummary,
    loadingBillingMetrics,
    pspRows,
    loadingPsp,
    chargeRows,
    resolvedInvoiceId,
    invoiceAdjustments:
      resolvedInvoiceId != null ? invoiceAdjustments ?? null : null,
    loadingInvoiceContext:
      resolvedInvoiceId != null &&
      (fetchingInvoiceAdjustments ||
        fetchingInvoiceLineItems ||
        fetchingFinancialDocuments),
    timelineEvents,
    rejectedPreAuthItems,
    pendingPreAuthItems,
    waseelCoverage: patientId == null ? null : waseelCoverage,
    loadingWaseelCoverage: patientId != null && loadingWaseelCoverage,
    waseelCoverageError: patientId != null && waseelCoverageError,
    walletBalance: patientId == null ? 0 : walletBalance,
    reservedBalance: patientId == null ? 0 : reservedBalance,
    patientLedgerSummary: patientId == null ? null : patientLedgerSummary,
    patientInsurances: patientId == null ? [] : (insuranceResponse?.data ?? []),
    loadingInsurances: patientId != null && loadingInsurances,
    encounterInvoiceDetails:
      selectedEncounterId != null ? encounterInvoiceDetails ?? null : null,
    refreshAll,
    loadingBillingWorkspace
  };
};
