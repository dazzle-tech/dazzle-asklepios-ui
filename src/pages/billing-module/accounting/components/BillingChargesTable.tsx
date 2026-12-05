import React, { useMemo, useState } from 'react';

import { Checkbox, Loader, Tag, Tooltip, Whisper } from 'rsuite';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBan, faCheck, faClone, faMoneyBillWave } from '@fortawesome/free-solid-svg-icons';



import MyButton from '@/components/MyButton/MyButton';

import MyTable from '@/components/MyTable';

import PreAuthorizationStatusBadge from '@/components/PreAuthorizationStatusBadge/PreAuthorizationStatusBadge';

import type { EncounterBillingSummary } from '@/types/model-types-new';
import type { UnifiedBillingChargeRow } from '../utils/billingAccountingUtils';

import {

  computeRowRemainingAmount,

  formatBillingChargeStatus,

  isCancelledBillingLineStatus,

  formatBillingPriceSource,

  formatBillingSource,

  formatBillingTimestamp,

  formatMoney,

  isPreAuthRejected,

  isPreAuthPartial,

  isPreAuthApproved,

  isPreAuthPending,

  isPreAuthRequiredRow,

  isAwaitingPatientChoice,

  shouldShowPreAuthRowActions,

  isRejectionUnderReview,

  isRowAwaitingBilling,

  isRowCollectable,

  resolveRowPaymentStatus,

  ROW_PAYMENT_STATUS_COLORS,

  ROW_PAYMENT_STATUS_LABELS

} from '../utils/billingAccountingUtils';

import { formatBillingItemType } from '@/pages/patient/patient-profile/PatientQuickAppoinment/paymentPreviewUtils';

const PROCESSING_STATUS_LABELS: Record<string, string> = {
  NEW: 'New',
  SUBMITTED: 'Submitted',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
  SAMPLE_COLLECTED: 'Sample collected',
  SAMPLE_REPEAT: 'Sample repeat',
  PATIENT_ARRIVED: 'Patient arrived',
  EXAM_DONE: 'Exam done',
  RESULT_READY: 'Result ready',
  RESULT_APPROVED: 'Result approved',
  RESULT_REJECTED: 'Result rejected',
  PARTIALLY: 'Partial',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled'
};

const formatProcessingStatus = (status?: string | null) => {
  const normalized = String(status ?? '').trim().toUpperCase();
  if (!normalized) {
    return '-';
  }
  return PROCESSING_STATUS_LABELS[normalized] ?? formatBillingChargeStatus(normalized);
};

const clinicalStatusColor = (
  status?: string | null
): 'green' | 'blue' | 'orange' | 'red' | undefined => {
  switch (String(status ?? '').toUpperCase()) {
    case 'COMPLETED':
    case 'RESULT_APPROVED':
    case 'RESULT_READY':
    case 'EXAM_DONE':
    case 'CONFIRMED':
    case 'READY':
    case 'SENT':
      return 'green';
    case 'CANCELLED':
    case 'REJECTED':
    case 'RESULT_REJECTED':
    case 'ALL_REJECTED':
      return 'red';
    case 'SAMPLE_COLLECTED':
    case 'SAMPLE_REPEAT':
    case 'ACCEPTED':
    case 'ALL_ACCEPTED':
    case 'IN_PROGRESS':
    case 'STARTED':
    case 'PATIENT_ARRIVED':
    case 'PARTIALLY':
      return 'orange';
    case 'NEW':
    case 'REQUESTED':
    case 'DRAFT':
    case 'SUBMITTED':
    case 'WAITING_PRE_AUTHORIZATION':
      return 'blue';
    default:
      return undefined;
  }
};

type BillingChargesTableProps = {
  rows: UnifiedBillingChargeRow[];
  billingSummary?: EncounterBillingSummary | null;
  loading?: boolean;
  currency?: string;
  chargeClosed?: boolean;
  disabled?: boolean;
  selectedRowIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  onCollectPayment?: () => void;
  showPreAuthActions?: boolean;
  preAuthActionLoadingId?: number | null;
  onPayRejectedAsCash?: (patientServiceProductId: number) => void;
  /** The patient accepts a partial approval and pays the difference. */
  onAcceptPartial?: (patientServiceProductId: number) => void;
  onClonePreAuthorization?: (patientServiceProductId: number) => void;
  onMoveRejectionToPatient?: (patientServiceProductId: number) => void;
  canCancelServices?: boolean;
  cancelServiceLoadingId?: number | null;
  /** General cancel (before invoice), gated by the user's permission. */
  onCancelServiceBeforeInvoice?: (row: UnifiedBillingChargeRow) => void;
  /** Patient declines a rejected / partially approved pre-auth service. */
  onCancelService?: (patientServiceProductId: number) => void;
};



const BillingChargesTable: React.FC<BillingChargesTableProps> = ({

  rows,

  billingSummary = null,

  loading = false,

  currency = 'SAR',

  chargeClosed = false,

  disabled = false,

  selectedRowIds = [],

  onSelectionChange,

  onCollectPayment,

  showPreAuthActions = false,

  preAuthActionLoadingId = null,

  onPayRejectedAsCash,

  onAcceptPartial,

  onClonePreAuthorization,
  onMoveRejectionToPatient,

  canCancelServices = false,

  cancelServiceLoadingId = null,

  onCancelServiceBeforeInvoice,

  onCancelService

}) => {

  const selectable = Boolean(onSelectionChange);

  const [showCancelled, setShowCancelled] = useState(false);

  const visibleRows = useMemo(
    () =>
      showCancelled
        ? rows
        : rows.filter(row => !isCancelledBillingLineStatus(row.status)),
    [rows, showCancelled]
  );



  const collectableRows = useMemo(

    () => rows.filter(row => isRowCollectable(row, billingSummary)),

    [rows, billingSummary]

  );

  const awaitingBillingCount = useMemo(

    () => rows.filter(row => isRowAwaitingBilling(row)).length,

    [rows]

  );



  const settledCount = useMemo(

    () => rows.filter(row => resolveRowPaymentStatus(row, billingSummary) === 'SETTLED').length,

    [rows, billingSummary]

  );



  const toggleRow = (rowId: string) => {
    if (disabled || !onSelectionChange) return;

    const row = rows.find(item => item.id === rowId);

    if (row && !isRowCollectable(row, billingSummary)) return;



    if (selectedRowIds.includes(rowId)) {

      onSelectionChange(selectedRowIds.filter(id => id !== rowId));

      return;

    }

    onSelectionChange([...selectedRowIds, rowId]);

  };



  const toggleAll = () => {
    if (disabled || !onSelectionChange) return;

    if (selectedRowIds.length === collectableRows.length) {

      onSelectionChange([]);

      return;

    }

    onSelectionChange(collectableRows.map(row => row.id));

  };



  const allSelected =

    collectableRows.length > 0 &&

    selectedRowIds.length === collectableRows.length;

  const isIndeterminate =

    selectedRowIds.length > 0 && selectedRowIds.length < collectableRows.length;



  /**
   * Pre-auth actions as icons (tooltip = action name), the patient's choice after the payer decision:
   * rejected → pay cash / cancel service (or clone the request);
   * rejected after the patient paid → move to the patient (or clone the request);
   * partially approved → accept and pay the difference / cancel service.
   */
  const renderPreAuthActions = (row: UnifiedBillingChargeRow) => {
    if (!shouldShowPreAuthRowActions(row, billingSummary)) {
      return null;
    }

    const awaitingPatientChoice = isAwaitingPatientChoice(row);
    const partial = !awaitingPatientChoice && isPreAuthPartial(row.preAuthorizationStatus);
    const pspId = row.patientServiceProductId;

    if (pspId == null || (!awaitingPatientChoice && !partial && !isPreAuthRejected(row.preAuthorizationStatus))) {
      return null;
    }

    const actionsDisabled = disabled || preAuthActionLoadingId === pspId;
    const cancelAction = onCancelService
      ? [{ key: 'cancel-service', label: 'Cancel service', icon: faBan, onClick: onCancelService }]
      : [];

    const cloneAction = { key: 'clone', label: 'Clone pre-auth', icon: faClone, onClick: onClonePreAuthorization };

    const actions = partial
      ? [
          { key: 'accept-partial', label: 'Accept – patient pays the difference', icon: faCheck, onClick: onAcceptPartial },
          ...cancelAction
        ]
      : isRejectionUnderReview(row)
      ? [
          {
            key: 'move-to-patient',
            label: 'Move to patient – patient pays the rejected amount',
            icon: faMoneyBillWave,
            onClick: onMoveRejectionToPatient
          },
          cloneAction
        ]
      : [
          { key: 'pay-cash', label: 'Pay cash', icon: faMoneyBillWave, onClick: onPayRejectedAsCash },
          ...(awaitingPatientChoice ? cancelAction : []),
          cloneAction
        ];

    return (
      <div className="billing-accounting__preauth-row-actions">
        {actions.map(action => (
          <Whisper
            key={action.key}
            placement="top"
            trigger="hover"
            speaker={<Tooltip>{action.label}</Tooltip>}
          >
            <span
              role="button"
              aria-label={action.label}
              className={`billing-accounting__preauth-action${
                actionsDisabled ? ' billing-accounting__preauth-action--disabled' : ''
              }`}
              onClick={() => {
                if (!actionsDisabled) action.onClick?.(pspId);
              }}
            >
              <FontAwesomeIcon icon={action.icon} />
            </span>
          </Whisper>
        ))}
      </div>
    );
  };

  const columns = [

    ...(selectable

      ? [

          {

            key: 'select',

            title: (

              <Checkbox

                checked={allSelected}

                indeterminate={isIndeterminate}

                disabled={disabled || !collectableRows.length}

                onChange={toggleAll}

              />

            ),

            width: 48,

            render: (row: UnifiedBillingChargeRow) => {

              const collectable = isRowCollectable(row, billingSummary);

              return (

                <Checkbox

                  checked={selectedRowIds.includes(row.id)}

                  disabled={disabled || !collectable}

                  onChange={() => toggleRow(row.id)}

                />

              );

            }

          }

        ]

      : []),

    {

      key: 'paymentStatus',

      title: 'Payment',

      width: 110,

      render: (row: UnifiedBillingChargeRow) => {

        const status = resolveRowPaymentStatus(row, billingSummary);

        return (

          <Tag color={ROW_PAYMENT_STATUS_COLORS[status]} size="sm">

            {ROW_PAYMENT_STATUS_LABELS[status]}

          </Tag>

        );

      }

    },

    ...(showPreAuthActions
      ? [
          {
            key: 'preAuthorizationStatus',
            title: 'Pre-auth status',
            width: 140,
            render: (row: UnifiedBillingChargeRow) => (
              <>
                <PreAuthorizationStatusBadge status={row.preAuthorizationStatus} />
                {row.preAuthorizationReason && (
                  <div className="billing-accounting__preauth-reason">
                    {row.preAuthorizationReason}
                  </div>
                )}
              </>
            )
          },
          {
            key: 'preAuthActions',
            title: 'Pre-auth actions',
            width: 120,
            render: renderPreAuthActions
          }
        ]
      : []),

    {

      key: 'chargedAt',

      title: 'Charged at',

      width: 150,

      render: (row: UnifiedBillingChargeRow) => formatBillingTimestamp(row.chargedAt)

    },

    {

      key: 'source',

      title: 'Source',

      width: 130,

      render: (row: UnifiedBillingChargeRow) => (
        <Tag size="sm">{formatBillingSource(row.source)}</Tag>
      )

    },

    {

      key: 'billingItemType',

      title: 'Type',

      width: 100,

      render: (row: UnifiedBillingChargeRow) =>
        formatBillingItemType(row.billingItemType)

    },

    {

      key: 'itemCode',

      title: 'Code',

      width: 110,

      render: (row: UnifiedBillingChargeRow) => row.itemCode ?? '-'

    },

    {

      key: 'itemName',

      title: 'Item',

      width: 220,

      render: (row: UnifiedBillingChargeRow) => row.itemName

    },

    {

      key: 'clinicalStatus',

      title: 'Processing status',

      width: 140,

      render: (row: UnifiedBillingChargeRow) => {
        if (!row.clinicalStatus) {
          return '-';
        }

        return (
          <Tag size="sm" color={clinicalStatusColor(row.clinicalStatus)}>
            {formatProcessingStatus(row.clinicalStatus)}
          </Tag>
        );
      }

    },

    {

      key: 'quantity',

      title: 'Qty',

      width: 70,

      render: (row: UnifiedBillingChargeRow) => {
        const qty = Number(row.quantity ?? 1);
        return Number.isInteger(qty) ? qty : qty.toFixed(2);
      }

    },

    {

      key: 'priceSource',

      title: 'Price source',

      width: 170,

      render: (row: UnifiedBillingChargeRow) => (
        <Tag size="sm" title={row.priceListName ?? undefined}>
          {formatBillingPriceSource(row.priceSource, row.priceListName)}
        </Tag>
      )

    },

    {

      key: 'unitPrice',

      title: 'Unit price (Gross amount)',

      width: 170,

      render: (row: UnifiedBillingChargeRow) =>
        formatMoney(row.unitPrice, row.currency || currency)

    },

    {

      key: 'setupUnitPrice',

      title: 'Cash price',

      width: 110,

      render: (row: UnifiedBillingChargeRow) =>
        row.setupUnitPrice != null
          ? formatMoney(row.setupUnitPrice, row.currency || currency)
          : '-'

    },

    {

      key: 'taxAmount',

      title: 'Tax',

      width: 170,

      render: (row: UnifiedBillingChargeRow) => {
        const amount = formatMoney(row.taxAmount ?? 0, row.currency || currency);
        const rate = Number(row.taxRate);
        if (!Number.isFinite(rate) || rate <= 0) {
          return amount;
        }

        const percent = rate.toLocaleString('en-US', {
          minimumFractionDigits: 0,
          maximumFractionDigits: 2
        });

        return `${amount} (${percent}%)`;
      }

    },

    {

      key: 'netAmount',

      title: 'Net amount',

      width: 110,

      render: (row: UnifiedBillingChargeRow) =>

        formatMoney(row.netAmount, row.currency || currency)

    },

    {

      key: 'patientAmount',

      title: 'Patient share',

      width: 110,

      render: (row: UnifiedBillingChargeRow) =>

        formatMoney(row.patientAmount, row.currency || currency)

    },

    {

      key: 'insuranceAmount',

      title: 'Claim share',

      width: 110,

      render: (row: UnifiedBillingChargeRow) =>

        formatMoney(row.insuranceAmount ?? 0, row.currency || currency)

    },

    {

      key: 'reservedAmount',

      title: 'Reserved',

      width: 100,

      render: (row: UnifiedBillingChargeRow) =>

        formatMoney(row.reservedAmount ?? 0, row.currency || currency)

    },

    {

      key: 'allocatedAmount',

      title: 'Applied',

      width: 100,

      render: (row: UnifiedBillingChargeRow) =>

        formatMoney(row.allocatedAmount ?? 0, row.currency || currency)

    },

    {

      key: 'remainingAmount',

      title: 'Remaining',

      width: 100,

      render: (row: UnifiedBillingChargeRow) => {

        const remaining = computeRowRemainingAmount(row);

        return (

          <span

            className={

              remaining > 0

                ? 'billing-accounting__encounter-pay-value--danger'

                : 'billing-accounting__encounter-pay-value--success'

            }

          >

            {formatMoney(remaining, row.currency || currency)}

          </span>

        );

      }

    },

    {

      key: 'status',

      title: 'Line status',

      width: 120,

      render: (row: UnifiedBillingChargeRow) => {
        if (isAwaitingPatientChoice(row)) {
          return (
            <Tag color="orange" size="sm">
              Pre-auth rejected
            </Tag>
          );
        }

        if (!isPreAuthRequiredRow(row)) {
          return <Tag size="sm">{formatBillingChargeStatus(row.status)}</Tag>;
        }

        if (isPreAuthPartial(row.preAuthorizationStatus)) {
          return (
            <Tag color="yellow" size="sm">
              Partially approved
            </Tag>
          );
        }

        if (isPreAuthRejected(row.preAuthorizationStatus)) {
          return (
            <Tag color="orange" size="sm">
              Pre-auth rejected
            </Tag>
          );
        }

        if (isPreAuthApproved(row.preAuthorizationStatus)) {
          return (
            <Tag color="green" size="sm">
              Pre-auth approved
            </Tag>
          );
        }

        if (isPreAuthPending(row.preAuthorizationStatus)) {
          return (
            <Tag color="blue" size="sm">
              Pending pre-authorization
            </Tag>
          );
        }

        return <Tag size="sm">{formatBillingChargeStatus(row.status)}</Tag>;
      }

    },

    ...(canCancelServices && onCancelServiceBeforeInvoice

      ? [

          {

            key: 'cancelService',

            title: '',

            width: 90,

            render: (row: UnifiedBillingChargeRow) => {
              const pspId = row.patientServiceProductId;

              if (pspId == null || isCancelledBillingLineStatus(row.status)) {
                return null;
              }

              const cancelling = cancelServiceLoadingId === pspId;

              return (
                <span className="billing-accounting__row-cancel">
                  <MyButton
                    size="xs"
                    appearance="ghost"
                    color="var(--primary-pink)"
                    loading={cancelling}
                    disabled={cancelServiceLoadingId != null}
                    onClick={() => onCancelServiceBeforeInvoice(row)}
                  >
                    Cancel
                  </MyButton>
                </span>
              );
            }

          }

        ]

      : [])

  ];



  if (loading) {

    return (

      <div className="billing-accounting__empty">

        <Loader size="sm" content="Loading charge lines..." />

      </div>

    );

  }



  if (!rows.length) {

    return (

      <div className="billing-accounting__empty">

        No charge lines found for this encounter yet.

      </div>

    );

  }



  return (

    <div>

      <div className="billing-accounting__table-summary">

        <Tag color={chargeClosed ? 'green' : 'blue'} size="sm">

          {settledCount}/{rows.length} lines settled

        </Tag>

        {disabled ? (
          <span className="billing-accounting__table-summary-text">
            {chargeClosed
              ? 'Checkout or invoice is complete. Services & products are view-only — selection and collection are locked.'
              : 'Encounter closed for billing. Service selection and payment collection are locked.'}
          </span>
        ) : collectableRows.length === 0 ? (

          <span className="billing-accounting__table-summary-text">

            {rows.some(
              row =>
                resolveRowPaymentStatus(row, billingSummary) === 'RESERVED' ||
                resolveRowPaymentStatus(row, billingSummary) === 'PARTIAL'
            )

              ? 'Remaining balance is covered by advance reservations. Finalize checkout when ready.'

              : 'All lines are settled for this encounter.'}

          </span>

        ) : (

          <span className="billing-accounting__table-summary-text">

            {collectableRows.length} line(s) ready for payment

            {awaitingBillingCount > 0

              ? ` (${awaitingBillingCount} will be billed automatically on collect)`

              : ''}.

          </span>

        )}

      </div>

      <div className={disabled ? 'billing-accounting__table--locked' : undefined}>
      <MyTable

        height={360}

        data={visibleRows}

        columns={columns}

        tableButtons={

          <div className="billing-accounting__table-toolbar">
            <Checkbox
              className={`billing-accounting__show-cancelled${
                showCancelled ? ' billing-accounting__show-cancelled--on' : ''
              }`}
              checked={showCancelled}
              onChange={(_, checked) => setShowCancelled(checked)}
            >
              Show cancelled
            </Checkbox>

            {onCollectPayment ? (
              <MyButton
                disabled={disabled || selectedRowIds.length === 0}
                onClick={onCollectPayment}
              >
                Collect payment ({selectedRowIds.length})
              </MyButton>
            ) : null}
          </div>

        }

      />
      </div>

    </div>

  );

};



export default BillingChargesTable;


