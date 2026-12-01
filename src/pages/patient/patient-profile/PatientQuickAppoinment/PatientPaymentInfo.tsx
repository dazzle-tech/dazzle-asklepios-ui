import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState
} from 'react';

import {
  Checkbox,
  Form,
  Loader,
  Message,
  Panel,
  Tag,
  Toggle
} from 'rsuite';

import MyBadgeStatus from '@/components/MyBadgeStatus/MyBadgeStatus';
import MyButton from '@/components/MyButton/MyButton';
import MyInput from '@/components/MyInput';
import MyModal from '@/components/MyModal/MyModal';
import MyTable from '@/components/MyTable';
import UncoveredInsuranceWarning from '@/components/UncoveredInsuranceWarning';
import {
  ColumnConfig
} from '@/components/MyTable/MyTable';
import Translate from '@/components/Translate';

import {
  useAppDispatch,
  useAppSelector
} from '@/hooks';

import {
  useEnumOptions
} from '@/services/enumsApi';
import {
  useLazyGetUserByLoginQuery
} from '@/services/userService';

import {
  BILLING_PAYMENT_METHOD_LABELS,
  capPaymentToBalance,
  isHeldForPreAuthorization,
  mergeBillingPaymentMethodOptions,
  roundMoney
} from '@/pages/billing-module/accounting/utils/billingAccountingUtils';

import {
  getEnteredPaymentAmount,
  useCreditCardMachinePayment
} from '@/utils/cardMachinePayment';
import { isCreditCardPaymentMethod }
  from '@/pages/billing-module/accounting/utils/billingAccountingUtils';

import {
  useGetFacilityByIdQuery
} from '@/services/security/facilityService';

import {
  useGetServicesByDepartmentQuery
} from '@/services/setup/serviceService';

import {
  useGetProceduresByDepartmentQuery
} from '@/services/setup/procedure/procedureService';

import {
  useGetPractitionerByIdQuery
} from '@/services/setup/practitioner/PractitionerService';

import {
  useGetInsurancesByPatientQuery
} from '@/services/patients/patientInsurancesService';
import { useGetPayorByIdQuery } from '@/services/setup/payer/PayorService';

import { extractPatientInsurancesList,
  getTodayServiceDate,
  resolveDisplayedEligibilityStatus,
  resolveExpirationEligibilityStatus,
  shouldShowCheckEligibilityAction
} from '../cchiMappers';
import { useResolveCoverageContractQuery } from '@/services/setup/coverageManagement/coverageManagementService';
import { patientInsuranceRecordId, pickDefaultPatientInsurance } from '../insuranceDisplayUtils';

import { useCheckEligibilityMutation } from '@/services/waseel-integration/eligibilityService';
import CoverageContractTermsSummary from './CoverageContractTermsSummary';

import {
  useCreateAdvancePaymentMutation,
  useGetEncounterBillingSummaryQuery,
  useGetWaseelCoverageQuery,
  usePrepareDefaultServicesMutation,
  usePreviewDefaultServicesPricingMutation
} from '@/services/billing/billingTransactionService';

import { useGetPatientLedgerSummaryQuery } from '@/services/encounters/patientPaymentsService';
import { useGetEncounterByIdQuery, useGetEncounterCoverageQuery } from '@/services/encounters/patientEncounterService';
import {
  isFollowUpEncounterReason,
  resolveEncounterCreatedDate,
  resolveFollowUpEncounterId,
  shouldSkipDefaultServicesForFollowUpReview
} from '@/utils/followUpReviewDefaultServices';

import {
  resolvePatientDisplayName,
  resolvePatientWalletAvailable,
  resolvePatientWalletReserved,
  resolvePaymentReceiptNumber
} from '@/pages/billing-module/accounting/utils/billingAccountingUtils';

import {
  newCreateAdvancePaymentRequest,
  newEncounterBillingSummary,
  newPatientInsurance
} from '@/types/model-types-constructor-new';

import WaseelCoverageDetailsView from '@/components/waseel/WaseelCoverageDetailsView';
import CoverageLetterPanel from '@/components/coverageLetter/CoverageLetterPanel';
import { overlayPatientInsuranceWithWaseelCoverage } from '@/utils/waseelCoverageDisplay';

import type {
  BillingCoverageType,
  CreateAdvancePaymentRequest,
  EncounterBillingItemSummary,
  EncounterBillingSummary,
  PatientInsurance,
  PrepareDefaultServicesRequest,
  WaseelCoverageDetails
} from '@/types/model-types-new';

import {
  notify
} from '@/utils/uiReducerActions';
import PreAuthorizationAlertModal from '@/pages/billing-module/accounting/components/PreAuthorizationAlertModal';

import './style.less';

import {
  buildPreviewChargeLines,
  computePreviewBillingTotals,
  filterPayableServiceRows,
  formatBillingItemType,
  getUnpaidSummaryItems,
  getLineDueAmount,
  hasCalculatedSummary,
  isDefaultServicePayable,
  isEncounterFullyPaid,
  resolveBillingItemName,
  resolvePatientTaxAmount,
  resolvePatientOutstandingAmount,
  type PaymentReceiptData
} from './paymentPreviewUtils';
import {
  defaultRowKey,
  isBilledItemOfRow,
  pricedResultKey,
  summaryItemKey,
  toDefaultBillingRequestItems,
  type DefaultBillingItemType
} from './defaultBillingRows';
import { formatEnumString, extractEligibilityErrorMessage } from '@/utils';
import PaymentReceiptModal from './PaymentReceiptModal';

type DefaultServiceRow = {
  id: string;
  billingItemType: DefaultBillingItemType;
  itemId: number;
  serviceType: string;
  serviceName: string;
  selected: boolean;
  isExempted: boolean;
  quantity: number;
  sequence: number;
  setupPrice?: number | null;
  calculatedPrice?: number | null;
  priceSource?: string | null;
  priceListItemCode?: string | null;
  patientShare?: number | null;
  insuranceShare?: number | null;
  previewGrossAmount?: number | null;
  previewDiscountAmount?: number | null;
  previewTaxAmount?: number | null;
  previewNetAmount?: number | null;
  requiresCashConfirmation?: boolean;
  cashUnitPrice?: number | null;
  notCoveredReason?: string | null;
  preAuthorizationRequired?: boolean;
  contractCashReason?: string | null;
};

type BillingFormState = {
  coverageType: BillingCoverageType;
  patientInsuranceId: number | string | null;

  paymentAmount: number;
  paymentMethodId: number | null;
  paymentMethodCode: string;

  authorizationCode: string;
  processorReference: string;
  cardLastFour: string;
  bankReference: string;
  cashRegisterId: number | null;
  notes: string;
  payZeroNow: boolean;

  manualCardEntry: boolean;
  manualCardPanNumber: string;
  manualCardTransactionId: string;
};

export type PatientPaymentInfoHandle = {
  confirm: () => Promise<boolean>;
  clear: () => void;
  validate: () => boolean;
  wasPayZeroNowConfirmed: () => boolean;
  getPaymentAmount: () => number;
  getPaymentMethodCode: () => string;
};

type PatientPaymentInfoProps = {
  localPatient?: any;
  localEncounter?: any;
  isReadOnly?: boolean;
  showInternalButtons?: boolean;

  payment?: any;
  setPayment?: (value: any) => void;

  patientInsurance?: PatientInsurance;
  setPatientInsurance?: (
    value:
      PatientInsurance
  ) => void;

  onPaymentSaved?: () =>
    void | Promise<void>;

  onReceiptReady?: (
    receipt: PaymentReceiptData
  ) => void;

  onReceiptClosed?: () => void;

  onPaymentDeferred?: () => void;

  onNothingToPay?: () => void;

  onViewOnlyChange?: (
    viewOnly: boolean
  ) => void;

  onConfirmingChange?: (
    confirming: boolean
  ) => void;

  onCreditCardPaymentAmount?: (
    amount: number
  ) => void | Promise<void>;
};

const initialFormState:
BillingFormState = {
  coverageType:
    'SELF_PAY',

  patientInsuranceId:
    null,

  paymentAmount:
    0,

  paymentMethodId:
    null,

  paymentMethodCode:
    '',

  authorizationCode:
    '',

  processorReference:
    '',

  cardLastFour:
    '',

  bankReference:
    '',

  cashRegisterId:
    null,

  notes:
    '',

  payZeroNow:
    false,

  manualCardEntry:
    false,

  manualCardPanNumber:
    '',

  manualCardTransactionId:
    ''
};

const toBillingCoverageType = (
  value: unknown
): BillingCoverageType | null => {
  const normalized =
    String(value ?? '')
      .trim()
      .toUpperCase();

  if (normalized === 'INSURANCE') {
    return 'INSURANCE';
  }

  if (normalized === 'SELF_PAY') {
    return 'SELF_PAY';
  }

  if (normalized === 'COVERAGE_LETTER') {
    return 'COVERAGE_LETTER';
  }

  return null;
};

/** A payer carries part of the bill: insurance or coverage letter. */
const isPayerCoverageType = (
  value: BillingCoverageType | null | undefined
): boolean =>
  value === 'INSURANCE' ||
  value === 'COVERAGE_LETTER';

const toPositiveId = (
  value: unknown
): number | null => {
  const parsed =
    Number(value);

  if (
    !Number.isFinite(parsed) ||
    parsed <= 0
  ) {
    return null;
  }

  return parsed;
};

const makeRequestId =
  (prefix: string) =>
    `${prefix}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 10)}`;

const resolvePaymentCategory =
  (
    paymentMethodCode: string
  ): string => {
    switch (
      paymentMethodCode
    ) {
      case 'CASH':
        return 'CASH';
      case 'CREDIT_CARD':
      case 'CREDIT_DEBIT_CARD':
        return 'CARD';
      case 'CHEQUE':
        return 'CHEQUE';
      case 'BANK_TRANSFER':
        return 'BANK_TRANSFER';
      case 'DEDUCT_FROM_FREE_BALANCE':
        return 'WALLET';
      case 'INSURANCE_COVERAGE':
        return 'INSURANCE';
      default:
        return 'OTHER';
    }
  };

const formatMoney =
  (
    amount: number | null | undefined,
    currency?: string | null
  ) => {
    const value =
      Number.isFinite(
        Number(amount)
      )
        ? Number(amount)
        : 0;

    const formatted =
      value.toLocaleString(
        undefined,
        {
          minimumFractionDigits:
            2,
          maximumFractionDigits:
            2
        }
      );

    return currency
      ? `${formatted} ${currency}`
      : formatted;
  };

const computeDiscountFactor = (
  row: EncounterBillingItemSummary
) => {
  const quantity = Number(row.quantity ?? 0);
  const unitPrice = Number(row.unitPrice ?? 0);
  const baseAmount = quantity * unitPrice;

  if (baseAmount <= 0) {
    return 1;
  }

  const grossAmount = Number(row.grossAmount ?? 0);
  const discountAmount = Number(row.discountAmount ?? 0);
  const afterDiscount = grossAmount - discountAmount;

  return Number(
    (afterDiscount / baseAmount).toFixed(4)
  );
};

const toNumber =
  (
    value: unknown,
    defaultValue = 0
  ) => {
    const parsed =
      Number(value);

    return Number.isFinite(parsed)
      ? parsed
      : defaultValue;
  };

const extractResponseList =
  (response: any): any[] => {
    if (
      Array.isArray(response)
    ) {
      return response;
    }

    if (
      Array.isArray(
        response?.data
      )
    ) {
      return response.data;
    }

    if (
      Array.isArray(
        response?.data?.data
      )
    ) {
      return response.data.data;
    }

    if (
      Array.isArray(
        response?.object
      )
    ) {
      return response.object;
    }

    return [];
  };

const normalizeError =
  (error: any) => {
    if (error?.data?.userCancelledUncoveredCash || error?.error?.data?.userCancelledUncoveredCash) {
      return '';
    }

    const data =
      error?.data ??
      error ??
      {};

    return (
      data?.detail ??
      data?.message ??
      data?.title ??
      error?.error ??
      'Unexpected billing error'
    );
  };

type MetricVariant =
  | 'default'
  | 'highlight'
  | 'success'
  | 'muted';

const SummaryMetric = ({
  label,
  value,
  variant = 'default',
  mono = false,
  loading = false
}: {
  label: string;
  value: string;
  variant?: MetricVariant;
  mono?: boolean;
  loading?: boolean;
}) => (
  <div
    className={`payment-info__summary-card${
      variant === 'highlight'
        ? ' payment-info__summary-card--accent'
        : ''
    }`}
  >
    <span className="payment-info__summary-label">
      {label}
    </span>
    <span
      className={[
        'payment-info__summary-value',
        variant !== 'default'
          ? `payment-info__summary-value--${variant}`
          : '',
        mono
          ? 'payment-info__summary-value--mono'
          : ''
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {loading ? (
        <Loader size="xs" className="payment-info__metric-loader" />
      ) : (
        value
      )}
    </span>
  </div>
);

const BillingMetric = ({
  label,
  value,
  variant = 'default',
  loading = false
}: {
  label: string;
  value: string;
  variant?: MetricVariant;
  loading?: boolean;
}) => (
  <div className="payment-info__metric-row">
    <span className="payment-info__metric-label">
      {label}
    </span>
    <span
      className={[
        'payment-info__metric-value',
        variant !== 'default'
          ? `payment-info__metric-value--${variant}`
          : ''
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {loading ? (
        <Loader size="xs" className="payment-info__metric-loader" />
      ) : (
        value
      )}
    </span>
  </div>
);

type StepperState =
  | 'pending'
  | 'active'
  | 'done';

const WorkflowStep = ({
  index,
  label,
  state
}: {
  index: number;
  label: string;
  state: StepperState;
}) => (
  <div
    className={`payment-info__stepper-step payment-info__stepper-step--${state}`}
  >
    <span className="payment-info__stepper-index">
      {state === 'done' ? '✓' : index}
    </span>
    <span className="payment-info__stepper-label">
      {label}
    </span>
  </div>
);

/** The backend marks a payer rejection (or an expired plan) with notEligible. */
const isNotEligibleRejection = (
  error: any
): boolean =>
  error?.data?.notEligible === true;

const PatientPaymentInfo =
  forwardRef<
    PatientPaymentInfoHandle,
    PatientPaymentInfoProps
  >(
    (
      {
        localPatient,
        localEncounter,
        isReadOnly = false,
        showInternalButtons = true,
        payment,
        setPayment,
        patientInsurance,
        setPatientInsurance,
        onPaymentSaved,
        onReceiptReady,
        onReceiptClosed,
        onPaymentDeferred,
        onNothingToPay,
        onViewOnlyChange,
        onConfirmingChange,
        onCreditCardPaymentAmount
      },
      ref
    ) => {
      const dispatch =
        useAppDispatch();

      const fullyPaidNotifiedRef =
        useRef(false);

      const authSlice =
        useAppSelector(
          state =>
            state.auth
        );

      const [
        getCurrentUserByLogin,
        { data: currentUser }
      ] = useLazyGetUserByLoginQuery();

      useEffect(() => {
        if (authSlice?.user?.login) {
          getCurrentUserByLogin(
            authSlice.user.login
          );
        }
      }, [
        authSlice?.user?.login,
        getCurrentUserByLogin
      ]);

      const canCollectZeroPayment =
        Boolean(
          currentUser?.canCollectZeroPayment
        );

      const patientId =
        toNumber(
          localPatient?.id ??
            localPatient?.key
        );

      const encounterId =
        toNumber(
          localEncounter?.id
        );

      const facilityId =
        toNumber(
          localEncounter?.facilityId ??
            localEncounter?.facility?.id ??
            authSlice?.tenant
              ?.selectedFacility?.id
        );

      const departmentId =
        toNumber(
          localEncounter?.departmentId ??
            localEncounter?.department?.id ??
            localEncounter?.clinicDepartmentId
        );

      const practitionerId = toNumber(
        localEncounter?.practitionerId ??
          localEncounter?.practitioner?.id
      );

      const {
        data: practitionerResponse
      } =
        useGetPractitionerByIdQuery(
          practitionerId as number,
          {
            skip:
              !practitionerId
          }
        );
        const {
  collectCreditCardAmountOrSkip,
} = useCreditCardMachinePayment();

      const encounterSpecialty =
        useMemo(() => {
          const fromEncounter =
            String(
              localEncounter?.specialty ??
                ''
            ).trim();

          if (fromEncounter) {
            return fromEncounter;
          }

          const practitioner =
            practitionerResponse?.data ??
            practitionerResponse;

          return String(
            practitioner?.specialty ??
              ''
          ).trim();
        }, [
          localEncounter?.specialty,
          practitionerResponse
        ]);

      const followUpEncounterId =
        resolveFollowUpEncounterId(
          localEncounter
        );

      const nestedPreviousCreatedDate =
        resolveEncounterCreatedDate(
          localEncounter?.followUpEncounter
        );

      const isFollowUpVisit =
        isFollowUpEncounterReason(
          localEncounter
        );

      const {
        data: previousFollowUpEncounter,
        isFetching: isFetchingPreviousFollowUp
      } =
        useGetEncounterByIdQuery(
          {
            id:
              followUpEncounterId as number
          },
          {
            skip:
              !isFollowUpVisit ||
              !followUpEncounterId ||
              nestedPreviousCreatedDate !=
                null
          }
        );

      const previousVisitForReview =
        previousFollowUpEncounter ??
        localEncounter?.followUpEncounter;

      const skipDefaultServicesForReview =
        shouldSkipDefaultServicesForFollowUpReview(
          localEncounter,
          previousVisitForReview
        );

      const followUpReviewDecisionPending =
        isFollowUpVisit &&
        Boolean(followUpEncounterId) &&
        resolveEncounterCreatedDate(
          previousVisitForReview
        ) == null &&
        isFetchingPreviousFollowUp;

      const suppressDefaultServices =
        skipDefaultServicesForReview ||
        followUpReviewDecisionPending;

      const {
        data:
          facilityResponse
      } =
        useGetFacilityByIdQuery(
          facilityId,
          {
            skip:
              !facilityId
          }
        );

      const facilityCurrency =
        facilityResponse?.defaultCurrency ??
        facilityResponse?.data
          ?.defaultCurrency ??
        'SAR';

      const [
        formState,
        setFormState
      ] =
        useState<BillingFormState>(
          initialFormState
        );

      const coverageHydratedEncounterIdRef =
        useRef<number | null>(
          null
        );

      const userTouchedCoverageRef =
        useRef(false);

      const [
        defaultServiceRows,
        setDefaultServiceRows
      ] =
        useState<
          DefaultServiceRow[]
        >([]);

      const [
        preparedPspIds,
        setPreparedPspIds
      ] =
        useState<number[]>([]);

      const [
        validationResult,
        setValidationResult
      ] =
        useState<any>({});

      const [
        insuranceSearchKeyword,
        setInsuranceSearchKeyword
      ] =
        useState('');

      const [
        insurancePage,
        setInsurancePage
      ] =
        useState(0);

      const [
        page,
        setPage
      ] =
        useState(0);

      const [
        rowsPerPage,
        setRowsPerPage
      ] =
        useState(5);

      const [
        lockAfterConfirm,
        setLockAfterConfirm
      ] =
        useState(false);

      const [
        lastPaymentResult,
        setLastPaymentResult
      ] =
        useState<any>(null);

      const [
        prepareResultMessage,
        setPrepareResultMessage
      ] =
        useState<string | null>(
          null
        );

      const [
        preAuthAlert,
        setPreAuthAlert
      ] =
        useState<
          { patientServiceProductId?: number | null; label: string }[] | null
        >(null);

      const [
        receiptPreview,
        setReceiptPreview
      ] =
        useState<PaymentReceiptData | null>(
          null
        );

      const [
        receiptModalOpen,
        setReceiptModalOpen
      ] =
        useState(false);

      const [
        summaryRefreshKey,
        setSummaryRefreshKey
      ] =
        useState(0);

      const [
        eligibilityRefreshKey,
        setEligibilityRefreshKey
      ] =
        useState(0);

      const [
        pricingPreviewError,
        setPricingPreviewError
      ] = useState<string | null>(null);

      const [
        pricingPreviewLoading,
        setPricingPreviewLoading
      ] =
        useState(false);

      const [
        isConfirming,
        setIsConfirming
      ] =
        useState(false);

      const [
        displayReadyEncounterId,
        setDisplayReadyEncounterId
      ] =
        useState<
          number | null
        >(null);

      const [
        previewSettledEncounterId,
        setPreviewSettledEncounterId
      ] =
        useState<
          number | null
        >(null);

      const {
        currentData:
          billingSummary,
        isLoading:
          loadingSummaryInitial,
        isFetching:
          fetchingSummary,
        refetch:
          refetchSummary
      } =
        useGetEncounterBillingSummaryQuery(
          {
            encounterId,
            refreshKey:
              summaryRefreshKey
          },
          {
            skip:
              !encounterId,
            refetchOnMountOrArgChange:
              true
          }
        );

      const {
        data:
          encounterCoverage,
        isFetching:
          fetchingEncounterCoverage
      } =
        useGetEncounterCoverageQuery(
          {
            encounterId
          },
          {
            skip:
              !encounterId,
            refetchOnMountOrArgChange:
              true
          }
        );

      const {
        currentData:
          patientLedgerSummary,
        isLoading:
          loadingLedgerInitial
      } =
        useGetPatientLedgerSummaryQuery(
          {
            patientId
          },
          {
            skip:
              !patientId,
            refetchOnMountOrArgChange:
              true
          }
        );

      const summaryMatchesEncounter =
        billingSummary !=
          null &&
        Number(
          billingSummary.encounterId
        ) ===
          Number(encounterId);

      const loadingEncounterSummary =
        Boolean(encounterId) &&
        loadingSummaryInitial &&
        billingSummary == null;

      const loadingLedgerBalance =
        Boolean(patientId) &&
        loadingLedgerInitial &&
        patientLedgerSummary == null;

      const loadingSummary =
        loadingEncounterSummary ||
        fetchingSummary;

      const summary:
      EncounterBillingSummary =
        summaryMatchesEncounter &&
        billingSummary
          ? billingSummary
          : {
              ...newEncounterBillingSummary,
              patientId,
              encounterId
            };

      useEffect(() => {
        if (!encounterId) {
          return;
        }

        if (
          coverageHydratedEncounterIdRef.current ===
          encounterId
        ) {
          return;
        }

        if (
          fetchingEncounterCoverage &&
          encounterCoverage == null &&
          billingSummary == null
        ) {
          return;
        }

        if (
          encounterCoverage != null &&
          Number(
            encounterCoverage.encounterId
          ) !== Number(encounterId)
        ) {
          return;
        }

        if (
          billingSummary != null &&
          Number(
            billingSummary.encounterId
          ) !== Number(encounterId)
        ) {
          return;
        }

        const savedCoverage =
          toBillingCoverageType(
            localEncounter?.coverageType
          ) ??
          toBillingCoverageType(
            billingSummary?.coverageType
          );

        const storedInsuranceId =
          toPositiveId(
            encounterCoverage?.patientInsuranceId
          ) ??
          toPositiveId(
            billingSummary?.patientInsuranceId
          ) ??
          toPositiveId(
            localEncounter?.patientInsuranceId
          );

        const apiCoverage =
          toBillingCoverageType(
            encounterCoverage?.coverageType
          );

        const paymentTypes = (
          encounterCoverage as {
            paymentTypes?: string | null;
          } | null
        )?.paymentTypes;

        const savedChoice =
          savedCoverage ===
            'COVERAGE_LETTER' ||
          apiCoverage ===
            'COVERAGE_LETTER'
            ? 'COVERAGE_LETTER'
            : savedCoverage ===
            'INSURANCE' ||
          apiCoverage ===
            'INSURANCE' ||
          storedInsuranceId != null
            ? 'INSURANCE'
            : savedCoverage ===
                'SELF_PAY' ||
              (paymentTypes !=
                null &&
                String(
                  paymentTypes
                ).trim() !==
                  '')
              ? 'SELF_PAY'
              : null;

        if (
          !isPayerCoverageType(
            savedChoice
          )
        ) {
          if (
            savedChoice ===
            'SELF_PAY'
          ) {
            coverageHydratedEncounterIdRef.current =
              encounterId;
          }

          return;
        }

        const nextCoverageType:
        BillingCoverageType =
          savedChoice as BillingCoverageType;

        coverageHydratedEncounterIdRef.current =
          encounterId;

        setFormState(previous => {
          const nextInsuranceId =
            isPayerCoverageType(
              nextCoverageType
            )
              ? storedInsuranceId ??
                previous.patientInsuranceId
              : null;

          if (
            previous.coverageType ===
              (nextCoverageType ??
                previous.coverageType) &&
            String(
              previous.patientInsuranceId ??
                ''
            ) ===
              String(
                nextInsuranceId ??
                  ''
              )
          ) {
            return previous;
          }

          return {
            ...previous,
            coverageType:
              nextCoverageType ??
              previous.coverageType,
            patientInsuranceId:
              nextInsuranceId
          };
        });
      }, [
        encounterId,
        fetchingEncounterCoverage,
        encounterCoverage,
        billingSummary,
        localEncounter?.coverageType,
        localEncounter?.patientInsuranceId
      ]);

      const walletAvailableBalance =
        resolvePatientWalletAvailable(
          patientLedgerSummary,
          summary.wallet?.availableBalance,
          null
        );

      const walletReservedBalance =
        resolvePatientWalletReserved(
          patientLedgerSummary,
          summary.wallet?.reservedBalance
        );

      const encounterFullyPaid =
        isEncounterFullyPaid(
          summary
        );

      const unpaidSummaryItemsEarly =
        getUnpaidSummaryItems(
          summary
        );

      const { data: selectedPayor } =
        useGetPayorByIdQuery(
          Number(
            patientInsurance?.payorId
          ),
          {
            skip:
              !patientInsurance?.payorId
          }
        );

      const isWaseelCoverage =
        selectedPayor?.isWaseelEnabled !==
        false;

      const resolvedPayerNphiesId =
        (patientInsurance?.payerNphiesId
          ? String(patientInsurance.payerNphiesId)
          : '') ||
        (selectedPayor?.nphiesId
          ? String(selectedPayor.nphiesId)
          : '');

      const canResolveContract = Boolean(
        formState.coverageType === 'INSURANCE' &&
          patientInsurance?.id &&
          patientInsurance.policyNumber &&
          resolvedPayerNphiesId
      );

      const resolvedContract =
        useResolveCoverageContractQuery(
          {
            payerNphiesId:
              resolvedPayerNphiesId || undefined,
            tpaName:
              patientInsurance?.tpaName || undefined,
            policyNumber:
              patientInsurance?.policyNumber
                ? String(patientInsurance.policyNumber)
                : undefined,
            className:
              patientInsurance?.policyClassName || undefined,
            encounterType:
              localEncounter?.encounterType || undefined,
            facilityId:
              facilityId || undefined,
            departmentId:
              departmentId || undefined
          },
          { skip: !canResolveContract }
        );

      const contractDrivesShare =
        String(
          resolvedContract.data?.contract?.approvalCoverageCompany || ''
        ).toUpperCase() === 'NPHIES';

      const waitingForContractDecision =
        canResolveContract &&
        resolvedContract.isFetching &&
        !resolvedContract.data;

      const requiresWaseelEligibility =
        isWaseelCoverage &&
        !contractDrivesShare &&
        !waitingForContractDecision;

      const {
        data: waseelCoverage,
        isFetching:
          loadingWaseelCoverage,
        isError:
          waseelCoverageError,
        refetch:
          refetchWaseelCoverage
      } =
        useGetWaseelCoverageQuery(
          {
            patientId,
            patientInsuranceId:
              formState.patientInsuranceId
          },
          {
            skip:
              !requiresWaseelEligibility ||
              !patientId ||
              formState.coverageType !==
                'INSURANCE' ||
              !formState.patientInsuranceId ||
              selectedPayor?.isWaseelEnabled ===
                false
          }
        );

      const displayedPatientInsurance =
        useMemo(
          () =>
            overlayPatientInsuranceWithWaseelCoverage(
              patientInsurance ??
                null,
              waseelCoverage
            ) ??
            patientInsurance,
          [
            patientInsurance,
            waseelCoverage
          ]
        );

      const [
        prepareDefaultServices,
        {
          isLoading:
            preparingServices
        }
      ] =
        usePrepareDefaultServicesMutation();

      const [
        previewDefaultServicesPricing
      ] =
        usePreviewDefaultServicesPricingMutation();

      const pricingPreviewTimerRef =
        useRef<
          ReturnType<
            typeof setTimeout
          > | null
        >(null);

      const [
        createAdvancePayment,
        {
          isLoading:
            creatingPayment
        }
      ] =
        useCreateAdvancePaymentMutation();

      const servicesResponse =
        useGetServicesByDepartmentQuery(
          {
            sourceId:
              departmentId as number,
            specialty:
              encounterSpecialty,
            page:
              0,
            size:
              200,
            sort:
              'id,asc'
          },
          {
            skip:
              suppressDefaultServices ||
              !departmentId ||
              !encounterSpecialty,
            refetchOnMountOrArgChange:
              true
          }
        );

      const proceduresResponse =
        useGetProceduresByDepartmentQuery(
          {
            sourceId:
              departmentId as number,
            specialty:
              encounterSpecialty,
            page:
              0,
            size:
              200,
            sort:
              'id,asc'
          },
          {
            skip:
              suppressDefaultServices ||
              !departmentId ||
              !encounterSpecialty,
            refetchOnMountOrArgChange:
              true
          }
        );

      const isLoadingDefaultItems =
        servicesResponse.isFetching ||
        proceduresResponse.isFetching;

      const insuranceResponse =
        useGetInsurancesByPatientQuery(
          {
            patientId,
            page:
              0,
            size:
              200,
            sort:
              'id,desc'
          },
          {
            skip:
              !patientId,
            refetchOnMountOrArgChange: true
          }
        );

      const [
        checkEligibility,
        {
          isLoading:
            isCheckingEligibility
        }
      ] =
        useCheckEligibilityMutation();

      // Set when an eligibility check from this screen finds the patient not eligible.
      const [
        selfPayPromptReason,
        setSelfPayPromptReason
      ] = useState<string | null>(null);

      const enumPaymentMethods =
        useEnumOptions(
          'PaymentMethods',
          {
            exclude: [
              'INSURANCE_COVERAGE'
            ],
            labelOverrides:
              BILLING_PAYMENT_METHOD_LABELS
          }
        ) ?? [];

      const paymentMethods =
        mergeBillingPaymentMethodOptions(
          enumPaymentMethods
        );

      const isInsurance =
        formState.coverageType ===
        'INSURANCE';

      const isCoverageLetter =
        formState.coverageType ===
        'COVERAGE_LETTER';

      // A payer carries part of the bill (insurance or coverage letter).
      const hasPayerCoverage =
        isInsurance ||
        isCoverageLetter;

      const showCardFields = false;

      const showBankReference =
        formState.paymentMethodCode ===
          'BANK_TRANSFER' ||
        formState.paymentMethodCode ===
          'CHEQUE';

      const isBusy =
        preparingServices ||
        creatingPayment;

      const servicesArePrepared =
        preparedPspIds.length >
          0 ||
        (summary.items ?? [])
          .length >
          0;

      const isViewOnlyMode =
        Boolean(
          isReadOnly ||
            encounterFullyPaid
        );

      const isLocked =
        Boolean(
          isViewOnlyMode ||
            lockAfterConfirm ||
            isBusy ||
            isConfirming
        );

      const displayedEligibilityStatus =
        useMemo(
          () =>
            contractDrivesShare
              ? resolveExpirationEligibilityStatus(
                  patientInsurance ?? null
                )
              : resolveDisplayedEligibilityStatus(
                  patientInsurance ??
                    null
                ),
          [
            contractDrivesShare,
            patientInsurance
          ]
        );

      const showCheckEligibilityButton =
        useMemo(
          () =>
            requiresWaseelEligibility &&
            shouldShowCheckEligibilityAction(
              patientInsurance ??
                null
            ) &&
            !isLocked &&
            !isViewOnlyMode,
          [
            requiresWaseelEligibility,
            patientInsurance,
            isLocked,
            isViewOnlyMode
          ]
        );

      const handleCheckEligibility =
        useCallback(async () => {
          if (!patientId) {
            dispatch(
              notify({
                msg:
                  'Please save the patient before checking eligibility',
                sev:
                  'warning'
              })
            );
            return;
          }

          if (
            !formState.patientInsuranceId
          ) {
            dispatch(
              notify({
                msg:
                  'Please select an insurance',
                sev:
                  'warning'
              })
            );
            return;
          }

          try {
            const result =
              await checkEligibility(
                {
                  patientId,
                  patientInsuranceId:
                    Number(
                      formState.patientInsuranceId
                    ),
                  serviceDate:
                    getTodayServiceDate(),
                  benefits:
                    true,
                  validation:
                    true,
                  discovery:
                    false,
                  transfer:
                    false,
                  emergency:
                    false
                }
              ).unwrap();

            await insuranceResponse.refetch();

            setPreviewSettledEncounterId(null);
            setDisplayReadyEncounterId(null);
            setDefaultServiceRows(previous =>
              previous.map(row => ({
                ...row,
                calculatedPrice: null,
                priceSource: null,
                priceListItemCode: null,
                previewGrossAmount: null,
                previewDiscountAmount: null,
                previewTaxAmount: null,
                previewNetAmount: null,
                patientShare: null,
                insuranceShare: null,
                requiresCashConfirmation: false,
                cashUnitPrice: null,
                notCoveredReason: null,
                preAuthorizationRequired: false,
                contractCashReason: null
              }))
            );
            setEligibilityRefreshKey(previous => previous + 1);
            await refetchSummary();
            await refetchWaseelCoverage();

            dispatch(
              notify({
                msg:
                  result.message?.trim() ||
                  `Eligibility check ${
                    result.requestStatus ??
                    'completed'
                  } successfully`,
                sev:
                  result.requestStatus ===
                  'SUCCESS'
                    ? 'success'
                    : 'info'
              })
            );

            if (result.eligible === false) {
              setSelfPayPromptReason(
                result.notEligibleReason ||
                  'The patient is not eligible.'
              );
            }
          } catch (error: any) {
            const message =
              extractEligibilityErrorMessage(error);

            dispatch(
              notify({
                msg: message,
                sev: 'error'
              })
            );

            if (
              isNotEligibleRejection(error)
            ) {
              setSelfPayPromptReason(
                message
              );
            }
          }
        }, [
          patientId,
          formState.patientInsuranceId,
          checkEligibility,
          insuranceResponse,
          refetchSummary,
          refetchWaseelCoverage,
          dispatch
        ]);

      const areServicesLocked =
        Boolean(
          isLocked ||
            servicesArePrepared
        );

      const billedRowKeys =
        useMemo(
          () =>
            new Set(
              (summary.items ?? [])
                .map(
                  summaryItemKey
                )
                .filter(
                  (
                    key
                  ): key is string =>
                    key != null
                )
            ),
          [
            summary.items
          ]
        );

      const activeCurrency =
        summary.currency ??
        facilityCurrency;

      const patientInsurances:
      PatientInsurance[] =
        useMemo(
          () =>
            extractPatientInsurancesList(
              insuranceResponse.data
            ),
          [
            insuranceResponse.data
          ]
        );

      const applyCoverageChange =
        useCallback(
          (updatedForm: BillingFormState) => {
            userTouchedCoverageRef.current =
              true;
            coverageHydratedEncounterIdRef.current =
              encounterId;

            const nextCoverage =
              updatedForm.coverageType;

            setFormState(previous => {
              const carriedInsuranceId =
                previous.coverageType ===
                nextCoverage
                  ? updatedForm.patientInsuranceId
                  : null;

              if (
                nextCoverage ===
                'INSURANCE'
              ) {
                return {
                  ...updatedForm,
                  patientInsuranceId:
                    carriedInsuranceId ??
                    patientInsuranceRecordId(
                      pickDefaultPatientInsurance(
                        patientInsurances
                      )
                    )
                };
              }

              // Coverage letter: the letter picker fills the first valid letter.
              return {
                ...updatedForm,
                patientInsuranceId:
                  nextCoverage ===
                  'COVERAGE_LETTER'
                    ? carriedInsuranceId
                    : null
              };
            });
          },
          [
            encounterId,
            patientInsurances
          ]
        );

      const handleCoverageLetterChange =
        useCallback(
          (patientInsuranceId: number | null) => {
            setFormState(previous =>
              previous.coverageType !==
                'COVERAGE_LETTER' ||
              String(
                previous.patientInsuranceId ??
                  ''
              ) ===
                String(
                  patientInsuranceId ??
                    ''
                )
                ? previous
                : {
                    ...previous,
                    patientInsuranceId
                  }
            );
          },
          []
        );

      // Same as picking "Self Pay" in Coverage Type.
      const handleSwitchToSelfPay =
        useCallback(() => {
          setSelfPayPromptReason(null);
          applyCoverageChange({
            ...formState,
            coverageType:
              'SELF_PAY'
          });
        }, [
          applyCoverageChange,
          formState
        ]);

      useEffect(() => {
        if (
          !encounterId ||
          userTouchedCoverageRef.current
        ) {
          return;
        }

        if (
          coverageHydratedEncounterIdRef.current ===
          encounterId
        ) {
          return;
        }

        if (
          fetchingEncounterCoverage &&
          encounterCoverage == null &&
          billingSummary == null
        ) {
          return;
        }

        if (
          encounterCoverage != null &&
          Number(
            encounterCoverage.encounterId
          ) !== Number(encounterId)
        ) {
          return;
        }

        if (
          billingSummary != null &&
          Number(
            billingSummary.encounterId
          ) !== Number(encounterId)
        ) {
          return;
        }

        const savedCoverage =
          toBillingCoverageType(
            localEncounter?.coverageType
          ) ??
          toBillingCoverageType(
            billingSummary?.coverageType
          );

        const storedInsuranceId =
          toPositiveId(
            encounterCoverage?.patientInsuranceId
          ) ??
          toPositiveId(
            billingSummary?.patientInsuranceId
          ) ??
          toPositiveId(
            localEncounter?.patientInsuranceId
          );

        const apiCoverage =
          toBillingCoverageType(
            encounterCoverage?.coverageType
          );

        if (
          savedCoverage ===
            'INSURANCE' ||
          apiCoverage ===
            'INSURANCE' ||
          savedCoverage ===
            'COVERAGE_LETTER' ||
          apiCoverage ===
            'COVERAGE_LETTER' ||
          storedInsuranceId !=
            null ||
          savedCoverage ===
            'SELF_PAY'
        ) {
          return;
        }

        const paymentTypes = (
          encounterCoverage as {
            paymentTypes?: string | null;
          } | null
        )?.paymentTypes;

        if (
          paymentTypes != null &&
          String(paymentTypes).trim() !==
            ''
        ) {
          return;
        }

        if (servicesArePrepared) {
          coverageHydratedEncounterIdRef.current =
            encounterId;
          return;
        }

        if (
          insuranceResponse.isLoading ||
          insuranceResponse.isUninitialized ||
          (insuranceResponse.isFetching &&
            patientInsurances.length ===
              0)
        ) {
          return;
        }

        const picked =
          pickDefaultPatientInsurance(
            patientInsurances
          );

        coverageHydratedEncounterIdRef.current =
          encounterId;

        if (!picked) {
          return;
        }

        const insuranceId =
          patientInsuranceRecordId(
            picked
          );

        if (insuranceId == null) {
          return;
        }

        setFormState(previous => {
          if (
            previous.coverageType ===
              'INSURANCE' &&
            String(
              previous.patientInsuranceId ??
                ''
            ) === String(insuranceId)
          ) {
            return previous;
          }

          return {
            ...previous,
            coverageType:
              'INSURANCE',
            patientInsuranceId:
              insuranceId
          };
        });
      }, [
        encounterId,
        fetchingEncounterCoverage,
        encounterCoverage,
        billingSummary,
        localEncounter?.coverageType,
        localEncounter?.patientInsuranceId,
        insuranceResponse.isLoading,
        insuranceResponse.isUninitialized,
        insuranceResponse.isFetching,
        patientInsurances,
        servicesArePrepared
      ]);

      const filteredInsurances =
        useMemo(() => {
          const keyword =
            insuranceSearchKeyword
              .trim()
              .toLowerCase();

          if (
            !keyword
          ) {
            return patientInsurances;
          }

          return patientInsurances.filter(
            (insurance: any) => {
              const text = [
                insurance?.payerName,
                insurance?.payerNphiesId,
                insurance?.memberCardId,
                insurance?.policyNumber,
                insurance?.policyClassName,
                insurance?.groupNumber
              ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

              return text.includes(
                keyword
              );
            }
          );
        }, [
          patientInsurances,
          insuranceSearchKeyword
        ]);

      const insurancePageSize =
        20;

      const insuranceSelectData =
        useMemo(
          () =>
            filteredInsurances
              .slice(
                0,
                (insurancePage + 1) *
                  insurancePageSize
              )
              .map(
                (
                  insurance: any
                ) => {
                  /*
                   * MyInput compares the selected value with selectDataValue
                   * using the value type. The API may return id as a string,
                   * while the form stores it as a number. Normalize both sides
                   * so a selected option does not disappear after re-render.
                   */
                  const insuranceId =
                    insurance?.id ??
                    insurance?.key ??
                    insurance?.patientInsuranceId;

                  const displayedInsurance =
                    String(insuranceId) ===
                    String(
                      formState.patientInsuranceId ??
                        ''
                    )
                      ? overlayPatientInsuranceWithWaseelCoverage(
                          insurance,
                          waseelCoverage
                        ) ?? insurance
                      : insurance;

                  return {
                    ...displayedInsurance,
                    id: insuranceId,

                    label:
                      [
                        displayedInsurance?.payerName ||
                          displayedInsurance?.payerNphiesId ||
                          'Insurance',

                        displayedInsurance?.policyClassName,

                        displayedInsurance?.memberCardId
                      ]
                        .filter(Boolean)
                        .join(' • ')
                  };
                }
              ),
          [
            filteredInsurances,
            insurancePage,
            formState.patientInsuranceId,
            waseelCoverage
          ]
        );

      const hasMoreInsurances =
        insuranceSelectData.length <
        filteredInsurances.length;

      /*
       * Keep MyInput usage simple, exactly like the working
       * AddPrefferdHealthProfessionalModal example.
       *
       * MyInput only updates formState. Related derived values are
       * synchronized separately here and never inside setRecord.
       */
      useEffect(() => {
        const selected =
          patientInsurances.find(
            (insurance: any) =>
              String(
                insurance?.id ??
                  insurance?.key ??
                  insurance?.patientInsuranceId
              ) ===
              String(
                formState.patientInsuranceId ??
                  ''
              )
          ) ?? null;

        if (setPatientInsurance) {
          setPatientInsurance(
            selected
              ? selected
              : newPatientInsurance
          );
        }
      }, [
        formState.patientInsuranceId,
        patientInsurances,
        setPatientInsurance
      ]);

      useEffect(() => {
        const selected =
          paymentMethods.find(
            (option: any) =>
              String(option?.value) ===
              String(
                formState.paymentMethodCode ??
                  ''
              )
          );

        const nextPaymentMethodId =
          selected?.id ??
          selected?.key ??
          selected?.valueId ??
          selected?.paymentMethodId ??
          null;

        setFormState(previous => {
          if (
            previous.paymentMethodId ===
            nextPaymentMethodId
          ) {
            return previous;
          }

          return {
            ...previous,
            paymentMethodId:
              nextPaymentMethodId
          };
        });
      }, [
        formState.paymentMethodCode,
        paymentMethods
      ]);

      useEffect(() => {
        setInsurancePage(
          0
        );
      }, [
        insuranceSearchKeyword
      ]);

      useEffect(() => {
        if (
          suppressDefaultServices ||
          !departmentId ||
          !encounterSpecialty
        ) {
          setDefaultServiceRows(
            []
          );
        }
      }, [
        suppressDefaultServices,
        departmentId,
        encounterSpecialty
      ]);

      useEffect(() => {
        if (
          suppressDefaultServices ||
          !servicesResponse.data ||
          proceduresResponse.isFetching
        ) {
          return;
        }

        const defaultItems: Array<{
          billingItemType: DefaultBillingItemType;
          source: any;
        }> = [
          ...extractResponseList(
            servicesResponse.data
          ).map(service => ({
            billingItemType:
              'SERVICE' as const,
            source: service
          })),
          ...extractResponseList(
            proceduresResponse.data
          ).map(procedure => ({
            billingItemType:
              'PROCEDURE' as const,
            source: procedure
          }))
        ];

        const mapped:
        DefaultServiceRow[] =
          defaultItems.map(
            (
              {
                billingItemType,
                source: service
              },
              index: number
            ) => {
              const itemId =
                toNumber(
                  service?.id ??
                    service?.serviceId
                );

              return {
                id:
                  defaultRowKey({
                    billingItemType,
                    itemId
                  }),

                billingItemType,

                itemId,

                serviceType:
                  billingItemType === 'PROCEDURE'
                    ? 'PROCEDURE'
                    : String(
                        service?.serviceType ??
                          service?.type ??
                          service?.category ??
                          'SERVICE'
                      ),

                serviceName:
                  String(
                    service?.name ??
                      service?.serviceName ??
                      ''
                  ),

                selected:
                  service?.selected == null
                    ? true
                    : Boolean(
                        service.selected
                      ),

                isExempted:
                  Boolean(
                    service?.isExempted
                  ),

                quantity:
                  1,

                sequence:
                  index + 1,

                setupPrice:
                  toNumber(
                    service?.price
                  ) ?? null,

                calculatedPrice:
                  null,

                priceSource:
                  null,

                priceListItemCode:
                  null,

                patientShare:
                  null,

                insuranceShare:
                  null
              };
            }
          );

        setDefaultServiceRows(
          previous => {
            const oldMap =
              new Map(
                previous.map(
                  row => [
                    row.id,
                    row
                  ]
                )
              );

            return mapped.map(
              row => {
                const old =
                  oldMap.get(
                    row.id
                  );

                return old
                  ? {
                      ...row,
                      selected:
                        old.selected,
                      isExempted:
                        old.isExempted,
                      quantity:
                        old.quantity,
                      sequence:
                        old.sequence
                    }
                  : row;
              }
            );
          }
        );
      }, [
        suppressDefaultServices,
        servicesResponse.data,
        proceduresResponse.data,
        proceduresResponse.isFetching
      ]);

      useEffect(() => {
        const summaryPspIds =
          (summary.items ?? [])
            .map(
              item =>
                item.patientServiceProductId
            )
            .filter(
              (
                id
              ): id is number =>
                id != null
            );

        if (
          summaryPspIds.length >
          0
        ) {
          setPreparedPspIds(
            summaryPspIds
          );
        }
      }, [
        summary.items
      ]);

      useEffect(() => {
        if (
          !summary?.items?.length
        ) {
          return;
        }

        const billedByRowKey =
          new Map(
            summary.items
              .filter(
                item =>
                  item.sourceId !=
                  null
              )
              .map(
                item => [
                  summaryItemKey(item),
                  item
                ]
              )
          );

        setDefaultServiceRows(
          previous =>
            previous.map(
              row => {
                const billed =
                  billedByRowKey.get(
                    row.id
                  );

                if (
                  !billed
                ) {
                  return row;
                }

                return {
                  ...row,
                  setupPrice:
                    billed.setupUnitPrice ??
                    row.setupPrice,
                  calculatedPrice:
                    billed.netAmount ??
                    null,
                  priceSource:
                    billed.priceSource ??
                    null,
                  priceListItemCode:
                    billed.priceListItemCode ??
                    null,
                  patientShare:
                    billed.patientResponsibilityAmount ??
                    null,
                  insuranceShare:
                    billed.insuranceResponsibilityAmount ??
                    null
                };
              }
            )
        );
      }, [
        summary.items
      ]);

      useEffect(() => {
        if (
          !(summary.items ?? []).length
        ) {
          return;
        }

        setDefaultServiceRows(
          previous =>
            previous.map(
              row => {
                if (
                  !isDefaultServicePayable(
                    row,
                    summary
                  )
                ) {
                  return {
                    ...row,
                    selected: false
                  };
                }

                return row;
              }
            )
        );
      }, [
        summary.items
      ]);

      const updateForm =
        (
          partial:
            Partial<BillingFormState>
        ) => {
          setFormState(
            previous => ({
              ...previous,
              ...partial
            })
          );
        };

      const selectedRows =
        useMemo(
          () =>
            defaultServiceRows
              .filter(
                row =>
                  row.selected
              )
              .sort(
                (
                  first,
                  second
                ) =>
                  first.sequence -
                  second.sequence
              ),
          [
            defaultServiceRows
          ]
        );

      const payableSelectedRows =
        useMemo(
          () =>
            filterPayableServiceRows(
              selectedRows,
              summary
            ),
          [
            selectedRows,
            summary
          ]
        );

      const uncoveredDefaultServices =
        useMemo(() => {
          if (!hasPayerCoverage) {
            return [];
          }

          const rowsToCheck =
            payableSelectedRows.length > 0
              ? payableSelectedRows
              : selectedRows;

          return rowsToCheck
            .filter(row => row.requiresCashConfirmation)
            .map(row => ({
              itemName: row.serviceName,
              itemCode: row.priceListItemCode ?? null,
              cashUnitPrice:
                row.cashUnitPrice ??
                row.calculatedPrice ??
                row.setupPrice ??
                null,
              currency: activeCurrency,
              notCoveredReason: row.notCoveredReason ?? null
            }));
        }, [
          hasPayerCoverage,
          payableSelectedRows,
          selectedRows,
          activeCurrency
        ]);

      const hasUncoveredDefaultServices =
        uncoveredDefaultServices.length > 0;

      // Services the coverage contract holds for pre-authorization: nothing is collected now.
      const preAuthorizationServiceNames =
        useMemo(() => {
          if (!hasPayerCoverage) {
            return [];
          }

          const rowsToCheck =
            payableSelectedRows.length > 0
              ? payableSelectedRows
              : selectedRows;

          return rowsToCheck
            .filter(row => row.preAuthorizationRequired)
            .map(row => row.serviceName);
        }, [
          hasPayerCoverage,
          payableSelectedRows,
          selectedRows
        ]);

      const summaryIsCalculated =
        useMemo(
          () =>
            hasCalculatedSummary(
              summary
            ),
          [
            summary.items
              ?.length,
            summary.netAmount,
            summary.grossAmount
          ]
        );

      const pricingPreviewInputKey =
        useMemo(() => {
          const rowsToPrice =
            payableSelectedRows.length >
            0
              ? payableSelectedRows
              : selectedRows;

          return JSON.stringify(
            {
              encounterId,
              eligibilityRefreshKey,
              coverageType:
                formState.coverageType,
              patientInsuranceId:
                formState.patientInsuranceId ??
                '',
              currency:
                summary.currency ??
                facilityCurrency,
              items:
                rowsToPrice.map(
                  row => ({
                    rowKey:
                      row.id,
                    quantity:
                      row.quantity,
                    isExempted:
                      row.isExempted,
                    selected:
                      row.selected
                  })
                )
            }
          );
        }, [
          encounterId,
          eligibilityRefreshKey,
          formState.coverageType,
          formState.patientInsuranceId,
          summary.currency,
          facilityCurrency,
          payableSelectedRows,
          selectedRows
        ]);

      const pricingPreviewContextRef =
        useRef({
          rowsToPrice:
            [] as DefaultServiceRow[],
          summary,
          facilityCurrency,
          coverageType:
            formState.coverageType,
          patientInsuranceId:
            formState.patientInsuranceId,
          hasPayerCoverage,
          encounterId,
          patientId,
          facilityId
        });

      pricingPreviewContextRef.current =
        {
          rowsToPrice:
            payableSelectedRows.length >
            0
              ? payableSelectedRows
              : selectedRows,
          summary,
          facilityCurrency,
          coverageType:
            formState.coverageType,
          patientInsuranceId:
            formState.patientInsuranceId,
          hasPayerCoverage,
          encounterId,
          patientId,
          facilityId
        };

      const lastPricingPreviewKeyRef =
        useRef<
          string | undefined
        >();

      const lastConfirmPayZeroNowRef = useRef(false);

      /*
       * The pre-authorization alert must be closed by the user (the close is saved).
       * Closing the walk-in window waits until then, otherwise the alert unmounts unseen.
       */
      const preAuthAlertPendingRef = useRef(false);
      const afterPreAuthAlertRef = useRef<(() => void) | null>(null);

      const finishAfterPreAuthAlert = (finish: () => void) => {
        if (preAuthAlertPendingRef.current) {
          afterPreAuthAlertRef.current = finish;
          return;
        }
        finish();
      };

      const handlePreAuthAlertClosed = () => {
        setPreAuthAlert(null);
        preAuthAlertPendingRef.current = false;
        const finish = afterPreAuthAlertRef.current;
        afterPreAuthAlertRef.current = null;
        finish?.();
      };

      useEffect(() => {
        lastPricingPreviewKeyRef.current =
          undefined;
        coverageHydratedEncounterIdRef.current =
          null;
        setDisplayReadyEncounterId(
          null
        );
        setPreviewSettledEncounterId(
          null
        );
      }, [
        encounterId,
        summaryRefreshKey
      ]);

      useEffect(() => {
        userTouchedCoverageRef.current =
          false;
      }, [
        encounterId
      ]);

      useEffect(() => {
        setPricingPreviewLoading(
          false
        );
      }, [
        encounterId
      ]);

      useEffect(() => {
        if (
          lastPricingPreviewKeyRef.current ===
          undefined
        ) {
          lastPricingPreviewKeyRef.current =
            pricingPreviewInputKey;
          return;
        }

        if (
          lastPricingPreviewKeyRef.current !==
          pricingPreviewInputKey
        ) {
          lastPricingPreviewKeyRef.current =
            pricingPreviewInputKey;
          setDisplayReadyEncounterId(
            null
          );
          setPreviewSettledEncounterId(
            null
          );
        }
      }, [
        pricingPreviewInputKey
      ]);

      useEffect(() => {
        if (
          !encounterId ||
          !patientId
        ) {
          return;
        }

        if (
          loadingEncounterSummary ||
          pricingPreviewLoading
        ) {
          return;
        }

        if (
          hasPayerCoverage &&
          !formState.patientInsuranceId
        ) {
          setDisplayReadyEncounterId(
            encounterId
          );
          return;
        }

        const rowsToPrice =
          payableSelectedRows.length >
          0
            ? payableSelectedRows
            : selectedRows;

        if (
          rowsToPrice.length ===
          0
        ) {
          setDisplayReadyEncounterId(
            encounterId
          );
          return;
        }

        const allRowsPriced =
          rowsToPrice.every(
            row =>
              row.isExempted ||
              row.previewNetAmount !=
                null
          );

        if (
          allRowsPriced
        ) {
          setDisplayReadyEncounterId(
            encounterId
          );
          return;
        }

        if (
          previewSettledEncounterId ===
          encounterId
        ) {
          setDisplayReadyEncounterId(
            encounterId
          );
        }
      }, [
        encounterId,
        patientId,
        loadingEncounterSummary,
        summaryIsCalculated,
        hasPayerCoverage,
        formState.patientInsuranceId,
        payableSelectedRows,
        selectedRows,
        pricingPreviewLoading,
        previewSettledEncounterId
      ]);

      useEffect(() => {
        if (
          pricingPreviewTimerRef.current
        ) {
          clearTimeout(
            pricingPreviewTimerRef.current
          );
        }

        if (
          !encounterId ||
          !patientId ||
          !facilityId
        ) {
          setPricingPreviewLoading(
            false
          );
          return;
        }

        if (
          hasPayerCoverage &&
          !formState.patientInsuranceId
        ) {
          setPricingPreviewLoading(
            false
          );
          setDefaultServiceRows(
            previous =>
              previous.map(
                row => ({
                  ...row,
                  calculatedPrice:
                    null,
                  priceSource:
                    null,
                  priceListItemCode:
                    null,
                  previewGrossAmount:
                    null,
                  previewDiscountAmount:
                    null,
                  previewTaxAmount:
                    null,
                  previewNetAmount:
                    null
                })
              )
          );
          return;
        }

        const {
          rowsToPrice
        } =
          pricingPreviewContextRef.current;

        if (
          rowsToPrice.length ===
          0
        ) {
          setPricingPreviewLoading(
            false
          );
          return;
        }

        setPricingPreviewLoading(
          true
        );

        pricingPreviewTimerRef.current =
          setTimeout(() => {
            void (async () => {
              const previewContext =
                pricingPreviewContextRef.current;

              try {
                const result =
                  await previewDefaultServicesPricing(
                    {
                      encounterId:
                        previewContext.encounterId,
                      body: {
                        patientId:
                          previewContext.patientId,
                        facilityId:
                          previewContext.facilityId,
                        currency:
                          (previewContext
                            .summary
                            .currency ??
                            previewContext.facilityCurrency) as PrepareDefaultServicesRequest['currency'],
                        coverageType:
                          previewContext.coverageType,
                        patientInsuranceId:
                          previewContext.hasPayerCoverage
                            ? toNumber(
                                previewContext.patientInsuranceId
                              )
                            : null,
                        ...toDefaultBillingRequestItems(
                          previewContext.rowsToPrice
                        )
                      }
                    }
                  ).unwrap();

                setPricingPreviewError(null);

                const resultCoverage =
                  toBillingCoverageType(
                    result.coverageType
                  );

                if (
                  resultCoverage != null &&
                  isPayerCoverageType(
                    resultCoverage
                  ) &&
                  toPositiveId(
                    result.patientInsuranceId
                  ) != null
                ) {
                  setFormState(previous => {
                    const nextInsuranceId =
                      toPositiveId(
                        result.patientInsuranceId
                      );

                    if (
                      previous.coverageType ===
                        resultCoverage &&
                      String(
                        previous.patientInsuranceId ??
                          ''
                      ) ===
                        String(
                          nextInsuranceId ??
                            ''
                        )
                    ) {
                      return previous;
                    }

                    return {
                      ...previous,
                      coverageType:
                        resultCoverage,
                      patientInsuranceId:
                        nextInsuranceId
                    };
                  });
                }

                const pricedByRowKey =
                  new Map(
                    [
                      ...result.items,
                      ...(result.procedures ?? [])
                    ].map(
                      item => [
                        pricedResultKey(item),
                        item
                      ]
                    )
                  );

                setDefaultServiceRows(
                  previous =>
                    previous.map(
                      row => {
                        const priced =
                          pricedByRowKey.get(
                            row.id
                          );

                        if (
                          !priced
                        ) {
                          return {
                            ...row,
                            calculatedPrice:
                              null,
                            priceSource:
                              null,
                            priceListItemCode:
                              null,
                            previewGrossAmount:
                              null,
                            previewDiscountAmount:
                              null,
                            previewTaxAmount:
                              null,
                            previewNetAmount:
                              null,
                            patientShare:
                              null,
                            insuranceShare:
                              null,
                            requiresCashConfirmation:
                              false,
                            cashUnitPrice:
                              null,
                            notCoveredReason:
                              null,
                            preAuthorizationRequired:
                              false,
                            contractCashReason:
                              null
                          };
                        }

                        return {
                          ...row,
                          setupPrice:
                            priced.setupUnitPrice ??
                            row.setupPrice,
                          calculatedPrice:
                            priced.unitPrice,
                          priceSource:
                            priced.priceSource,
                          priceListItemCode:
                            priced.priceListItemCode,
                          previewGrossAmount:
                            priced.grossAmount,
                          previewDiscountAmount:
                            priced.discountAmount,
                          previewTaxAmount:
                            priced.taxAmount,
                          previewNetAmount:
                            priced.netAmount,
                          patientShare:
                            priced.patientShareAmount ??
                            null,
                          insuranceShare:
                            priced.insuranceShareAmount ??
                            null,
                          requiresCashConfirmation:
                            Boolean(
                              priced.requiresCashConfirmation
                            ),
                          cashUnitPrice:
                            priced.cashUnitPrice ??
                            null,
                          notCoveredReason:
                            priced.notCoveredReason ??
                            null,
                          preAuthorizationRequired:
                            Boolean(
                              priced.preAuthorizationRequired
                            ),
                          contractCashReason:
                            priced.contractCashReason ??
                            null
                        };
                      }
                    )
                );
              } catch (error: any) {
                // Keep setup prices when price-list preview is unavailable, and say so:
                // without a preview the whole amount shows on the patient.
                setPricingPreviewError(
                  error?.data?.detail ??
                    error?.data?.message ??
                    error?.data?.title ??
                    'Pricing preview failed.'
                );
              } finally {
                setPricingPreviewLoading(
                  false
                );
                setPreviewSettledEncounterId(
                  previewContext.encounterId
                );
              }
            })();
          }, 400);

        return () => {
          if (
            pricingPreviewTimerRef.current
          ) {
            clearTimeout(
              pricingPreviewTimerRef.current
            );
          }
        };
      }, [
        encounterId,
        patientId,
        facilityId,
        hasPayerCoverage,
        formState.patientInsuranceId,
        pricingPreviewInputKey,
        previewDefaultServicesPricing
      ]);

      const unpaidSummaryItems =
        unpaidSummaryItemsEarly;

      const previewTotals =
        useMemo(
          () =>
            computePreviewBillingTotals(
              summary,
              payableSelectedRows.length >
                0
                ? payableSelectedRows
                : selectedRows,
              hasPayerCoverage
            ),
          [
            summary,
            payableSelectedRows,
            selectedRows,
            hasPayerCoverage
          ]
        );

      const amountsLoading =
        Boolean(encounterId) &&
        (displayReadyEncounterId !==
          encounterId ||
          pricingPreviewLoading);

      const walletAmountLoading =
        loadingLedgerBalance &&
        patientLedgerSummary == null &&
        summary.wallet?.availableBalance == null;

      const formatDisplayMoney = (
        amount: number | null | undefined
      ) =>
        amountsLoading
          ? '—'
          : formatMoney(
              Number(amount ?? 0),
              activeCurrency
            );

      const displayChargeLines =
        useMemo(
          () =>
            buildPreviewChargeLines(
              summary,
              payableSelectedRows.length >
                0
                ? payableSelectedRows
                : selectedRows,
              activeCurrency,
              hasPayerCoverage
            ),
          [
            summary,
            payableSelectedRows,
            selectedRows,
            activeCurrency,
            hasPayerCoverage
          ]
        );

      const resolvedOutstanding =
        resolvePatientOutstandingAmount(
          summary
        );

      const displayedPatientDue =
        Math.round(
          (Number(
            previewTotals.patientOutstandingAmount
          ) +
            Number.EPSILON) *
            100
        ) / 100;

      const hasPayableBalance =
        resolvedOutstanding > 0 ||
        displayedPatientDue > 0;

      const patientDueIsZero =
        !amountsLoading &&
        displayedPatientDue <= 0;

      const defaultServicesLoaded =
        skipDefaultServicesForReview ||
        (!followUpReviewDecisionPending &&
          !isLoadingDefaultItems &&
          departmentId != null);

      const hasNoDefaultServices =
        defaultServicesLoaded &&
        defaultServiceRows.length === 0;

      const hasNothingToBill =
        hasNoDefaultServices &&
        unpaidSummaryItemsEarly.length ===
          0 &&
        !hasPayableBalance;

      const paymentMethodSelected =
        Boolean(
          formState.paymentMethodCode
        );

      const paymentFieldsDisabled =
        isLocked ||
        patientDueIsZero ||
        formState.payZeroNow;

      useEffect(() => {
        fullyPaidNotifiedRef.current =
          false;
      }, [
        encounterId
      ]);

      useEffect(() => {
        if (
          onViewOnlyChange
        ) {
          onViewOnlyChange(
            isViewOnlyMode
          );
        }
      }, [
        isViewOnlyMode,
        onViewOnlyChange
      ]);

      useEffect(() => {
        if (
          loadingSummary ||
          !encounterId ||
          fullyPaidNotifiedRef.current ||
          !encounterFullyPaid
        ) {
          return;
        }

        fullyPaidNotifiedRef.current =
          true;

        dispatch(
          notify({
            msg:
              'This encounter is already paid. Payment details are shown in read-only mode.',
            sev: 'info'
          })
        );
      }, [
        loadingSummary,
        encounterId,
        encounterFullyPaid,
        dispatch
      ]);

      useEffect(() => {
        const outstanding =
          previewTotals.patientOutstandingAmount;

        if (
          amountsLoading ||
          !paymentMethodSelected ||
          lockAfterConfirm ||
          formState.payZeroNow
        ) {
          return;
        }

        const nextAmount =
          outstanding > 0
            ? outstanding
            : 0;

        setFormState(
          previous => {
            if (
              previous.paymentAmount ===
              nextAmount
            ) {
              return previous;
            }

            return {
              ...previous,
              paymentAmount:
                nextAmount
            };
          }
        );
      }, [
        amountsLoading,
        paymentMethodSelected,
        previewTotals.patientOutstandingAmount,
        lockAfterConfirm,
        formState.payZeroNow
      ]);

      const buildReceiptData =
        (
          paymentResult: any | null,
          billingSummary: EncounterBillingSummary
        ): PaymentReceiptData => {
          const facilityName =
            facilityResponse?.name ??
            facilityResponse?.data?.name ??
            'Healthcare Facility';

          const patientName = resolvePatientDisplayName(localPatient);

          const patientMrn =
            localPatient?.mrn ??
            localPatient?.medicalRecordNumber ??
            localPatient?.patientMrn ??
            '-';

          const encounterNumber =
            localEncounter?.encounterNumber ??
            String(
              localEncounter?.id ?? '-'
            );

          const paymentMethodLabel =
            paymentMethods.find(
              (option: any) =>
                String(option?.value) ===
                String(
                  formState.paymentMethodCode
                )
            )?.label ??
            formState.paymentMethodCode ??
            '-';

          const receiptItems =
            (billingSummary.items ?? [])
              .length > 0
              ? billingSummary.items ?? []
              : displayChargeLines;

          return {
            receiptNumber:
              resolvePaymentReceiptNumber(paymentResult),

            transactionNumber:
              paymentResult?.paymentTransactionNumber ??
              '-',

            paymentDate:
              new Date().toLocaleString(),

            patientName,

            patientMrn,

            encounterNumber,

            facilityName,

            coverageType:
              formState.coverageType ===
              'INSURANCE'
                ? 'Insurance'
                : formState.coverageType ===
                    'COVERAGE_LETTER'
                  ? 'Coverage Letter'
                  : 'Self Pay',

            currency: activeCurrency,

            paymentAmount:
              paymentResult?.paymentAmount ??
              formState.paymentAmount,

            paymentMethod:
              paymentMethodLabel,

            chargeNumber:
              billingSummary.chargeNumber ??
              '-',

            items: receiptItems.map(
              item => ({
                name: resolveBillingItemName(
                  item,
                  defaultServiceRows
                ),

                type: formatBillingItemType(
                  item.billingItemType
                ),

                quantity: toNumber(
                  item.quantity,
                  1
                ),

                unitPrice: toNumber(
                  item.unitPrice
                ),

                netAmount: toNumber(
                  item.netAmount
                ),

                patientShare: toNumber(
                  item.patientResponsibilityAmount
                ),

                taxAmount:
                  resolvePatientTaxAmount(
                    item
                  )
              })
            ),

            totals:
              computePreviewBillingTotals(
                billingSummary,
                selectedRows,
                hasPayerCoverage
              ),

            notes:
              formState.notes.trim() ||
              undefined
          };
        };

      const openReceipt =
        (
          receipt: PaymentReceiptData
        ) => {
          if (
            onReceiptReady
          ) {
            onReceiptReady(
              receipt
            );
            return;
          }

          setReceiptPreview(
            receipt
          );
          setReceiptModalOpen(
            true
          );
        };

      const handleReceiptClose =
        () => {
          setReceiptModalOpen(
            false
          );

          if (
            onReceiptClosed
          ) {
            finishAfterPreAuthAlert(onReceiptClosed);
          }
        };

      const selectedAll =
        defaultServiceRows.length >
          0 &&
        defaultServiceRows.every(
          row =>
            row.selected
        );

      const selectedSome =
        defaultServiceRows.some(
          row =>
            row.selected
        );

      const validate =
        () => {
          const details:
          Record<string, any[]> =
            {};

          const reject =
            (
              field: string,
              message: string
            ) => {
              details[field] = [
                {
                  validationType:
                    'REJECT',

                  message
                }
              ];
            };

          if (
            !patientId
          ) {
            reject(
              'patientId',
              'Patient is required'
            );
          }

          if (
            !encounterId
          ) {
            reject(
              'encounterId',
              'Encounter is required'
            );
          }

          if (
            !facilityId
          ) {
            reject(
              'facilityId',
              'Facility is required'
            );
          }

          if (
            !hasNothingToBill
          ) {
            if (
              !patientDueIsZero &&
              !formState.payZeroNow
            ) {
              if (
                !formState.paymentMethodCode
              ) {
                reject(
                  'paymentMethodCode',
                  'Payment method is required'
                );
              }

              if (
                formState.paymentAmount <=
                0
              ) {
                reject(
                  'paymentAmount',
                  'Enter a payment amount greater than zero'
                );
              }

              if (
                roundMoney(formState.paymentAmount) >
                roundMoney(previewTotals.patientOutstandingAmount)
              ) {
                reject(
                  'paymentAmount',
                  'Payment amount cannot exceed the outstanding balance'
                );
              }
            }

            if (
              !patientDueIsZero &&
              !formState.payZeroNow &&
              formState.paymentAmount < 0
            ) {
              reject(
                'paymentAmount',
                'Payment amount cannot be negative'
              );
            }

            if (
              hasPayerCoverage &&
              !formState.patientInsuranceId
            ) {
              reject(
                'patientInsuranceId',
                isCoverageLetter
                  ? 'Coverage letter is required'
                  : 'Patient insurance is required'
              );
            }
          }

          if (
            showCardFields &&
            formState.cardLastFour &&
            !/^[0-9]{4}$/.test(
              formState.cardLastFour
            )
          ) {
            reject(
              'cardLastFour',
              'Enter exactly four digits'
            );
          }

          setValidationResult({
            details
          });

          if (
            Object.keys(details)
              .length > 0
          ) {
            const messages =
              Object.values(
                details
              )
                .flat()
                .map(
                  item =>
                    String(
                      item?.message ??
                        ''
                    )
                )
                .filter(
                  Boolean
                );

            dispatch(
              notify({
                msg:
                  messages.join(
                    '\n'
                  ) ||
                  'Please review the billing fields.',

                sev:
                  'warning'
              })
            );

            return false;
          }

          return true;
        };

      const rememberPreAuthorization = (result: any) => {
        const message = String(result?.message ?? '');
        if (!message.toLowerCase().includes('pre-authorization')) {
          return;
        }
        const items = (result?.items ?? [])
          .filter((item: any) =>
            String(item?.billingResult?.message ?? message)
              .toLowerCase()
              .includes('pre-authorization')
          )
          .map((item: any) => ({
            patientServiceProductId: item.patientServiceProductId ?? null,
            label:
              defaultServiceRows.find(row => row.itemId === item.serviceId)?.serviceName ||
              `Service ${item.serviceId}`
          }));
        preAuthAlertPendingRef.current = true;
        setPreAuthAlert(items.length ? items : [{ label: 'Service' }]);
      };

      const prepareServices =
        async () => {
          const unpaidExistingIds =
            unpaidSummaryItems
              .map(
                item =>
                  item.patientServiceProductId
              )
              .filter(
                (
                  id
                ): id is number =>
                  id != null
              );

          if (
            payableSelectedRows.length ===
            0
          ) {
            if (
              unpaidExistingIds.length >
              0
            ) {
              return {
                ids:
                  unpaidExistingIds,
                message:
                  'Using existing unpaid charge lines.'
              };
            }

            if (
              hasNothingToBill
            ) {
              const body:
              PrepareDefaultServicesRequest = {
                patientId,

                facilityId,

                currency:
                  summary.currency ??
                  facilityCurrency,

                coverageType:
                  formState.coverageType,

                patientInsuranceId:
                  hasPayerCoverage
                    ? formState.patientInsuranceId
                    : null,

                items: [],

                requestId:
                  makeRequestId(
                    'PREPARE-DEFAULT-SERVICES'
                  ),

                payZeroNow:
                  formState.payZeroNow
                    ? true
                    : null,

                acceptUncoveredAsCash:
                  hasPayerCoverage
                    ? true
                    : null
              };

              const result =
                await prepareDefaultServices(
                  {
                    encounterId,
                    body
                  }
                ).unwrap();

              setPrepareResultMessage(
                result.message ??
                  'Encounter billing completed. No default services to bill.'
              );
              rememberPreAuthorization(result);

              await refetchSummary();

              return {
                ids: [],
                message:
                  result.message ??
                  'Encounter billing completed. No default services to bill.'
              };
            }

            if (
              resolvePatientOutstandingAmount(
                summary
              ) >
              0
            ) {
              throw new Error(
                'Unable to match unpaid services. Please refresh and try again.'
              );
            }

            const zeroDueBody:
            PrepareDefaultServicesRequest = {
              patientId,

              facilityId,

              currency:
                summary.currency ??
                facilityCurrency,

              coverageType:
                formState.coverageType,

              patientInsuranceId:
                hasPayerCoverage
                  ? formState.patientInsuranceId
                  : null,

              ...toDefaultBillingRequestItems(
                selectedRows
              ),

              requestId:
                makeRequestId(
                  'PREPARE-DEFAULT-SERVICES'
                ),

              payZeroNow:
                null,

              acceptUncoveredAsCash:
                hasPayerCoverage
                  ? true
                  : null
            };

            const zeroDueResult =
              await prepareDefaultServices(
                {
                  encounterId,
                  body:
                    zeroDueBody
                }
              ).unwrap();

            const zeroDueFailed =
              (zeroDueResult.items ??
                [])
                .filter(
                  item =>
                    !item.billingResult
                      ?.processed
                );

            if (
              zeroDueBody.items
                .length >
                0 &&
              zeroDueFailed.length >
                0
            ) {
              throw new Error(
                zeroDueFailed
                  .map(
                    item =>
                      `Service ${item.serviceId}: ${
                        item.billingResult
                          ?.message ??
                        'Not processed'
                      }`
                  )
                  .join('\n') ||
                  'Some services were not processed'
              );
            }

            setPrepareResultMessage(
              zeroDueResult.message ??
                'No patient amount is due. Coverage was saved and the visit is open.'
            );
            rememberPreAuthorization(zeroDueResult);

            await refetchSummary();

            return {
              ids:
                zeroDueResult.items
                  ?.map(
                    item =>
                      item.patientServiceProductId
                  )
                  .filter(
                    (
                      id
                    ): id is number =>
                      id != null
                  ) ??
                [],
              message:
                zeroDueResult.message ??
                'No patient amount is due. Coverage was saved and the visit is open.'
            };
          }

          const body:
          PrepareDefaultServicesRequest = {
            patientId,

            facilityId,

            currency:
              summary.currency ??
              facilityCurrency,

            coverageType:
              formState.coverageType,

            patientInsuranceId:
              hasPayerCoverage
                ? formState.patientInsuranceId
                : null,

            ...toDefaultBillingRequestItems(
              payableSelectedRows
            ),

            requestId:
              makeRequestId(
                'PREPARE-DEFAULT-SERVICES'
              ),

            payZeroNow:
              formState.payZeroNow
                ? true
                : null,

            acceptUncoveredAsCash:
              hasPayerCoverage
                ? true
                : null
          };

          const result =
            await prepareDefaultServices(
              {
                encounterId,
                body
              }
            ).unwrap();

          const preparedItems = [
            ...result.items.map(
              item => ({
                ...item,
                label:
                  `Service ${item.serviceId}`
              })
            ),
            ...(result.procedures ?? []).map(
              procedure => ({
                ...procedure,
                label:
                  `Procedure ${procedure.procedureId}`
              })
            )
          ];

          const successful =
            preparedItems
              .filter(
                item =>
                  item.billingResult
                    ?.processed
              )
              .sort(
                (
                  first,
                  second
                ) =>
                  first.sequence -
                  second.sequence
              );

          if (
            successful.length !==
            preparedItems.length
          ) {
            const failed =
              preparedItems.filter(
                item =>
                  !item.billingResult
                    ?.processed
              );

            const message =
              failed
                .map(
                  item =>
                    `${item.label}: ${
                      item.billingResult
                        ?.message ??
                      'Not processed'
                    }`
                )
                .join('\n');

            throw new Error(
              message ||
                'Some services were not processed'
            );
          }

          // Services held for pre-authorization are not paid now.
          const ids =
            successful
              .filter(
                item =>
                  !isHeldForPreAuthorization(
                    item.billingResult
                  )
              )
              .map(
                item =>
                  item.patientServiceProductId
              );

          setPreparedPspIds(
            ids
          );

          setPrepareResultMessage(
            result.message ??
              'Default services prepared and priced successfully.'
          );
          rememberPreAuthorization(result);

          await refetchSummary();

          return {
            ids,
            message:
              result.message ??
              'Default services prepared and priced successfully.'
          };
        };

      const receivePayment =
        async (
          pspIds: number[],
          billingSummary: EncounterBillingSummary = summary,
          cardPaymentResult?: {
            authorizationCode?: string | null;
            processorReference?: string | null;
            cardLastFour?: string | null;
          } | null
        ) => {
          if (
            formState.payZeroNow ||
            formState.paymentAmount <=
            0
          ) {
            return null;
          }

          const outstanding = Math.max(
            resolvePatientOutstandingAmount(
              billingSummary
            ),
            previewTotals.patientOutstandingAmount
          );

          if (
            outstanding <= 0 ||
            pspIds.length === 0
          ) {
            return null;
          }

          const paymentAmount =
            capPaymentToBalance(
              formState.paymentAmount,
              outstanding
            );

          const request:
          CreateAdvancePaymentRequest = {
            ...newCreateAdvancePaymentRequest,

            patientId,

            encounterId:
              encounterId > 0
                ? encounterId
                : null,

            facilityId:
              facilityId > 0
                ? facilityId
                : null,

            paymentCategory:
              resolvePaymentCategory(
                formState.paymentMethodCode
              ),

            payerType:
              'PATIENT',

            payerId:
              null,

            amount:
              paymentAmount,

            currency:
              billingSummary.currency ??
              facilityCurrency,

            paymentStatus:
              'COMPLETED',

            transactionType:
              'PAYMENT',

            paymentMethodId:
              toNumber(
                paymentMethods.find(
                  (option: any) =>
                    String(option?.value) ===
                    String(formState.paymentMethodCode)
                )?.id ??
                paymentMethods.find(
                  (option: any) =>
                    String(option?.value) ===
                    String(formState.paymentMethodCode)
                )?.key ??
                paymentMethods.find(
                  (option: any) =>
                    String(option?.value) ===
                    String(formState.paymentMethodCode)
                )?.valueId ??
                0
              ),

            paymentMethodCode:
              formState.paymentMethodCode,

            transactionStatus:
              'SUCCESS',

            /*
             * Receipt/payment numbers are generated by the backend.
             * External references are supplied only by an integrated
             * payment processor, not typed manually on this screen.
             */
            receiptNumber:
              null,

            externalReference:
              null,

            authorizationCode:
              cardPaymentResult?.authorizationCode ??
              (formState.authorizationCode
                .trim() ||
              null),

            processorReference:
              cardPaymentResult?.processorReference ??
              (formState.processorReference
                .trim() ||
              null),

            cardLastFour:
              cardPaymentResult?.cardLastFour ??
              (formState.cardLastFour
                .trim() ||
              null),

            bankReference:
              formState.bankReference
                .trim() ||
              null,

            cashRegisterId:
              formState.cashRegisterId,

            notes:
              formState.notes
                .trim() ||
              null,

            patientServiceProductIds:
              pspIds,

            requestId:
              makeRequestId(
                'ADVANCE-PAYMENT'
              )
          };

          const result =
            await createAdvancePayment(
              request
            ).unwrap();

          setLastPaymentResult(
            result
          );

          return result;
        };

      const chargeCreditCardIfNeeded =
        async () => {
          const creditCardCollect =
            await collectCreditCardAmountOrSkip(
              formState.paymentMethodCode,
              formState.paymentAmount,
              {
                 patientId,

               sourceType: 'ENCOUNTER',

               sourceReferenceId: encounterId,

               facilityId,
                currency:
                  'SAR',

                onAmount:
                  onCreditCardPaymentAmount,

                manualEntry:
                  formState.manualCardEntry
                    ? {
                      panNumber:
                        formState.manualCardPanNumber,
                      transactionId:
                        formState.manualCardTransactionId
                    }
                    : null
              }
            );

          if (
            !creditCardCollect.proceed
          ) {
            dispatch(
              notify({
                msg:
                  creditCardCollect.result
                    ?.message ??
                  'Credit card payment was not completed.',
                sev: 'warning'
              })
            );

            return {
              proceed: false as const
            };
          }

          return {
            proceed: true as const,
            cardResult:
              creditCardCollect.skipped
                ? null
                : {
                  authorizationCode:
                    creditCardCollect.result
                      ?.authorizationCode ??
                    null,
                  processorReference:
                    creditCardCollect.result
                      ?.processorReference ??
                    null,
                  cardLastFour:
                    creditCardCollect.result
                      ?.cardLastFour ??
                    null
                }
          };
        };

      const handleConfirm =
        async () => {
          lastConfirmPayZeroNowRef.current =
            false;

          if (
            isViewOnlyMode
          ) {
            return false;
          }

          if (
            isReadOnly ||
            !validate()
          ) {
            return false;
          }

          setIsConfirming(
            true
          );
          onConfirmingChange?.(
            true
          );

          try {
            if (
              hasNothingToBill
            ) {
              try {
                const {
                  message:
                    preparedMessage
                } =
                  await prepareServices();

                await refetchSummary();

                setSummaryRefreshKey(
                  previous =>
                    previous + 1
                );

                if (
                  !String(preparedMessage ?? '')
                    .toLowerCase()
                    .includes('pre-authorization')
                ) {
                  dispatch(
                    notify({
                      msg:
                        preparedMessage ??
                        'Encounter billing completed. No default services to bill.',
                      sev: 'success'
                    })
                  );
                }

                if (
                  onPaymentSaved
                ) {
                  await onPaymentSaved();
                }

                finishAfterPreAuthAlert(() => {
                  if (onPaymentDeferred) {
                    onPaymentDeferred();
                  } else if (onNothingToPay) {
                    onNothingToPay();
                  } else if (onReceiptClosed) {
                    onReceiptClosed();
                  }
                });

                return true;
              } catch (
                error: any
              ) {
                dispatch(
                  notify({
                    msg:
                      normalizeError(
                        error
                      ),
                    sev:
                      'warning'
                  })
                );

                return false;
              }
            }

            try {
            const {
              ids,
              message:
                preparedMessage
            } =
              await prepareServices();

            const refreshed =
              await refetchSummary();

            const billingSummary: EncounterBillingSummary =
              refreshed?.data ??
              summary;

            const payableIds =
              getUnpaidSummaryItems(
                billingSummary
              )
                .map(
                  item =>
                    item.patientServiceProductId
                )
                .filter(
                  (
                    id
                  ): id is number =>
                    id != null
                );

            const paymentTargetIds =
              payableIds.length >
              0
                ? payableIds
                : ids;

            const refreshedOutstanding =
              resolvePatientOutstandingAmount(
                billingSummary
              );

            const confirmedPatientDueIsZero =
              Math.round(
                (Number(
                  previewTotals.patientOutstandingAmount
                ) +
                  Number.EPSILON) *
                  100
              ) / 100 <=
                0 &&
              Math.round(
                (Number(
                  refreshedOutstanding
                ) +
                  Number.EPSILON) *
                  100
              ) / 100 <=
                0;

            if (
              paymentTargetIds.length ===
                0 &&
              !confirmedPatientDueIsZero &&
              !formState.payZeroNow
            ) {
              dispatch(
                notify({
                  msg:
                    'No unpaid services were found for this payment.',
                  sev: 'warning'
                })
              );

              return false;
            }

            const payZeroNow =
              formState.payZeroNow;

            if (
              payZeroNow ||
              confirmedPatientDueIsZero
            ) {
              setSummaryRefreshKey(
                previous =>
                  previous + 1
              );

              const remainingAmount =
                Math.max(
                  refreshedOutstanding,
                  previewTotals.patientOutstandingAmount
                );

              dispatch(
                notify({
                  msg:
                    confirmedPatientDueIsZero
                      ? 'No patient amount is due. Coverage was saved and the visit is open.'
                      : preparedMessage ??
                        `Services prepared. ${formatMoney(
                          remainingAmount,
                          activeCurrency
                        )} remains to be collected from the patient.`,
                  sev: 'success'
                })
              );

              if (
                onPaymentSaved
              ) {
                await onPaymentSaved();
              }

              finishAfterPreAuthAlert(() => {
                if (onPaymentDeferred) {
                  onPaymentDeferred();
                } else if (onNothingToPay) {
                  onNothingToPay();
                } else if (onReceiptClosed) {
                  onReceiptClosed();
                }
              });

              lastConfirmPayZeroNowRef.current = true;

              return true;
            }

            if (
              Math.round(
                (Number(
                  previewTotals.patientOutstandingAmount
                ) +
                  Number.EPSILON) *
                  100
              ) / 100 <=
                0 &&
              refreshedOutstanding >
                0
            ) {
              dispatch(
                notify({
                  msg:
                    `Patient amount due is ${formatMoney(
                      refreshedOutstanding,
                      activeCurrency
                    )}. Select a payment method to continue.`,
                  sev:
                    'warning'
                })
              );

              return false;
            }

            const creditCardCharge =
              await chargeCreditCardIfNeeded();

            if (
              !creditCardCharge.proceed
            ) {
              return false;
            }

            const paymentResult =
              await receivePayment(
                paymentTargetIds,
                billingSummary,
                creditCardCharge.cardResult
              );

            setSummaryRefreshKey(
              previous =>
                previous + 1
            );

            const postPaymentRefresh =
              await refetchSummary();

            const finalBillingSummary: EncounterBillingSummary =
              postPaymentRefresh?.data ??
              billingSummary;

            if (
              paymentResult
            ) {
              setLockAfterConfirm(
                true
              );
            } else {
              dispatch(
                notify({
                  msg:
                    'No payment was collected. The selected services may already be fully paid.',
                  sev: 'warning'
                })
              );

              return false;
            }

            const receipt =
              buildReceiptData(
                paymentResult,
                finalBillingSummary
              );

            openReceipt(
              receipt
            );

            dispatch(
              notify({
                msg:
                  `Payment ${paymentResult.paymentNumber} received and reserved successfully.`,

                sev:
                  'success'
              })
            );

            if (
              onPaymentSaved
            ) {
              await onPaymentSaved();
            }

            return true;
          } catch (
            error: any
          ) {
            dispatch(
              notify({
                msg:
                  normalizeError(
                    error
                  ),

                sev:
                  'warning'
              })
            );

            return false;
          }
          } finally {
            setIsConfirming(
              false
            );
            onConfirmingChange?.(
              false
            );
          }
        };

      const handleClear =
        () => {
          setFormState(
            initialFormState
          );

          setPreparedPspIds(
            []
          );

          setValidationResult(
            {}
          );

          setLockAfterConfirm(
            false
          );

          setLastPaymentResult(
            null
          );

          setPrepareResultMessage(
            null
          );

          setReceiptPreview(
            null
          );

          setReceiptModalOpen(
            false
          );

          fullyPaidNotifiedRef.current =
            false;

          setDefaultServiceRows(
            previous =>
              previous.map(
                (
                  row,
                  index
                ) => ({
                  ...row,

                  selected:
                    true,

                  isExempted:
                    false,

                  quantity:
                    1,

                  sequence:
                    index + 1
                })
              )
          );

          if (
            setPatientInsurance
          ) {
            setPatientInsurance(
              newPatientInsurance
            );
          }
        };

      useImperativeHandle(
        ref,
        () => ({
          confirm:
            handleConfirm,

          clear:
            handleClear,

          validate,

          wasPayZeroNowConfirmed: () => lastConfirmPayZeroNowRef.current,

          getPaymentAmount: () =>
            getEnteredPaymentAmount(
              formState.paymentAmount
            ),

          getPaymentMethodCode: () =>
            formState.paymentMethodCode
        })
      );

      const summaryDisplayRecord =
        useMemo(
          () => ({
            chargeNumber:
              summary.chargeNumber ??
              (previewTotals.isPreview
                ? 'Pending'
                : '-'),

            currency:
              activeCurrency,

            grossAmount:
              formatDisplayMoney(
                previewTotals.grossAmount
              ),

            discountAmount:
              formatDisplayMoney(
                previewTotals.discountAmount
              ),

            exemptionAmount:
              formatDisplayMoney(
                previewTotals.exemptionAmount
              ),

            taxAmount:
              formatDisplayMoney(
                previewTotals.taxAmount
              ),

            netAmount:
              formatDisplayMoney(
                previewTotals.netAmount
              ),

            patientResponsibilityAmount:
              formatDisplayMoney(
                previewTotals.patientResponsibilityAmount
              ),

            insuranceResponsibilityAmount:
              formatDisplayMoney(
                previewTotals.insuranceResponsibilityAmount
              ),

            patientOutstandingAmount:
              formatDisplayMoney(
                previewTotals.patientOutstandingAmount
              ),

            walletAvailableBalance:
              walletAmountLoading
                ? '—'
                : formatMoney(
                    lastPaymentResult?.walletAvailableBalance ??
                      walletAvailableBalance,
                    activeCurrency
                  ),

            walletReservedBalance:
              walletAmountLoading
                ? '—'
                : formatMoney(
                    lastPaymentResult?.walletReservedBalance ??
                      walletReservedBalance,
                    activeCurrency
                  ),

            paymentNumber:
              lastPaymentResult?.paymentNumber ??
              '-',

            paymentTransactionNumber:
              lastPaymentResult?.paymentTransactionNumber ??
              '-',

            isPreview:
              previewTotals.isPreview &&
              amountsLoading
          }),
          [
            summary,
            previewTotals,
            activeCurrency,
            lastPaymentResult,
            amountsLoading,
            walletAmountLoading,
            walletAvailableBalance,
            walletReservedBalance
          ]
        );

      const paginatedDefaultServices =
        useMemo(() => {
          const start =
            page *
            rowsPerPage;

          return defaultServiceRows.slice(
            start,
            start +
              rowsPerPage
          );
        }, [
          defaultServiceRows,
          page,
          rowsPerPage
        ]);

      const toggleAllSelected =
        (
          checked: boolean
        ) => {
          setDefaultServiceRows(
            previous =>
              previous.map(
                row => ({
                  ...row,
                  selected:
                    checked
                })
              )
          );
        };

      const updateServiceRow =
        (
          rowKey: string,
          partial:
            Partial<DefaultServiceRow>
        ) => {
          const shouldRefreshPricing =
            partial.isExempted !=
              null ||
            partial.quantity !=
              null ||
            partial.selected !=
              null;

          if (shouldRefreshPricing) {
            setPricingPreviewLoading(
              true
            );
            setDisplayReadyEncounterId(
              null
            );
            setPreviewSettledEncounterId(
              null
            );
          }

          setDefaultServiceRows(
            previous =>
              previous.map(
                row => {
                  if (
                    row.id !==
                    rowKey
                  ) {
                    return shouldRefreshPricing
                      ? {
                          ...row,
                          calculatedPrice:
                            null,
                          priceSource:
                            null,
                          priceListItemCode:
                            null,
                          previewGrossAmount:
                            null,
                          previewDiscountAmount:
                            null,
                          previewTaxAmount:
                            null,
                          previewNetAmount:
                            null,
                          patientShare:
                            null,
                          insuranceShare:
                            null
                        }
                      : row;
                  }

                  return {
                    ...row,
                    ...partial,
                    ...(shouldRefreshPricing
                      ? {
                          calculatedPrice:
                            null,
                          priceSource:
                            null,
                          priceListItemCode:
                            null,
                          previewGrossAmount:
                            null,
                          previewDiscountAmount:
                            null,
                          previewTaxAmount:
                            null,
                          previewNetAmount:
                            null,
                          patientShare:
                            null,
                          insuranceShare:
                            null
                        }
                      : {})
                  };
                }
              )
          );
        };

      const defaultServiceColumns:
      ColumnConfig[] = [
        {
          key:
            'selected',

          title: (
            <Checkbox
              checked={
                selectedAll
              }
              indeterminate={
                !selectedAll &&
                selectedSome
              }
              onChange={(
                _,
                checked
              ) =>
                toggleAllSelected(
                  checked
                )
              }
              disabled={
                areServicesLocked
              }
            />
          ),

          dataKey:
            'selected',

          width:
            70,

          render:
            (
              row:
                DefaultServiceRow
            ) => (
              <Checkbox
                checked={
                  row.selected
                }
                onChange={(
                  _,
                  checked
                ) =>
                  updateServiceRow(
                    row.id,
                    {
                      selected:
                        checked
                    }
                  )
                }
                disabled={
                  areServicesLocked ||
                  !isDefaultServicePayable(
                    row,
                    summary
                  )
                }
              />
            )
        },

        {
          key:
            'sequence',

          title:
            <Translate>
              Order
            </Translate>,

          dataKey:
            'sequence',

          width:
            80
        },

        {
          key:
            'serviceType',

          title:
            <Translate>
              Service Type
            </Translate>,

          dataKey:
            'serviceType',

          width:
            150,

          render:
            (
              row:
                DefaultServiceRow
            ) =>
              formatEnumString(
                row.serviceType
              ) || '-'
        },

        {
          key:
            'serviceName',

          title:
            <Translate>
              Service Name
            </Translate>,

          dataKey:
            'serviceName',

          width:
            240
        },

        {
          key:
            'quantity',

          title:
            <Translate>
              Quantity
            </Translate>,

          dataKey:
            'quantity',

          width:
            110
        },

        {
          key:
            'setupPrice',

          title:
            <Translate>
              Setup Price
            </Translate>,

          dataKey:
            'setupPrice',

          width:
            120,

          render:
            (
              row:
                DefaultServiceRow
            ) =>
              formatMoney(
                row.setupPrice,
                activeCurrency
              )
        },

        {
          key:
            'calculatedPrice',

          title:
            <Translate>
              Calculated Price
            </Translate>,

          dataKey:
            'calculatedPrice',

          width:
            130,

          render:
            (
              row:
                DefaultServiceRow
            ) =>
              amountsLoading
                ? '—'
                : row.calculatedPrice ==
                    null
                  ? '-'
                  : formatMoney(
                      row.calculatedPrice,
                      activeCurrency
                    )
        },

        ...(formState.coverageType ===
        'INSURANCE'
          ? [
              {
                key:
                  'priceListItemCode',

                title:
                  <Translate>
                    Waseel Code
                  </Translate>,

                dataKey:
                  'priceListItemCode',

                width:
                  130,

                render:
                  (
                    row:
                      DefaultServiceRow
                  ) =>
                    row.priceListItemCode ??
                    '-'
              },
              {
                key:
                  'patientShare',

                title:
                  <Translate>
                    Patient Co-pay
                  </Translate>,

                dataKey:
                  'patientShare',

                width:
                  120,

                render:
                  (
                    row:
                      DefaultServiceRow
                  ) =>
                    row.patientShare ==
                    null
                      ? '-'
                      : formatMoney(
                          row.patientShare,
                          activeCurrency
                        )
              },
              {
                key:
                  'insuranceShare',

                title:
                  <Translate>
                    Payer Share
                  </Translate>,

                dataKey:
                  'insuranceShare',

                width:
                  120,

                render:
                  (
                    row:
                      DefaultServiceRow
                  ) =>
                    row.insuranceShare ==
                    null
                      ? '-'
                      : formatMoney(
                          row.insuranceShare,
                          activeCurrency
                        )
              }
            ]
          : []),

        {
          key:
            'isExempted',

          title:
            <Translate>
              Exempted
            </Translate>,

          dataKey:
            'isExempted',

          width:
            120,

          render:
            (
              row:
                DefaultServiceRow
            ) => (
              <Checkbox
                checked={
                  row.isExempted
                }
                onChange={(
                  _,
                  checked
                ) =>
                  updateServiceRow(
                    row.id,
                    {
                      isExempted:
                        checked
                    }
                  )
                }
                disabled={
                  areServicesLocked ||
                  !row.selected
                }
              />
            )
        },

        {
          key:
            'prepared',

          title:
            <Translate>
              Status
            </Translate>,

          dataKey:
            'prepared',

          width:
            120,

          render:
            (
              row:
                DefaultServiceRow
            ) => {
              const isPrepared =
                billedRowKeys.has(
                  row.id
                );
              const billedItem =
                (summary.items ?? []).find(
                  item =>
                    isBilledItemOfRow(
                      item,
                      row
                    )
                );
              const lineDue =
                billedItem
                  ? getLineDueAmount(
                      billedItem
                    )
                  : 0;
              const isPaid =
                isPrepared &&
                lineDue <= 0;

              if (isPaid) {
                return (
                  <Tag
                    size="sm"
                    color="blue"
                  >
                    Paid
                  </Tag>
                );
              }

              if (
                isPrepared &&
                lineDue > 0
              ) {
                return (
                  <Tag
                    size="sm"
                    color="orange"
                  >
                    Due
                  </Tag>
                );
              }

              return isPrepared ? (
                <Tag
                  size="sm"
                  color="green"
                >
                  Prepared
                </Tag>
              ) : (
                <Tag
                  size="sm"
                >
                  Pending
                </Tag>
              );
            }
        }
      ];

      const billedItemColumns:
      ColumnConfig[] = [
        {
          key:
            'itemName',

          title:
            <Translate>
              Item
            </Translate>,

          dataKey:
            'itemName',

          width:
            240,

          render:
            (
              row:
                EncounterBillingItemSummary
            ) =>
              resolveBillingItemName(
                row,
                defaultServiceRows
              )
        },

        {
          key:
            'billingItemType',

          title:
            <Translate>
              Service Type
            </Translate>,

          dataKey:
            'billingItemType',

          width:
            140,

          render:
            (
              row:
                EncounterBillingItemSummary
            ) =>
              formatBillingItemType(
                row.billingItemType
              )
        },

        {
          key:
            'setupUnitPrice',

          title:
            <Translate>
              Setup Price
            </Translate>,

          dataKey:
            'setupUnitPrice',

          width:
            110,

          render:
            (
              row:
                EncounterBillingItemSummary
            ) =>
              formatMoney(
                row.setupUnitPrice,
                row.currency ??
                  activeCurrency
              )
        },

        {
          key:
            'unitPrice',

          title:
            <Translate>
              Resolved Price
            </Translate>,

          dataKey:
            'unitPrice',

          width:
            110,

          render:
            (
              row:
                EncounterBillingItemSummary
            ) =>
              formatMoney(
                row.unitPrice,
                row.currency ??
                  activeCurrency
              )
        },

        ...(isInsurance
          ? [
              {
                key: 'priceListItemCode',
                title: (
                  <Translate>
                    Waseel Code
                  </Translate>
                ),
                dataKey: 'priceListItemCode',
                width: 120,
                render: (
                  row: EncounterBillingItemSummary
                ) =>
                  row.priceListItemCode ??
                  row.itemCode ??
                  '-'
              },
              {
                key: 'discountFactor',
                title: (
                  <Translate>
                    Factor
                  </Translate>
                ),
                dataKey: 'discountFactor',
                width: 90,
                render: (
                  row: EncounterBillingItemSummary
                ) =>
                  computeDiscountFactor(row)
              },
              {
                key: 'taxAmount',
                title: (
                  <Translate>
                    Tax
                  </Translate>
                ),
                dataKey: 'taxAmount',
                width: 100,
                render: (
                  row: EncounterBillingItemSummary
                ) =>
                  formatMoney(
                    row.taxAmount,
                    row.currency ?? activeCurrency
                  )
              }
            ]
          : []),

        {
          key:
            'netAmount',

          title:
            <Translate>
              Calculated (Net)
            </Translate>,

          dataKey:
            'netAmount',

          width:
            120,

          render:
            (
              row:
                EncounterBillingItemSummary
            ) =>
              formatMoney(
                row.netAmount,
                row.currency ??
                  activeCurrency
              )
        },

        {
          key:
            'patientResponsibilityAmount',

          title:
            <Translate>
              Patient Share
            </Translate>,

          dataKey:
            'patientResponsibilityAmount',

          width:
            130,

          render:
            (
              row:
                EncounterBillingItemSummary
            ) =>
              formatMoney(
                row.patientResponsibilityAmount,
                row.currency ??
                  activeCurrency
              )
        },

        {
          key:
            'insuranceResponsibilityAmount',

          title:
            <Translate>
              Insurance Share
            </Translate>,

          dataKey:
            'insuranceResponsibilityAmount',

          width:
            140,

          render:
            (
              row:
                EncounterBillingItemSummary
            ) =>
              formatMoney(
                row.insuranceResponsibilityAmount,
                row.currency ??
                  activeCurrency
              )
        },

        {
          key:
            'reservedAmount',

          title:
            <Translate>
              Reserved
            </Translate>,

          dataKey:
            'reservedAmount',

          width:
            110,

          render:
            (
              row:
                EncounterBillingItemSummary
            ) =>
              formatMoney(
                row.reservedAmount,
                row.currency ??
                  activeCurrency
              )
        },

        {
          key:
            'outstandingAmount',

          title:
            <Translate>
              Balance Due
            </Translate>,

          dataKey:
            'outstandingAmount',

          width:
            120,

          render:
            (
              row:
                EncounterBillingItemSummary
            ) =>
              formatMoney(
                row.outstandingAmount,
                row.currency ??
                  activeCurrency
              )
        },

        {
          key:
            'status',

          title:
            <Translate>
              Status
            </Translate>,

          dataKey:
            'status',

          width:
            130,

          render:
            (
              row:
                EncounterBillingItemSummary
            ) => (
              <MyBadgeStatus
                color={
                  row.status ===
                    'CLOSED' ||
                  row.status ===
                    'FULLY_ALLOCATED'
                    ? '#2e7d32'
                    : row.status ===
                        'CANCELLED' ||
                      row.status ===
                        'REVERSED'
                    ? '#d32f2f'
                    : '#1976d2'
                }
                contant={
                  row.status
                }
              />
            )
        }
      ];

      const direction =
        localStorage.getItem(
          'direction'
        ) ??
        'LTR';

      const dir =
        direction === 'RTL'
          ? 'rtl'
          : 'ltr';

      const internalActionButtons =
        showInternalButtons ? (
          <div className="payment-info__actions-bar">
            <MyButton
              appearance="subtle"
              onClick={
                handleClear
              }
              disabled={
                isLocked
              }
            >
              Clear
            </MyButton>

            <MyButton
              appearance="ghost"
              loading={
                preparingServices
              }
              onClick={async () => {
                if (
                  isReadOnly ||
                  !validate()
                ) {
                  return;
                }

                try {
                  const {
                    message:
                      preparedMessage
                  } =
                    await prepareServices();

                  if (
                    !String(preparedMessage ?? '')
                      .toLowerCase()
                      .includes('pre-authorization')
                  ) {
                    dispatch(
                      notify({
                        msg:
                          preparedMessage,

                        sev:
                          'success'
                      })
                    );
                  }
                } catch (
                  error: any
                ) {
                  dispatch(
                    notify({
                      msg:
                        normalizeError(
                          error
                        ),

                      sev:
                        'warning'
                    })
                  );
                }
              }}
              disabled={
                isLocked ||
                areServicesLocked ||
                selectedRows.length ===
                  0
              }
            >
              Prepare Services
            </MyButton>

            <MyButton
              appearance="primary"
              loading={
                creatingPayment
              }
              onClick={async () => {
                if (
                  isReadOnly
                ) {
                  return;
                }

                if (
                  patientDueIsZero
                ) {
                  await handleConfirm();
                  return;
                }

                if (
                  formState.payZeroNow
                ) {
                  if (
                    !validate()
                  ) {
                    return;
                  }

                  try {
                    await prepareServices();

                    await refetchSummary();

                    dispatch(
                      notify({
                        msg:
                          `Services prepared. ${formatMoney(
                            previewTotals.patientOutstandingAmount,
                            activeCurrency
                          )} remains to be collected from the patient.`,
                        sev: 'success'
                      })
                    );
                  } catch (
                    error: any
                  ) {
                    dispatch(
                      notify({
                        msg:
                          normalizeError(
                            error
                          ),

                        sev:
                          'warning'
                      })
                    );
                  }

                  return;
                }

                if (
                  formState.paymentAmount <=
                  0
                ) {
                  dispatch(
                    notify({
                      msg:
                        'Enter a payment amount greater than zero.',

                      sev:
                        'warning'
                    })
                  );
                  return;
                }

                if (
                  !formState.paymentMethodCode
                ) {
                  dispatch(
                    notify({
                      msg:
                        'Select a payment method.',

                      sev:
                        'warning'
                    })
                  );
                  return;
                }

                try {
                  const prepared =
                    preparedPspIds.length >
                    0
                      ? {
                          ids:
                            preparedPspIds,
                          message:
                            prepareResultMessage ??
                            'Default services already prepared.'
                        }
                      : await prepareServices();

                  const creditCardCharge =
                    await chargeCreditCardIfNeeded();

                  if (
                    !creditCardCharge.proceed
                  ) {
                    return;
                  }

                  const result =
                    await receivePayment(
                      prepared.ids,
                      summary,
                      creditCardCharge.cardResult
                    );

                  const refreshed =
                    await refetchSummary();

                  const billingSummary: EncounterBillingSummary =
                    refreshed?.data ??
                    summary;

                  setLockAfterConfirm(
                    true
                  );

                  const receipt =
                    buildReceiptData(
                      result,
                      billingSummary
                    );

                  openReceipt(
                    receipt
                  );

                  dispatch(
                    notify({
                      msg:
                        `Payment ${result?.paymentNumber ?? ''} received and reserved successfully.`,

                      sev:
                        'success'
                    })
                  );

                  if (
                    onPaymentSaved
                  ) {
                    await onPaymentSaved();
                  }
                } catch (
                  error: any
                ) {
                  dispatch(
                    notify({
                      msg:
                        normalizeError(
                          error
                        ),

                      sev:
                        'warning'
                    })
                  );
                }
              }}
              disabled={
                isLocked ||
                formState.payZeroNow ||
                formState.paymentAmount <=
                  0
              }
            >
              Receive & Reserve
            </MyButton>
          </div>
        ) : null;

      return (
        <Form
          fluid
          className="patient-billing-info"
          dir={dir}
        >
          <div className="payment-info__header">
            <div className="payment-info__summary-strip">
              <SummaryMetric
                label="Charge Number"
                value={
                  amountsLoading
                    ? '—'
                    : summary.chargeNumber ??
                      '-'
                }
                mono
              />
              <SummaryMetric
                label="Currency"
                value={activeCurrency}
              />
              <SummaryMetric
                label="Net Amount"
                value={formatDisplayMoney(
                  previewTotals.netAmount
                )}
                loading={amountsLoading}
              />
              <SummaryMetric
                label="Amount Due"
                value={formatDisplayMoney(
                  previewTotals.patientOutstandingAmount
                )}
                variant="highlight"
                loading={amountsLoading}
              />
              <SummaryMetric
                label="Wallet Available"
                value={
                  walletAmountLoading
                    ? '—'
                    : formatMoney(
                        walletAvailableBalance,
                        activeCurrency
                      )
                }
                variant="success"
                loading={walletAmountLoading}
              />
            </div>

            <div className="payment-info__stepper">
              <WorkflowStep
                index={1}
                label="Coverage"
                state={
                  servicesArePrepared
                    ? 'done'
                    : 'active'
                }
              />
              <div
                className={`payment-info__stepper-connector${
                  servicesArePrepared
                    ? ' payment-info__stepper-connector--done'
                    : ''
                }`}
              />
              <WorkflowStep
                index={2}
                label="Prepare Services"
                state={
                  servicesArePrepared
                    ? 'done'
                    : 'pending'
                }
              />
              <div
                className={`payment-info__stepper-connector${
                  lockAfterConfirm
                    ? ' payment-info__stepper-connector--done'
                    : servicesArePrepared
                      ? ' payment-info__stepper-connector--active'
                      : ''
                }`}
              />
              <WorkflowStep
                index={3}
                label="Receive Payment"
                state={
                  lockAfterConfirm
                    ? 'done'
                    : servicesArePrepared
                      ? 'active'
                      : 'pending'
                }
              />
            </div>

            {prepareResultMessage ? (
              <Message
                showIcon
                type="success"
                className="payment-info__message"
              >
                {prepareResultMessage}
              </Message>
            ) : null}
          </div>

          <div className="payment-info__layout">
            <div className="payment-info__main-column">
          <Panel
            bordered
            className="payment-info__panel"
            header={
              <div className="payment-info__panel-header">
                <Translate>
                  Coverage
                </Translate>
              </div>
            }
          >
            <div className="payment-info__field-grid payment-info__field-grid--single">
            <MyInput
              vr={
                validationResult
              }
              column
              required
              fieldLabel="Coverage Type"
              fieldType="select"
              fieldName="coverageType"
              selectData={[
                {
                  label:
                    'Self Pay',
                  value:
                    'SELF_PAY'
                },
                {
                  label:
                    'Insurance',
                  value:
                    'INSURANCE'
                },
                {
                  label:
                    'Coverage Letter',
                  value:
                    'COVERAGE_LETTER'
                }
              ]}
              selectDataLabel="label"
              selectDataValue="value"
              record={
                formState
              }
              setRecord={applyCoverageChange}
              disabled={
                isLocked
              }
              searchable={
                false
              }
            />
            </div>

            {isCoverageLetter ? (
              <CoverageLetterPanel
                patientId={
                  patientId
                }
                facilityId={
                  facilityId
                }
                value={
                  formState.patientInsuranceId
                }
                onChange={
                  handleCoverageLetterChange
                }
                coverageLetterId={
                  (
                    encounterCoverage as {
                      coverageLetterId?: number | null;
                    } | null
                  )?.coverageLetterId ??
                  null
                }
                disabled={
                  isLocked
                }
                vr={
                  validationResult
                }
              />
            ) : null}

            {isInsurance ? (
              <div className="payment-info__field-grid payment-info__field-grid--compact">
                <MyInput
                  vr={
                    validationResult
                  }
                  column
                  required
                  fieldLabel="Patient Insurance"
                  fieldType="selectPagination"
                  fieldName="patientInsuranceId"
                  selectData={
                    insuranceSelectData
                  }
                  selectDataLabel="label"
                  selectDataValue="id"
                  record={
                    formState
                  }
                  setRecord={setFormState}
                  disabled={
                    isLocked
                  }
                  searchable
                  loading={
                    insuranceResponse.isFetching
                  }
                  hasMore={
                    hasMoreInsurances
                  }
                  onFetchMore={() =>
                    setInsurancePage(
                      previous =>
                        previous + 1
                    )
                  }
                  searchKeyWard={
                    insuranceSearchKeyword
                  }
                  setSearchKeyWard={
                    setInsuranceSearchKeyword
                  }
                />

                <MyInput
                  column
                  disabled
                  fieldLabel="Payer NPHIES ID"
                  fieldName="payerNphiesId"
                  record={
                    displayedPatientInsurance ??
                    {}
                  }
                  setRecord={() =>
                    undefined
                  }
                />

                <MyInput
                  column
                  disabled
                  fieldLabel="Member Card ID"
                  fieldName="memberCardId"
                  record={
                    displayedPatientInsurance ??
                    {}
                  }
                  setRecord={() =>
                    undefined
                  }
                />

                <MyInput
                  column
                  disabled
                  fieldLabel="Policy Number"
                  fieldName="policyNumber"
                  record={
                    displayedPatientInsurance ??
                    {}
                  }
                  setRecord={() =>
                    undefined
                  }
                />

                <MyInput
                  column
                  disabled
                  fieldLabel="Policy Holder"
                  fieldName="policyHolderName"
                  record={
                    displayedPatientInsurance ??
                    {}
                  }
                  setRecord={() =>
                    undefined
                  }
                />

                <MyInput
                  column
                  disabled
                  fieldLabel="Policy Class"
                  fieldName="policyClassName"
                  record={
                    displayedPatientInsurance ??
                    {}
                  }
                  setRecord={() =>
                    undefined
                  }
                />

                <MyInput
                  column
                  disabled
                  fieldLabel="Insurance Group"
                  fieldName="groupName"
                  record={
                    displayedPatientInsurance ??
                    {}
                  }
                  setRecord={() =>
                    undefined
                  }
                />

                <MyInput
                  column
                  disabled
                  fieldLabel="Group Number"
                  fieldName="groupNumber"
                  record={
                    displayedPatientInsurance ??
                    {}
                  }
                  setRecord={() =>
                    undefined
                  }
                />

                <MyInput
                  column
                  disabled
                  fieldLabel="Plan Code"
                  fieldName="planCode"
                  record={
                    displayedPatientInsurance ??
                    {}
                  }
                  setRecord={() =>
                    undefined
                  }
                />

                <MyInput
                  column
                  disabled
                  fieldLabel="Network"
                  fieldName="networkId"
                  record={
                    displayedPatientInsurance ??
                    {}
                  }
                  setRecord={() =>
                    undefined
                  }
                />

                <MyInput
                  column
                  disabled
                  fieldLabel="GP Visit Copay"
                  fieldName="gpVisitCopay"
                  record={
                    displayedPatientInsurance ??
                    {}
                  }
                  setRecord={() =>
                    undefined
                  }
                />

                <MyInput
                  column
                  disabled
                  fieldLabel="Specialist Visits Limit"
                  fieldName="specialistVisitsLimit"
                  record={
                    displayedPatientInsurance ??
                    {}
                  }
                  setRecord={() =>
                    undefined
                  }
                />

                <div className="payment-info__eligibility-status">
                  <MyInput
                    column
                    disabled
                    fieldLabel="Eligibility Status"
                    fieldName="eligibilityStatus"
                    record={{
                      eligibilityStatus:
                        displayedEligibilityStatus
                    }}
                    setRecord={() =>
                      undefined
                    }
                  />

                  {showCheckEligibilityButton ? (
                    <MyButton
                      appearance="primary"
                      loading={
                        isCheckingEligibility
                      }
                      disabled={
                        isCheckingEligibility ||
                        !formState.patientInsuranceId
                      }
                      onClick={() => {
                        void handleCheckEligibility();
                      }}
                    >
                      Check Eligibility
                    </MyButton>
                  ) : null}
                </div>

                {isInsurance ? (
                  <CoverageContractTermsSummary
                    insurance={
                      displayedPatientInsurance ??
                      patientInsurance ??
                      null
                    }
                    encounterType={
                      localEncounter?.encounterType
                    }
                    facilityId={facilityId}
                    departmentId={departmentId}
                    cashServices={selectedRows.filter(
                      row =>
                        row.contractCashReason
                    )}
                    pricingError={pricingPreviewError}
                    isWaseelEnabled={
                      selectedPayor?.isWaseelEnabled
                    }
                    payerNphiesId={
                      selectedPayor?.nphiesId
                    }
                  />
                ) : null}

                <MyInput
                  column
                  disabled
                  fieldLabel="Expiration Date"
                  fieldType="date"
                  fieldName="expirationDate"
                  record={
                    displayedPatientInsurance ??
                    {}
                  }
                  setRecord={() =>
                    undefined
                  }
                />
              </div>
            ) : null}

            {isInsurance &&
            requiresWaseelEligibility ? (
              <Panel
                bordered
                className="payment-info__panel payment-info__panel--nested"
                header={
                  <div className="payment-info__panel-header">
                    <Translate>
                      Waseel Coverage Details
                    </Translate>
                  </div>
                }
              >
                <WaseelCoverageDetailsView
                  variant="payment"
                  waseelCoverage={waseelCoverage}
                  loading={loadingWaseelCoverage}
                  hasError={Boolean(waseelCoverageError)}
                  currency={activeCurrency}
                  showEmptyMessage={!formState.patientInsuranceId}
                  emptyMessage="Select a patient insurance to load Waseel coverage."
                />
              </Panel>
            ) : null}
          </Panel>

          <Panel
            bordered
            className="payment-info__panel"
            header={
              <div className="payment-info__panel-header">
                <Translate>
                  Default Services
                </Translate>
                <div className="payment-info__panel-status">
                  {servicesArePrepared ? (
                    <Tag
                      size="sm"
                      color="green"
                    >
                      Prepared
                    </Tag>
                  ) : skipDefaultServicesForReview ? (
                    <Tag size="sm" color="blue">
                      Follow-up review
                    </Tag>
                  ) : (
                    <Tag size="sm">
                      Select services to prepare
                    </Tag>
                  )}
                </div>
              </div>
            }
          >
          {skipDefaultServicesForReview ? (
            <Message type="info" showIcon>
              This follow-up is within 14 days of the previous visit, so it is
              treated as a review and default services are not billed.
            </Message>
          ) : null}
          <div className="payment-info__table-wrapper">
            <MyTable
              data={
                paginatedDefaultServices
              }
              columns={
                defaultServiceColumns
              }
              loading={
                isLoadingDefaultItems ||
                followUpReviewDecisionPending
              }
              height={
                260
              }
              page={
                page
              }
              rowsPerPage={
                rowsPerPage
              }
              totalCount={
                defaultServiceRows.length
              }
              onPageChange={(
                _,
                newPage
              ) =>
                setPage(
                  newPage
                )
              }
              onRowsPerPageChange={
                event => {
                  setRowsPerPage(
                    parseInt(
                      event.target.value,
                      10
                    )
                  );

                  setPage(
                    0
                  );
                }
              }
            />
          </div>
          </Panel>

          <Panel
            bordered
            className="payment-info__panel"
            header={
              <div className="payment-info__panel-header">
                <Translate>
                  Charge Lines
                </Translate>
                {previewTotals.isPreview &&
                !amountsLoading &&
                displayChargeLines.length > 0 ? (
                  <Tag size="sm" color="orange">
                    Estimated
                  </Tag>
                ) : null}
              </div>
            }
          >
          <div className="payment-info__table-wrapper">
            <MyTable
              data={
                displayChargeLines
              }
              columns={
                billedItemColumns
              }
              loading={
                loadingEncounterSummary &&
                displayChargeLines.length ===
                  0
              }
              height={
                280
              }
              page={
                0
              }
              rowsPerPage={
                Math.max(
                  displayChargeLines.length,
                  5
                )
              }
              totalCount={
                displayChargeLines.length
              }
              onPageChange={() =>
                undefined
              }
              onRowsPerPageChange={() =>
                undefined
              }
            />
          </div>
          </Panel>
            </div>

            <aside className="payment-info__side-column">
          <Panel
            bordered
            className="payment-info__panel"
            header={
              <div className="payment-info__panel-header">
                <Translate>
                  Billing Summary
                </Translate>
                {summaryDisplayRecord.isPreview ? (
                  <Tag size="sm" color="orange">
                    Estimated
                  </Tag>
                ) : null}
              </div>
            }
          >
          {hasUncoveredDefaultServices ? (
            <UncoveredInsuranceWarning items={uncoveredDefaultServices} />
          ) : null}
          {preAuthorizationServiceNames.length > 0 ? (
            <Message showIcon type="warning">
              Pre-authorization required: {preAuthorizationServiceNames.join(', ')}.
              Nothing is collected for these services now. They are billed after the
              payer decision.
            </Message>
          ) : null}
          {lastPaymentResult ? (
            <div className="payment-info__payment-success">
              <div className="payment-info__payment-success-title">
                Last Payment
              </div>
              <div className="payment-info__metric-list payment-info__metric-list--compact">
                <BillingMetric
                  label="Payment Number"
                  value={
                    summaryDisplayRecord.paymentNumber
                  }
                />
                <BillingMetric
                  label="Transaction Number"
                  value={
                    summaryDisplayRecord.paymentTransactionNumber
                  }
                />
              </div>
            </div>
          ) : null}

          <div className="payment-info__subsection">
            <h4 className="payment-info__subsection-title">
              Charge Totals
            </h4>
            <div className="payment-info__metric-list">
              <BillingMetric
                label="Gross Amount"
                value={
                  summaryDisplayRecord.grossAmount
                }
                loading={amountsLoading}
              />
              <BillingMetric
                label="Discount"
                value={
                  summaryDisplayRecord.discountAmount
                }
                variant="muted"
                loading={amountsLoading}
              />
              <BillingMetric
                label="Exemption"
                value={
                  summaryDisplayRecord.exemptionAmount
                }
                variant="muted"
                loading={amountsLoading}
              />
              <BillingMetric
                label="Tax"
                value={
                  summaryDisplayRecord.taxAmount
                }
                loading={amountsLoading}
              />
              <BillingMetric
                label="Net Amount"
                value={
                  summaryDisplayRecord.netAmount
                }
                variant="highlight"
                loading={amountsLoading}
              />
            </div>
          </div>

          <div className="payment-info__subsection">
            <h4 className="payment-info__subsection-title">
              Share Breakdown
            </h4>
            <div className="payment-info__metric-list">
              <BillingMetric
                label="Patient Share"
                value={
                  summaryDisplayRecord.patientResponsibilityAmount
                }
                loading={amountsLoading}
              />
              <BillingMetric
                label="Insurance Share"
                value={
                  summaryDisplayRecord.insuranceResponsibilityAmount
                }
                loading={amountsLoading}
              />
              <BillingMetric
                label="Amount Due"
                value={
                  summaryDisplayRecord.patientOutstandingAmount
                }
                variant="highlight"
                loading={amountsLoading}
              />
            </div>
          </div>

          <div className="payment-info__subsection">
            <h4 className="payment-info__subsection-title">
              Wallet
            </h4>
            <div className="payment-info__metric-list">
              <BillingMetric
                label="Available Balance"
                value={
                  summaryDisplayRecord.walletAvailableBalance
                }
                variant="success"
                loading={walletAmountLoading}
              />
              <BillingMetric
                label="Reserved Balance"
                value={
                  summaryDisplayRecord.walletReservedBalance
                }
                loading={walletAmountLoading}
              />
            </div>
          </div>
          </Panel>

          <Panel
            bordered
            className="payment-info__panel payment-info__panel--payment"
            header={
              <Translate>
                Receive Payment
              </Translate>
            }
          >
            {encounterFullyPaid ? (
              <Message
                showIcon
                type="info"
                className="payment-info__message"
              >
                This encounter is already paid. Payment details are shown in read-only mode.
              </Message>
            ) : hasNothingToBill ? (
              <Message
                showIcon
                type="info"
                className="payment-info__message"
              >
                No default services are configured for this department. Confirm to complete billing and continue.
              </Message>
            ) : patientDueIsZero ? (
              <Message
                showIcon
                type="info"
                className="payment-info__message"
              >
                No patient amount is due. Confirm to save the selected coverage and open the visit.
              </Message>
            ) : null}

            <div className="payment-info__field-grid payment-info__field-grid--single">
            <MyInput
              vr={
                validationResult
              }
              column
              required={
                !formState.payZeroNow &&
                !patientDueIsZero
              }
              fieldLabel="Payment Method"
              fieldType="select"
              fieldName="paymentMethodCode"
              selectData={
                paymentMethods
              }
              selectDataLabel="label"
              selectDataValue="value"
              record={
                formState
              }
              setRecord={(updatedForm: BillingFormState) => {
                setFormState({
                  ...updatedForm,
                  paymentAmount:
                    updatedForm.paymentMethodCode &&
                    previewTotals.patientOutstandingAmount >
                      0
                      ? previewTotals.patientOutstandingAmount
                      : 0
                });
              }}
              disabled={
                paymentFieldsDisabled
              }
              searchable={
                false
              }
              isEnum
            />

            <MyInput
              vr={
                validationResult
              }
              column
              required={
                !formState.payZeroNow &&
                !patientDueIsZero
              }
              fieldLabel="Payment Amount"
              fieldType="number"
              fieldName="paymentAmount"
              record={
                formState
              }
              setRecord={setFormState}
              disabled={
                paymentFieldsDisabled ||
                !paymentMethodSelected
              }
            />
            </div>

            {!paymentMethodSelected &&
            !patientDueIsZero &&
            !formState.payZeroNow ? (
              <div className="payment-info__field-note">
                Select a payment method first to enter the amount.
              </div>
            ) : null}

            <div className="payment-info__field-note">
              Receipt, payment, and transaction numbers are generated automatically by the backend after payment is received.
            </div>

            {isCreditCardPaymentMethod(
              formState.paymentMethodCode
            ) ? (
              <div className="payment-info__field-grid payment-info__field-grid--compact">
                <Checkbox
                  checked={
                    formState.manualCardEntry
                  }
                  disabled={
                    paymentFieldsDisabled
                  }
                  onChange={(
                    _,
                    checked
                  ) =>
                    setFormState({
                      ...formState,
                      manualCardEntry: checked
                    })
                  }
                >
                  Charged manually on a separate terminal
                </Checkbox>

                {formState.manualCardEntry ? (
                  <>
                    <MyInput
                      column
                      required
                      fieldLabel="Card Number"
                      fieldName="manualCardPanNumber"
                      record={
                        formState
                      }
                      setRecord={setFormState}
                      disabled={
                        paymentFieldsDisabled
                      }
                    />

                    <MyInput
                      column
                      required
                      fieldLabel="Transaction ID"
                      fieldName="manualCardTransactionId"
                      record={
                        formState
                      }
                      setRecord={setFormState}
                      disabled={
                        paymentFieldsDisabled
                      }
                    />
                  </>
                ) : null}
              </div>
            ) : null}

            {showCardFields || showBankReference ? (
              <div className="payment-info__field-grid payment-info__field-grid--compact">
            {showCardFields ? (
              <>
                <MyInput
                  column
                  fieldLabel="Authorization Code"
                  fieldName="authorizationCode"
                  record={
                    formState
                  }
                  setRecord={setFormState}
                  disabled={
                    paymentFieldsDisabled
                  }
                />

                <MyInput
                  column
                  fieldLabel="Processor Reference"
                  fieldName="processorReference"
                  record={
                    formState
                  }
                  setRecord={setFormState}
                  disabled={
                    paymentFieldsDisabled
                  }
                />

                <MyInput
                  column
                  fieldLabel="Card Last Four"
                  fieldName="cardLastFour"
                  record={
                    formState
                  }
                  setRecord={setFormState}
                  disabled={
                    paymentFieldsDisabled
                  }
                />
              </>
            ) : null}

            {showBankReference ? (
              <MyInput
                column
                fieldLabel="Bank Reference"
                fieldName="bankReference"
                record={
                  formState
                }
                setRecord={setFormState}
                disabled={
                  paymentFieldsDisabled
                }
              />
            ) : null}
              </div>
            ) : null}

            <div className="payment-info__field-grid payment-info__field-grid--single">
            <MyInput
              column
              fieldLabel="Notes"
              fieldName="notes"
              fieldType="textarea"
              height={96}
              record={
                formState
              }
              setRecord={setFormState}
              disabled={
                paymentFieldsDisabled
              }
            />
            </div>

            {hasPayableBalance ? (
              <div className="payment-info__skip-toggle">
                <Toggle
                  checked={
                    formState.payZeroNow
                  }
                  disabled={
                    isLocked
                  }
                  onChange={checked => {
                    if (
                      checked &&
                      !canCollectZeroPayment
                    ) {
                      dispatch(
                        notify({
                          msg: 'You do not have permission to collect zero now.',
                          sev: 'warning'
                        })
                      );
                      return;
                    }

                    setFormState(
                      previous => ({
                        ...previous,
                        payZeroNow:
                          checked,
                        ...(checked
                          ? {
                              paymentAmount: 0,
                              paymentMethodCode:
                                '',
                              authorizationCode:
                                '',
                              processorReference:
                                '',
                              cardLastFour:
                                '',
                              bankReference:
                                '',
                              notes: ''
                            }
                          : {})
                      })
                    );
                  }}
                />
                <span className="payment-info__skip-toggle-label">
                  <Translate>
                    Collect zero now — amount stays on remaining balance
                  </Translate>
                </span>
              </div>
            ) : null}
          </Panel>

          {internalActionButtons}
            </aside>
          </div>

          {!onReceiptReady ? (
            <PaymentReceiptModal
              open={receiptModalOpen}
              onClose={handleReceiptClose}
              receipt={receiptPreview}
              autoPrint
            />
          ) : null}
          <MyModal
            open={
              Boolean(selfPayPromptReason) &&
              isInsurance &&
              !isLocked
            }
            setOpen={(open: boolean) => {
              if (!open) {
                setSelfPayPromptReason(null);
              }
            }}
            title="Patient Not Eligible"
            size="28vw"
            bodyheight="auto"
            position="center"
            actionButtonLabel="Switch to Self Pay"
            actionButtonFunction={handleSwitchToSelfPay}
            cancelButtonLabel="Keep Insurance"
            content={
              <div>
                <p>{selfPayPromptReason}</p>
                <p>
                  <Translate>
                    Do you want to switch this visit to Self Pay?
                  </Translate>
                </p>
              </div>
            }
          />
          <PreAuthorizationAlertModal
            open={Boolean(preAuthAlert?.length)}
            encounterId={encounterId}
            items={preAuthAlert ?? []}
            onClosed={handlePreAuthAlertClosed}
          />
        </Form>
      );
    }
  );

PatientPaymentInfo.displayName =
  'PatientPaymentInfo';

export default PatientPaymentInfo;
