import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getHeight } from 'rsuite/esm/DOMHelper';
import { Text } from 'rsuite';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPrint, faWallet } from '@fortawesome/free-solid-svg-icons';

import { newApPatient } from '@/types/model-types-constructor';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { setDivContent, setPageCode } from '@/reducers/divSlice';
import { notify } from '@/utils/uiReducerActions';

import MyTab from '@/components/MyTab';
import MyButton from '@/components/MyButton/MyButton';
import SectionContainer from '@/components/SectionsoContainer';
import CancellationModal from '@/components/CancellationModal';
import { useLazyGetUserByLoginQuery } from '@/services/userService';
import { useCancelServiceBeforeInvoiceMutation } from '@/services/billing/billingTransactionService';

import ProfileSidebar from '../patient/patient-profile/ProfileSidebar-new';
import PatientBillingSide from './PatientBillingSide';
import Invoices from './Invoices';
import Receipt from './Receipt';
import { useLocation } from 'react-router-dom';
import {
  useAcceptPartialPreAuthorizationMutation,
  useCloneRejectedPreAuthorizationItemMutation,
  useMoveReviewedRejectionToPatientMutation,
  usePayRejectedPreAuthorizationItemAsCashMutation,
  useRefreshEncounterPreAuthorizationMutation
} from '@/services/waseel-integration/preAuthorizationService';
import { useDeletePatientServiceOrProductMutation } from '@/services/encounters/patientServicesAndProductsService';
import { extractApiErrorMessage } from '@/utils';
import { useBillingAccountingData } from './accounting/hooks/useBillingAccountingData';
import EncounterSelector from './accounting/components/EncounterSelector';
import BillingSummaryCards from './accounting/components/BillingSummaryCards';
import BillingTimeline from './accounting/components/BillingTimeline';
import BillingChargesTable from './accounting/components/BillingChargesTable';
import ChargeEstimatePrintModal from './accounting/components/ChargeEstimatePrintModal';
import { buildChargeEstimatePrintData } from './accounting/utils/chargeEstimatePrintUtils';
import type { ChargeEstimatePrintData } from './accounting/utils/chargeEstimatePrintUtils';
import WaseelCoveragePanel from './accounting/components/WaseelCoveragePanel';
import CashFallbackBanner from './accounting/components/CashFallbackBanner';
import PreAuthorizationBillingControls from './accounting/components/PreAuthorizationBillingControls';
import PreAuthorizationReadinessAlert from './accounting/components/PreAuthorizationReadinessAlert';
import WalletDepositModal from './accounting/components/WalletDepositModal';
import WalletRefundModal from './accounting/components/WalletRefundModal';
import CollectPaymentModal from './accounting/components/CollectPaymentModal';
import PaymentReceiptModal from '@/pages/patient/patient-profile/PatientQuickAppoinment/PaymentReceiptModal';
import type { PaymentReceiptData } from '@/pages/patient/patient-profile/PatientQuickAppoinment/paymentPreviewUtils';
import BillingCheckoutPanel from './accounting/components/BillingCheckoutPanel';
import PrepareServicesPanel from './accounting/components/PrepareServicesPanel';
import EncounterSettlementBanner from './accounting/components/EncounterSettlementBanner';
import PatientFinancialDashboardTab from './accounting/financial-statement/PatientFinancialDashboardTab';
import { overlayPatientInsuranceWithWaseelCoverage } from '@/utils/waseelCoverageDisplay';
import './accounting/financial-statement/styles.less';
import {
  patientInsuranceRecordId,
  pickDefaultPatientInsurance
} from '@/pages/patient/patient-profile/insuranceDisplayUtils';
import { resolvePatientId, sumEncounterReservedAmount, toNumber, computeRowRemainingAmount, computeEncounterRemainingToPay, formatMoney, isRowCollectable, isEncounterChargeCollectionComplete, isBillingServicesLocked, isEncounterClosedForBilling, encounterHasInvoice, WALLET_DEPOSIT_BUTTON_LABEL, formatEncounterDisplayLabel, normalizeBillingCoverageType } from './accounting/utils/billingAccountingUtils';

import type { UnifiedBillingChargeRow } from './accounting/utils/billingAccountingUtils';

import './accounting/styles.less';
import BillingPendingQueueModal from './BillingPendingQueueModal';

const Accounting: React.FC = () => {
  const dispatch = useAppDispatch();
  const selectedFacility = useAppSelector(state => state.auth?.tenant?.selectedFacility);

  const location = useLocation();

  const navigationTargetPatientIdRef = useRef<number | null>(null);
  const navigationTargetEncounterIdRef = useRef<number | null>(null);

  const [patient, setPatient] = useState<any>({ ...newApPatient });
  const [expand, setExpand] = useState(false);
  const [refetchData, setRefetchData] = useState(false);
  const [windowHeight] = useState(getHeight(window));

  const [selectedEncounterId, setSelectedEncounterId] = useState<number | null>(null);
  const [coverageType, setCoverageType] = useState<'SELF_PAY' | 'INSURANCE'>('SELF_PAY');
  const [selectedInsuranceId, setSelectedInsuranceId] = useState<number | null>(null);
  const [depositModalOpen, setDepositModalOpen] = useState(false);
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [billingPendingQueueModalOpen, setBillingPendingQueueModalOpen] = useState(false);
  const [collectPaymentModalOpen, setCollectPaymentModalOpen] = useState(false);
  const [selectedChargeRowIds, setSelectedChargeRowIds] = useState<string[]>([]);
  const [paymentReceiptModal, setPaymentReceiptModal] = useState<{
    open: boolean;
    receipt: PaymentReceiptData | null;
    autoPrint?: boolean;
  }>({ open: false, receipt: null, autoPrint: false });
  const [chargeEstimatePrint, setChargeEstimatePrint] = useState<{
    open: boolean;
    estimate: ChargeEstimatePrintData | null;
  }>({ open: false, estimate: null });
  const [preAuthActionLoadingId, setPreAuthActionLoadingId] = useState<number | null>(null);
  const [canCloseCalculation, setCanCloseCalculation] = useState(true);
  const [billingRefreshPending, setBillingRefreshPending] = useState(false);
  const coverageManualEncounterIdRef = useRef<number | null>(null);
  const coverageResolvedEncounterIdRef = useRef<number | null>(null);

  const patientId = resolvePatientId(patient);

  const {
    facilityId,
    facilityCurrency,
    encounters,
    loadingEncounters,
    encountersReady,
    selectedEncounter,
    summary,
    loadingSummary,
    loadingBillingMetrics,
    loadingPsp,
    chargeRows,
    resolvedInvoiceId,
    invoiceAdjustments,
    loadingInvoiceContext,
    timelineEvents,
    rejectedPreAuthItems,
    pendingPreAuthItems,
    waseelCoverage,
    loadingWaseelCoverage,
    waseelCoverageError,
    walletBalance,
    reservedBalance,
    patientInsurances,
    loadingInsurances,
    encounterInvoiceDetails,
    refreshAll,
    loadingBillingWorkspace
  } = useBillingAccountingData({
    patient,
    selectedEncounterId,
    selectedInsuranceId,
    coverageType
  });

  const [refreshEncounterPreAuthorization, { isLoading: refreshingPreAuthorization }] =
    useRefreshEncounterPreAuthorizationMutation();
  const [payRejectedPreAuthorizationItemAsCash] =
    usePayRejectedPreAuthorizationItemAsCashMutation();
  const [cloneRejectedPreAuthorizationItem] =
    useCloneRejectedPreAuthorizationItemMutation();
  const [moveReviewedRejectionToPatient] =
    useMoveReviewedRejectionToPatientMutation();
  const [cancelServiceBeforeInvoice] = useCancelServiceBeforeInvoiceMutation();

  const authUser = useAppSelector(state => state.auth.user);
  const [getUserByLogin, { data: userByLogin }] = useLazyGetUserByLoginQuery();

  useEffect(() => {
    if (authUser?.login) {
      getUserByLogin(authUser.login);
    }
  }, [authUser?.login, getUserByLogin]);

  const [cancelServiceTarget, setCancelServiceTarget] =
    useState<UnifiedBillingChargeRow | null>(null);
  const [cancelServiceRecord, setCancelServiceRecord] = useState<{ reason: string }>({
    reason: ''
  });
  const [cancelServiceLoadingId, setCancelServiceLoadingId] = useState<number | null>(null);

  const [acceptPartialPreAuthorization] = useAcceptPartialPreAuthorizationMutation();
  const [cancelPatientService] = useDeletePatientServiceOrProductMutation();

  const facilityPrintInfo = useMemo(
    () => ({
      name:
        selectedFacility?.name ??
        selectedFacility?.facilityName ??
        'Healthcare Facility',
      address:
        selectedFacility?.facilityAddress ??
        selectedFacility?.address ??
        undefined,
      vatRegistrationNumber:
        selectedFacility?.vatRegistrationNumber ??
        selectedFacility?.vatNumber ??
        undefined,
      providerId:
        selectedFacility?.providerId ??
        (selectedFacility?.id != null ? String(selectedFacility.id) : undefined)
    }),
    [selectedFacility]
  );

  const displayedPatientInsurances = useMemo(
    () =>
      (patientInsurances ?? []).map(insurance => {
        const insuranceId = Number(
          insurance?.id ?? (insurance as { patientInsuranceId?: number })?.patientInsuranceId
        );

        if (
          selectedInsuranceId != null &&
          Number.isFinite(insuranceId) &&
          insuranceId === Number(selectedInsuranceId)
        ) {
          return overlayPatientInsuranceWithWaseelCoverage(insurance, waseelCoverage) ?? insurance;
        }

        return insurance;
      }),
    [patientInsurances, selectedInsuranceId, waseelCoverage]
  );

  useEffect(() => {
    dispatch(setPageCode('Operation_Module'));
    dispatch(setDivContent('Patient Billing'));
    return () => {
      dispatch(setPageCode(''));
      dispatch(setDivContent(''));
    };
  }, [dispatch]);

  useEffect(() => {
      const navigationState = location.state as {
          fromPage?: string;
          patient?: any;
          encounterId?: number;
      } | null;

      const allowedFromPages = [
          'BillingPendingQueue',
          'RegistrationPendingPayment'
      ];

      if (
          !navigationState?.fromPage ||
          !allowedFromPages.includes(navigationState.fromPage) ||
          !navigationState.patient ||
          navigationState.encounterId == null
      ) {
          return;
      }

      const targetPatientId = resolvePatientId(navigationState.patient);
      const targetEncounterId = Number(navigationState.encounterId);

      if (targetPatientId == null || !Number.isFinite(targetEncounterId)) {
          return;
      }

      navigationTargetPatientIdRef.current = targetPatientId;
      navigationTargetEncounterIdRef.current = targetEncounterId;

      setPatient(navigationState.patient);
      setSelectedEncounterId(targetEncounterId);
  }, [location.state]);

  useEffect(() => {
      const targetPatientId = navigationTargetPatientIdRef.current;
      const isNavigationPatient =
          targetPatientId != null && targetPatientId === patientId;

      if (isNavigationPatient) {
          navigationTargetPatientIdRef.current = null;

          setCoverageType('SELF_PAY');
          setSelectedInsuranceId(null);
          setSelectedChargeRowIds([]);
          setDepositModalOpen(false);
          setCollectPaymentModalOpen(false);
          setPaymentReceiptModal({
              open: false,
              receipt: null,
              autoPrint: false
          });
          setChargeEstimatePrint({ open: false, estimate: null });
          setPreAuthActionLoadingId(null);
          setCanCloseCalculation(true);
          setBillingRefreshPending(false);

          return;
      }

      // Patient from navigation state has not flushed yet (fresh mount race).
      // Keep the requested encounter selected until the target patient applies.
      if (targetPatientId != null) {
          return;
      }

      navigationTargetEncounterIdRef.current = null;
      setSelectedEncounterId(null);
      setCoverageType('SELF_PAY');
      setSelectedInsuranceId(null);
      setSelectedChargeRowIds([]);
      setDepositModalOpen(false);
      setCollectPaymentModalOpen(false);
      setPaymentReceiptModal({
          open: false,
          receipt: null,
          autoPrint: false
      });
      setChargeEstimatePrint({ open: false, estimate: null });
      setPreAuthActionLoadingId(null);
      setCanCloseCalculation(true);
      setBillingRefreshPending(false);
  }, [patientId]);

  useEffect(() => {
    const targetEncounterId = navigationTargetEncounterIdRef.current;

    if (targetEncounterId == null || patientId == null || !encountersReady) {
      return;
    }

    if (loadingEncounters) {
      return;
    }

    const matchedEncounter = encounters.find(
      encounter => Number(encounter.id) === Number(targetEncounterId)
    );

    if (matchedEncounter) {
      if (selectedEncounterId !== targetEncounterId) {
        setSelectedEncounterId(targetEncounterId);
      }
      navigationTargetEncounterIdRef.current = null;
      return;
    }

    navigationTargetEncounterIdRef.current = null;
    setSelectedEncounterId(null);
    dispatch(
      notify({
        msg: 'Encounter not found',
        sev: 'warning'
      })
    );
  }, [
    dispatch,
    encounters,
    encountersReady,
    loadingEncounters,
    patientId,
    selectedEncounterId
  ]);

  useEffect(() => {
    setSelectedChargeRowIds([]);
    setChargeEstimatePrint({ open: false, estimate: null });
  }, [selectedEncounterId]);

  useEffect(() => {
    if (selectedEncounterId == null) {
      coverageManualEncounterIdRef.current = null;
      coverageResolvedEncounterIdRef.current = null;
      setCoverageType('SELF_PAY');
      setSelectedInsuranceId(null);
      return;
    }

    if (
      coverageManualEncounterIdRef.current === selectedEncounterId ||
      coverageResolvedEncounterIdRef.current === selectedEncounterId
    ) {
      return;
    }

    if (loadingEncounters || selectedEncounter == null) {
      return;
    }

    const savedCoverage = String(selectedEncounter.coverageType ?? '')
      .trim()
      .toUpperCase();
    const savedInsuranceId = toNumber(selectedEncounter.patientInsuranceId, 0);

    if (savedCoverage === 'INSURANCE' || savedCoverage === 'SELF_PAY') {
      coverageResolvedEncounterIdRef.current = selectedEncounterId;
      setCoverageType(savedCoverage);

      if (savedCoverage === 'INSURANCE') {
        const invoiceInsuranceId = toNumber(
          encounterInvoiceDetails?.patientInsuranceId ??
            encounterInvoiceDetails?.eligibilitySnapshot?.patientInsuranceId,
          0
        );
        setSelectedInsuranceId(
          savedInsuranceId > 0
            ? savedInsuranceId
            : invoiceInsuranceId > 0
              ? invoiceInsuranceId
              : null
        );
      } else {
        setSelectedInsuranceId(null);
      }

      return;
    }

    if (
      encounterInvoiceDetails == null ||
      Number(encounterInvoiceDetails.encounterId) !== Number(selectedEncounterId)
    ) {
      return;
    }

    const invoiceCoverage = String(encounterInvoiceDetails.coverageType ?? '')
      .trim()
      .toUpperCase();

    if (invoiceCoverage === 'INSURANCE') {
      coverageResolvedEncounterIdRef.current = selectedEncounterId;
      const invoiceInsuranceId = toNumber(
        encounterInvoiceDetails.patientInsuranceId ??
          encounterInvoiceDetails.eligibilitySnapshot?.patientInsuranceId,
        0
      );
      setCoverageType('INSURANCE');
      setSelectedInsuranceId(invoiceInsuranceId > 0 ? invoiceInsuranceId : null);
      return;
    }

    const preparedItemCount = summary?.items?.length ?? 0;
    const insuranceRows = Array.isArray(patientInsurances) ? patientInsurances : [];

    if (loadingInsurances && insuranceRows.length === 0) {
      return;
    }

    if (preparedItemCount > 0) {
      coverageResolvedEncounterIdRef.current = selectedEncounterId;
      setCoverageType('SELF_PAY');
      setSelectedInsuranceId(null);
      return;
    }

    const defaultInsurance = pickDefaultPatientInsurance(insuranceRows);
    const defaultInsuranceId = patientInsuranceRecordId(defaultInsurance);

    coverageResolvedEncounterIdRef.current = selectedEncounterId;

    if (defaultInsuranceId != null) {
      setCoverageType('INSURANCE');
      setSelectedInsuranceId(defaultInsuranceId);
      return;
    }

    setCoverageType('SELF_PAY');
    setSelectedInsuranceId(null);
  }, [
    encounterInvoiceDetails,
    loadingEncounters,
    loadingInsurances,
    patientInsurances,
    selectedEncounter,
    selectedEncounterId,
    summary?.items?.length
  ]);

  const handleClosePatient = () => {
    navigationTargetPatientIdRef.current = null;
    navigationTargetEncounterIdRef.current = null;
    setPatient({ ...newApPatient });
    setSelectedEncounterId(null);
    setCoverageType('SELF_PAY');
    setSelectedInsuranceId(null);
    setSelectedChargeRowIds([]);
    setDepositModalOpen(false);
    setCollectPaymentModalOpen(false);
    setPaymentReceiptModal({ open: false, receipt: null, autoPrint: false });
    setChargeEstimatePrint({ open: false, estimate: null });
    setPreAuthActionLoadingId(null);
    setCanCloseCalculation(true);
    setBillingRefreshPending(false);
    setExpand(false);
  };

  const handleCollectRemaining = () => {
    const rowsNeedingPayment = chargeRows.filter(row => isRowCollectable(row));

    if (!rowsNeedingPayment.length) {
      dispatch(
        notify({
          msg: 'All services on this encounter are already settled.',
          sev: 'info'
        })
      );
      return;
    }

    if (isEncounterChargeCollectionComplete(summary, selectedEncounter)) {
      dispatch(
        notify({
          msg: 'Checkout is already complete for this encounter. Any invoice balance is collected from Invoices or Pay outstanding below.',
          sev: 'info'
        })
      );
      return;
    }

    setSelectedChargeRowIds(rowsNeedingPayment.map(row => row.id));
    setCollectPaymentModalOpen(true);
  };

  const handleConvertRejectedToCash = async () => {
    if (selectedEncounterId == null) {
      dispatch(notify({ msg: 'Select an encounter first.', sev: 'warning' }));
      return;
    }

    if (!rejectedPreAuthItems.length) {
      return;
    }

    setPreAuthActionLoadingId(-1);

    try {
      for (const item of rejectedPreAuthItems) {
        if (item.id == null || item.isBilled) {
          continue;
        }

        await payRejectedPreAuthorizationItemAsCash({
          encounterId: selectedEncounterId,
          patientServiceProductId: Number(item.id)
        }).unwrap();
      }

      await refreshAll();

      dispatch(
        notify({
          msg: 'Rejected services billed as full cash using the insurance price list.',
          sev: 'success'
        })
      );
    } catch (error: any) {
      dispatch(
        notify({
          msg:
            error?.data?.message ??
            error?.message ??
            'Unable to bill rejected services as cash.',
          sev: 'error'
        })
      );
    } finally {
      setPreAuthActionLoadingId(null);
    }
  };

  const handleRefreshPreAuthorization = async () => {
    if (selectedEncounterId == null) {
      dispatch(notify({ msg: 'Select an encounter first.', sev: 'warning' }));
      return;
    }

    setBillingRefreshPending(true);

    try {
      const result = await refreshEncounterPreAuthorization({
        encounterId: selectedEncounterId
      }).unwrap();

      setCanCloseCalculation(result.canCloseCalculation !== false);
      await refreshAll();

      dispatch(
        notify({
          msg:
            result.message ??
            'Pre-authorization statuses refreshed.',
          sev: result.canCloseCalculation === false ? 'warning' : 'success'
        })
      );
    } catch (error: any) {
      dispatch(
        notify({
          msg:
            error?.data?.message ??
            error?.message ??
            'Unable to refresh pre-authorization status.',
          sev: 'error'
        })
      );
    } finally {
      setBillingRefreshPending(false);
    }
  };

  const handlePayRejectedAsCash = async (patientServiceProductId: number) => {
    if (selectedEncounterId == null) {
      return;
    }

    setPreAuthActionLoadingId(patientServiceProductId);

    try {
      await payRejectedPreAuthorizationItemAsCash({
        encounterId: selectedEncounterId,
        patientServiceProductId
      }).unwrap();

      await refreshAll();

      dispatch(
        notify({
          msg: 'Service billed as full cash using the insurance price list.',
          sev: 'success'
        })
      );
    } catch (error: any) {
      dispatch(
        notify({
          msg:
            error?.data?.message ??
            error?.message ??
            'Unable to bill this rejected service as cash.',
          sev: 'error'
        })
      );
    } finally {
      setPreAuthActionLoadingId(null);
    }
  };

  const handleOpenCancelService = (row: UnifiedBillingChargeRow) => {
    setCancelServiceRecord({ reason: '' });
    setCancelServiceTarget(row);
  };

  const handleCancelServiceBeforeInvoice = async () => {
    const patientServiceProductId = cancelServiceTarget?.patientServiceProductId;
    const reason = cancelServiceRecord.reason?.trim();

    if (patientServiceProductId == null || !reason) {
      return;
    }

    setCancelServiceLoadingId(patientServiceProductId);

    try {
      await cancelServiceBeforeInvoice({
        patientServiceProductId,
        reason
      }).unwrap();

      setCancelServiceTarget(null);
      setSelectedChargeRowIds([]);
      await refreshAll();

      dispatch(
        notify({
          msg: 'Service cancelled and billing recalculated.',
          sev: 'success'
        })
      );
    } catch (error: any) {
      dispatch(
        notify({
          msg:
            error?.data?.message ??
            error?.data?.detail ??
            error?.message ??
            'Unable to cancel this service.',
          sev: 'error'
        })
      );
    } finally {
      setCancelServiceLoadingId(null);
    }
  };

  /**
   * The patient accepts a partial approval: insurance pays the approved amount and the
   * patient pays the difference. The other choice is "Cancel service".
   */
  const handleAcceptPartial = async (patientServiceProductId: number) => {
    if (selectedEncounterId == null) {
      return;
    }

    setPreAuthActionLoadingId(patientServiceProductId);

    try {
      await acceptPartialPreAuthorization({
        encounterId: selectedEncounterId,
        patientServiceProductId
      }).unwrap();

      await refreshAll();

      dispatch(
        notify({
          msg: 'Partial approval accepted: insurance pays the approved amount, the patient pays the rest.',
          sev: 'success'
        })
      );
    } catch (error) {
      dispatch(
        notify({
          msg: extractApiErrorMessage(error) || 'Unable to accept the partial approval.',
          sev: 'error'
        })
      );
    } finally {
      setPreAuthActionLoadingId(null);
    }
  };

  /** Accounting review: the rejected amount of a line the patient already paid moves to the patient. */
  const handleMoveRejectionToPatient = async (patientServiceProductId: number) => {
    if (selectedEncounterId == null) {
      return;
    }

    setPreAuthActionLoadingId(patientServiceProductId);

    try {
      await moveReviewedRejectionToPatient({
        encounterId: selectedEncounterId,
        patientServiceProductId
      }).unwrap();

      await refreshAll();

      dispatch(
        notify({
          msg: 'The rejected amount moved to the patient.',
          sev: 'success'
        })
      );
    } catch (error: any) {
      dispatch(
        notify({
          msg:
            error?.data?.message ??
            error?.message ??
            'Unable to move the rejected amount to the patient.',
          sev: 'error'
        })
      );
    } finally {
      setPreAuthActionLoadingId(null);
    }
  };

  const handleClonePreAuthorization = async (patientServiceProductId: number) => {
    if (selectedEncounterId == null) {
      return;
    }

    setPreAuthActionLoadingId(patientServiceProductId);

    try {
      await cloneRejectedPreAuthorizationItem({
        encounterId: selectedEncounterId,
        patientServiceProductId
      }).unwrap();

      setCanCloseCalculation(false);
      await refreshAll();

      dispatch(
        notify({
          msg: 'A new pre-authorization request was created.',
          sev: 'success'
        })
      );
    } catch (error: any) {
      dispatch(
        notify({
          msg:
            error?.data?.message ??
            error?.message ??
            'Unable to clone pre-authorization for this service.',
          sev: 'error'
        })
      );
    } finally {
      setPreAuthActionLoadingId(null);
    }
  };

  /**
   * The patient declines a rejected / partially approved service: the line is cancelled
   * (soft cancel, nothing is charged).
   */
  const handleCancelPreAuthService = async (patientServiceProductId: number) => {
    if (selectedEncounterId == null) {
      return;
    }

    setPreAuthActionLoadingId(patientServiceProductId);

    try {
      await cancelPatientService({
        id: patientServiceProductId,
        encounterId: selectedEncounterId
      }).unwrap();

      await refreshAll();

      dispatch(
        notify({
          msg: 'Service cancelled. Nothing was charged to the patient.',
          sev: 'success'
        })
      );
    } catch (error: any) {
      dispatch(
        notify({
          msg: error?.data?.message ?? error?.message ?? 'Unable to cancel this service.',
          sev: 'error'
        })
      );
    } finally {
      setPreAuthActionLoadingId(null);
    }
  };

  const selectedChargeRows = useMemo(
    () => chargeRows.filter(row => selectedChargeRowIds.includes(row.id)),
    [chargeRows, selectedChargeRowIds]
  );

  const selectedInsurance = useMemo(
    () =>
      displayedPatientInsurances.find(insurance => {
        const insuranceId = Number(
          insurance?.id ?? (insurance as { patientInsuranceId?: number })?.patientInsuranceId
        );
        return (
          selectedInsuranceId != null &&
          Number.isFinite(insuranceId) &&
          insuranceId === Number(selectedInsuranceId)
        );
      }) ?? null,
    [displayedPatientInsurances, selectedInsuranceId]
  );

  const handlePrintChargeEstimate = () => {
    if (!chargeRows.length) {
      dispatch(
        notify({
          msg: 'No services or products to print for this encounter.',
          sev: 'info'
        })
      );
      return;
    }

    setChargeEstimatePrint({
      open: true,
      estimate: buildChargeEstimatePrintData({
        rows: chargeRows,
        patient,
        encounter: selectedEncounter,
        encounterDetails: encounterInvoiceDetails,
        facility: facilityPrintInfo,
        coverageType,
        insurance: selectedInsurance,
        encounterId: selectedEncounterId,
        currency: summary.currency ?? facilityCurrency
      })
    });
  };

  const departmentId = useMemo(
    () =>
      toNumber(
        selectedEncounter?.departmentId ??
          (selectedEncounter as { department?: { id?: number } })?.department?.id,
        0
      ) || null,
    [selectedEncounter]
  );

  const encounterRemainingToPay = useMemo(() => {
    if (loadingBillingWorkspace) {
      return null;
    }

    if (invoiceAdjustments != null) {
      return Number(invoiceAdjustments.outstandingBalance ?? 0);
    }

    return computeEncounterRemainingToPay(summary, chargeRows);
  }, [summary, chargeRows, invoiceAdjustments, loadingBillingWorkspace]);

  const selectedEncounterLabel = useMemo(
    () => formatEncounterDisplayLabel(selectedEncounter),
    [selectedEncounter]
  );

  const encounterClosedForBilling = useMemo(
    () =>
      isEncounterClosedForBilling(selectedEncounter, {
        chargeRows
      }),
    [selectedEncounter, chargeRows]
  );

  const chargeCollectionComplete = useMemo(
    () => isEncounterChargeCollectionComplete(summary, selectedEncounter),
    [summary, selectedEncounter]
  );

  const billingServicesLocked = useMemo(
    () => isBillingServicesLocked(summary, selectedEncounter, chargeRows),
    [summary, selectedEncounter, chargeRows]
  );

  const billingWorkspaceLoading =
    loadingBillingWorkspace || billingRefreshPending || refreshingPreAuthorization;

  const billingChargeFinalized = chargeCollectionComplete;

  const canCancelServicesBeforeInvoice =
    Boolean(userByLogin?.canCancelServiceBeforeInvoice) &&
    resolvedInvoiceId == null &&
    !encounterHasInvoice(summary);

  const preAuthBlocksCheckout = useMemo(
    () =>
      coverageType === 'INSURANCE' &&
      (pendingPreAuthItems.length > 0 || canCloseCalculation === false),
    [canCloseCalculation, coverageType, pendingPreAuthItems.length]
  );

  useEffect(() => {
    if (coverageType !== 'INSURANCE') {
      setCanCloseCalculation(true);
      return;
    }

    setCanCloseCalculation(pendingPreAuthItems.length === 0);
  }, [coverageType, pendingPreAuthItems.length, selectedEncounterId]);

  useEffect(() => {
    if (billingServicesLocked) {
      setSelectedChargeRowIds([]);
      setCollectPaymentModalOpen(false);
    }
  }, [billingServicesLocked, selectedEncounterId]);

  const billingWorkspace = useMemo(
    () => (
      <div className="billing-accounting">
        <div className="billing-accounting__header">
          <div>
            <Text weight="semibold" size="lg">
              Billing workspace
            </Text>
            <div className="billing-accounting__subtitle">
              Step 1: prepare & calculate · Step 2: collect payment · Step 3: checkout & close
              {selectedEncounterLabel ? (
                <>
                  {' '}
                  · Encounter {selectedEncounterLabel}: remaining to pay{' '}
                  {billingWorkspaceLoading || selectedEncounterId == null || encounterRemainingToPay == null
                    ? '—'
                    : formatMoney(
                        encounterRemainingToPay,
                        summary.currency ?? facilityCurrency
                      )}
                </>
              ) : null}
            </div>
          </div>
          <div className="billing-accounting__actions">
            <MyButton
              prefixIcon={() => <FontAwesomeIcon icon={faWallet} />}
              onClick={() => setBillingPendingQueueModalOpen(true)}>
              Billing Pending Queue
            </MyButton>

            <MyButton
              prefixIcon={() => <FontAwesomeIcon icon={faWallet} />}
              onClick={() => setDepositModalOpen(true)}
              disabled={patientId == null}
            >
              {WALLET_DEPOSIT_BUTTON_LABEL}
            </MyButton>

            <MyButton onClick={() => refreshAll()} disabled={patientId == null}>
              Refresh
            </MyButton>
          </div>
        </div>

        <BillingSummaryCards
          summary={summary}
          walletAvailable={walletBalance}
          loading={
            selectedEncounterId == null ||
            billingWorkspaceLoading ||
            loadingInvoiceContext
          }
          currency={summary.currency ?? facilityCurrency}
          chargeRows={chargeRows}
          invoiceAdjustments={invoiceAdjustments}
        />

        <EncounterSettlementBanner
          summary={summary}
          currency={summary.currency ?? facilityCurrency}
          chargeRows={chargeRows}
          loading={selectedEncounterId == null || billingWorkspaceLoading}
        />

        <CashFallbackBanner
          rejectedItems={rejectedPreAuthItems}
          converting={preAuthActionLoadingId === -1}
          onConvertToCash={handleConvertRejectedToCash}
        />

        <div className="billing-accounting__grid">
          <div className="billing-accounting__panel">
            <div className="billing-accounting__panel-title">Encounters</div>
            <EncounterSelector
              encounters={encounters}
              selectedEncounterId={selectedEncounterId}
              loading={loadingEncounters}
              onSelect={setSelectedEncounterId}
              remainingToPay={encounterRemainingToPay ?? 0}
              remainingLoading={selectedEncounterId == null || billingWorkspaceLoading}
              currency={summary.currency ?? facilityCurrency}
            />
          </div>

          <div className="billing-accounting__main-stack">
            <div className="billing-accounting__panel">
              <div className="billing-accounting__panel-title">
                Prepare & calculate
                <span className="billing-accounting__badge">Step 1</span>
              </div>
              <PrepareServicesPanel
                patientId={patientId}
                encounterId={selectedEncounterId}
                departmentId={departmentId}
                specialty={selectedEncounter?.specialty}
                practitionerId={
                  toNumber(
                    selectedEncounter?.practitionerId ??
                      (selectedEncounter as { practitioner?: { id?: number } })?.practitioner?.id,
                    0
                  ) || null
                }
                facilityId={facilityId != null ? Number(facilityId) : null}
                currency={summary.currency ?? facilityCurrency}
                summary={summary}
                coverageType={coverageType}
                selectedInsuranceId={selectedInsuranceId}
                patientInsurances={displayedPatientInsurances}
                onCoverageTypeChange={nextCoverage => {
                  coverageManualEncounterIdRef.current = selectedEncounterId;
                  coverageResolvedEncounterIdRef.current = selectedEncounterId;
                  setCoverageType(nextCoverage);

                  if (nextCoverage === 'SELF_PAY') {
                    setSelectedInsuranceId(null);
                    return;
                  }

                  setSelectedInsuranceId(currentId => {
                    if (currentId != null) {
                      return currentId;
                    }

                    return patientInsuranceRecordId(
                      pickDefaultPatientInsurance(
                        Array.isArray(patientInsurances) ? patientInsurances : []
                      )
                    );
                  });
                }}
                onInsuranceChange={insuranceId => {
                  coverageManualEncounterIdRef.current = selectedEncounterId;
                  coverageResolvedEncounterIdRef.current = selectedEncounterId;
                  setSelectedInsuranceId(insuranceId);
                }}
                onPrepared={refreshAll}
                chargeRows={chargeRows}
                loadingBillingMetrics={billingWorkspaceLoading}
                readOnly={billingChargeFinalized || preAuthBlocksCheckout}
              />
            </div>

            <div className="billing-accounting__panel">
              <div className="billing-accounting__panel-title">
                <div className="billing-accounting__panel-title-main">
                  All services & products
                  <span className="billing-accounting__badge">
                    Step 2 · {billingWorkspaceLoading ? '…' : `${chargeRows.length} lines`}
                  </span>
                </div>
                <MyButton
                  appearance="ghost"
                  prefixIcon={() => <FontAwesomeIcon icon={faPrint} />}
                  disabled={billingWorkspaceLoading || chargeRows.length === 0}
                  onClick={handlePrintChargeEstimate}
                >
                  Print unofficial estimate
                </MyButton>
              </div>
              {coverageType === 'INSURANCE' && (
                <PreAuthorizationReadinessAlert encounterId={selectedEncounterId} onSent={refreshAll} />
              )}
              <PreAuthorizationBillingControls
                visible={coverageType === 'INSURANCE' && selectedEncounterId != null}
                pendingCount={pendingPreAuthItems.length}
                canCloseCalculation={canCloseCalculation}
                refreshing={refreshingPreAuthorization}
                disabled={billingServicesLocked}
                onRefresh={handleRefreshPreAuthorization}
              />
              <BillingChargesTable
                rows={chargeRows}
                billingSummary={summary}
                loading={billingWorkspaceLoading}
                currency={summary.currency ?? facilityCurrency}
                chargeClosed={billingChargeFinalized}
                disabled={billingServicesLocked}
                selectedRowIds={selectedChargeRowIds}
                onSelectionChange={setSelectedChargeRowIds}
                onCollectPayment={() => setCollectPaymentModalOpen(true)}
                showPreAuthActions={coverageType === 'INSURANCE'}
                preAuthActionLoadingId={preAuthActionLoadingId}
                onPayRejectedAsCash={handlePayRejectedAsCash}
                onAcceptPartial={handleAcceptPartial}
                onClonePreAuthorization={handleClonePreAuthorization}
                onMoveRejectionToPatient={handleMoveRejectionToPatient}
                canCancelServices={canCancelServicesBeforeInvoice}
                cancelServiceLoadingId={cancelServiceLoadingId}
                onCancelServiceBeforeInvoice={handleOpenCancelService}
                onCancelService={handleCancelPreAuthService}
              />
            </div>

            <div className="billing-accounting__panel">
              <div className="billing-accounting__panel-title">
                Checkout & settlement
                <span className="billing-accounting__badge">Step 3</span>
              </div>
              <BillingCheckoutPanel
                summary={summary}
                encounterId={selectedEncounterId}
                currency={summary.currency ?? facilityCurrency}
                coverageType={coverageType}
                chargeRows={chargeRows}
                encounterClosedForBilling={encounterClosedForBilling}
                chargeCollectionComplete={chargeCollectionComplete}
                invoiceId={resolvedInvoiceId}
                invoiceAdjustments={invoiceAdjustments}
                walletBalance={walletBalance}
                walletReserved={reservedBalance}
                loadingBillingMetrics={billingWorkspaceLoading}
                preAuthBlocksCheckout={preAuthBlocksCheckout}
                onCompleted={refreshAll}
                onCollectRemaining={handleCollectRemaining}
                onInvoicePaid={refreshAll}
              />
            </div>

            <div className="billing-accounting__panel">
              <div className="billing-accounting__panel-title">Waseel eligibility</div>
              <WaseelCoveragePanel
                coverageType={coverageType}
                selectedInsuranceId={selectedInsuranceId}
                waseelCoverage={waseelCoverage}
                loading={billingWorkspaceLoading && waseelCoverage == null}
                hasError={waseelCoverageError}
                currency={summary.currency ?? facilityCurrency}
              />
            </div>
          </div>
        </div>
      </div>
    ),
    [
      chargeRows,
      canCloseCalculation,
      coverageType,
      departmentId,
      encounters,
      facilityCurrency,
      facilityId,
      handleClonePreAuthorization,
      handleMoveRejectionToPatient,
      handleConvertRejectedToCash,
      canCancelServicesBeforeInvoice,
      cancelServiceLoadingId,
      handlePayRejectedAsCash,
      handlePrintChargeEstimate,
      handleRefreshPreAuthorization,
      loadingEncounters,
      loadingPsp,
      loadingSummary,
      loadingWaseelCoverage,
      patientId,
      patientInsurances,
      displayedPatientInsurances,
      pendingPreAuthItems.length,
      preAuthActionLoadingId,
      preAuthBlocksCheckout,
      refreshAll,
      refreshingPreAuthorization,
      rejectedPreAuthItems,
      reservedBalance,
      selectedChargeRowIds,
      selectedEncounter,
      selectedEncounterId,
      selectedInsuranceId,
      encounterRemainingToPay,
      loadingBillingWorkspace,
      billingWorkspaceLoading,
      billingServicesLocked,
      billingChargeFinalized,
      chargeCollectionComplete,
      encounterClosedForBilling,
      resolvedInvoiceId,
      invoiceAdjustments,
      selectedEncounterLabel,
      summary,
      walletBalance,
      waseelCoverage,
      waseelCoverageError
    ]
  );

  const tabData = [
    {
      title: 'Billing',
      content: billingWorkspace
    },
    {
      title: 'Invoices',
      content: (
        <Invoices
          patient={patient}
          walletBalance={walletBalance}
        />
      )
    },
    {
      title: 'Issued Documents',
      content: <Receipt patient={patient} />
    },
    {
      title: 'Accounting Dashboard',
      content: (
        <PatientFinancialDashboardTab
          patient={patient}
          currency={summary.currency ?? facilityCurrency}
        />
      )
    }
  ];

  const direction = localStorage.getItem('direction') || 'LTR';
  const isRTL = direction === 'RTL';

  return (
    <div className="container billing-accounting-page" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="left-box" style={{ width: '100%' }}>
        {!patient?.id && (
          <SectionContainer
            title="Search patient"
            content={
              <div className="billing-accounting__subtitle">
                Select a patient to review treatment start, charge history, Waseel coverage, and
                wallet balance.
              </div>
            }
          />
        )}
        <MyTab key={patientId ?? 'no-patient'} data={tabData} lazy />
      </div>

      {patient?.id ? (
        <div className="right-box billing-accounting-page__sidebar">
          <PatientBillingSide
            patient={patient}
            onDeposit={() => setDepositModalOpen(true)}
            onRefund={() => setRefundModalOpen(true)}
            onClearPatient={handleClosePatient}
          />
          <div className="billing-accounting billing-accounting__sidebar-timeline">
            <div className="billing-accounting__panel">
              <div className="billing-accounting__panel-title">
                Billing timeline
                {selectedEncounterLabel && (
                  <span className="billing-accounting__badge">
                    Encounter {selectedEncounterLabel}
                  </span>
                )}
              </div>
              <BillingTimeline
                events={timelineEvents}
                loading={
                  selectedEncounterId != null && (loadingSummary || loadingPsp)
                }
              />
            </div>
          </div>
        </div>
      ) : (
          <ProfileSidebar
            expand={expand}
            setExpand={setExpand}
            windowHeight={windowHeight}
            setLocalPatient={setPatient}
            refetchData={refetchData}
            setRefetchData={setRefetchData}
          />
      )}

      {patientId != null && (
        <>
          <WalletDepositModal
            open={depositModalOpen}
            onClose={() => setDepositModalOpen(false)}
            patientId={patientId}
            patient={patient}
            encounter={selectedEncounter}
            encounterId={selectedEncounterId}
            facilityId={facilityId != null ? Number(facilityId) : null}
            currency={summary.currency ?? facilityCurrency}
            onDeposited={refreshAll}
            onReceiptReady={receipt =>
              setPaymentReceiptModal({
                open: true,
                receipt,
                autoPrint: true
              })
            }
          />
          <WalletRefundModal
            open={refundModalOpen}
            onClose={() => setRefundModalOpen(false)}
            patientId={patientId}
            patient={patient}
            encounter={selectedEncounter}
            encounterId={selectedEncounterId}
            facilityId={facilityId != null ? Number(facilityId) : null}
            currency={summary.currency ?? facilityCurrency}
            walletAvailable={walletBalance}
            walletReserved={reservedBalance}
            onRefunded={refreshAll}
            onReceiptReady={receipt =>
              setPaymentReceiptModal({
                open: true,
                receipt,
                autoPrint: true
              })
            }
          />
          <CollectPaymentModal
            open={collectPaymentModalOpen}
            onClose={() => setCollectPaymentModalOpen(false)}
            patientId={patientId}
            patient={patient}
            encounter={selectedEncounter}
            encounterId={selectedEncounterId}
            facilityId={facilityId != null ? Number(facilityId) : null}
            currency={summary.currency ?? facilityCurrency}
            walletBalance={walletBalance}
            reservedBalance={sumEncounterReservedAmount(summary)}
            billingSummary={summary}
            selectedRows={selectedChargeRows}
            onCollected={() => {
              setSelectedChargeRowIds([]);
              void refreshAll();
            }}
          />
          <CancellationModal
            open={cancelServiceTarget != null}
            setOpen={(open: boolean) => {
              if (!open && cancelServiceLoadingId == null) {
                setCancelServiceTarget(null);
              }
            }}
            handleCancle={handleCancelServiceBeforeInvoice}
            object={cancelServiceRecord}
            setObject={setCancelServiceRecord}
            fieldName="reason"
            fieldLabel={`Cancellation reason${
              cancelServiceTarget?.itemName ? ` (${cancelServiceTarget.itemName})` : ''
            }`}
            title="Service Cancellation"
            statusField="cancelStatus"
            required
          />
          <PaymentReceiptModal
            open={paymentReceiptModal.open}
            receipt={paymentReceiptModal.receipt}
            autoPrint={paymentReceiptModal.autoPrint}
            onClose={() =>
              setPaymentReceiptModal({
                open: false,
                receipt: null,
                autoPrint: false
              })
            }
          />
          <ChargeEstimatePrintModal
            open={chargeEstimatePrint.open}
            estimate={chargeEstimatePrint.estimate}
            onClose={() => setChargeEstimatePrint({ open: false, estimate: null })}
          />


        </>
      )}


                <BillingPendingQueueModal
            open={billingPendingQueueModalOpen}
            setOpen={setBillingPendingQueueModalOpen}
            />
    </div>
  );
};

export default Accounting;
