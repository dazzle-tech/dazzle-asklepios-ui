import React, { useMemo, useState } from 'react';

import MyModal from '@/components/MyModal/MyModal';
import MyTable, { type ColumnConfig } from '@/components/MyTable/MyTable';
import SectionContainer from '@/components/SectionsoContainer';
import { useAppDispatch } from '@/hooks';
import {
  useGetClaimZatcaInvoiceQuery,
  useSendClaimZatcaInvoiceMutation
} from '@/services/waseel-integration/claimService';
import type { ClaimTrackingResponse, ZatcaInvoiceLine } from '@/types/model-types-new';
import { formatDateWithoutSeconds } from '@/utils';
import { notify } from '@/utils/uiReducerActions';

import StatusDot from './StatusDot';
import { formatLineTax, formatMoney, formatVatCategory, getZatcaStatusColor } from './utils';

type ZatcaInvoiceModalProps = {
  claim: ClaimTrackingResponse;
  /** view shows the invoice only; send also offers to send it. */
  mode: 'view' | 'send';
  onClose: () => void;
  onSent: () => void;
};

/**
 * The tax invoice of a settled claim as it goes to ZATCA: issued to the insurance company, at the
 * approved prices, with the latest submission and the exact JSON body sent to the EAPI.
 */
const ZatcaInvoiceModal: React.FC<ZatcaInvoiceModalProps> = ({ claim, mode, onClose, onSent }) => {
  const dispatch = useAppDispatch();
  const { data, isFetching } = useGetClaimZatcaInvoiceQuery(Number(claim.id), {
    skip: claim.id == null,
    refetchOnMountOrArgChange: true
  });
  const [sendClaimZatcaInvoice, { isLoading: sending }] = useSendClaimZatcaInvoiceMutation();
  const [showJson, setShowJson] = useState(false);

  const invoice = data?.invoice;
  const submission = data?.latestSubmission;
  const summary = data?.summary;
  const sendable = mode === 'send' && data?.canSend === true;

  const handleSend = async () => {
    try {
      const result = await sendClaimZatcaInvoice(Number(claim.id)).unwrap();
      dispatch(
        notify({
          msg:
            result.status === 'FAILED'
              ? `ZATCA did not accept the invoice: ${result.errorMessage ?? 'unknown error'}`
              : `Invoice sent to ZATCA (${result.status})`,
          sev: result.status === 'FAILED' ? 'error' : 'success'
        })
      );
      onSent();
    } catch (error: any) {
      dispatch(
        notify({
          msg: error?.data?.detail || error?.data?.message || 'Failed to send the invoice to ZATCA',
          sev: 'error'
        })
      );
    }
  };

  const columns = useMemo<ColumnConfig[]>(
    () => [
      {
        key: 'item',
        title: 'Service',
        width: 260,
        render: (row: ZatcaInvoiceLine) => (
          <div className="bc-settlement__item">
            <span className="bc-cell-code">{row.itemCode || '-'}</span>
            {row.itemDescription && <span className="bc-settlement__muted">{row.itemDescription}</span>}
          </div>
        )
      },
      { key: 'quantity', title: 'Qty', width: 60, render: (row: ZatcaInvoiceLine) => row.quantity ?? '-' },
      { key: 'price', title: 'Unit price', width: 100, render: (row: ZatcaInvoiceLine) => formatMoney(row.price) },
      {
        key: 'lineTotal',
        title: 'Line total',
        width: 110,
        render: (row: ZatcaInvoiceLine) => <strong>{formatMoney(row.lineTotal)}</strong>
      },
      {
        key: 'taxCategory',
        title: 'VAT category',
        width: 150,
        render: (row: ZatcaInvoiceLine) => formatVatCategory(row.taxCategory, summary?.vatCategories)
      },
      {
        key: 'taxSetup',
        title: 'Tax setup applied',
        width: 170,
        render: (_row: ZatcaInvoiceLine, index?: number) =>
          formatLineTax(index == null ? null : data?.lineTaxes?.[index])
      },
      {
        key: 'taxPercentage',
        title: 'VAT %',
        width: 70,
        render: (row: ZatcaInvoiceLine) => (row.taxPercentage != null ? `${row.taxPercentage}%` : '-')
      },
      { key: 'taxTotal', title: 'VAT', width: 90, render: (row: ZatcaInvoiceLine) => formatMoney(row.taxTotal) }
    ],
    [summary?.vatCategories, data?.lineTaxes]
  );

  return (
    <MyModal
      open
      setOpen={nextOpen => {
        if (!nextOpen) onClose();
      }}
      position="center"
      size="75vw"
      bodyheight="auto"
      title={`ZATCA invoice - ${summary?.invoiceNumber || claim.claimReference || `Claim #${claim.id}`}`}
      hideActionBtn={!sendable}
      actionButtonLabel="Send to ZATCA"
      actionButtonLoading={sending}
      isDisabledActionBtn={isFetching || sending}
      actionButtonFunction={handleSend}
      handleCancelFunction={onClose}
      content={
        <div className="bc-settlement">
          {data?.blockedReason && <div className="bc-settlement__message">{data.blockedReason}</div>}

          {invoice && summary && (
            <>
              <div className="bc-modal-grid bc-modal-grid--four">
                <div className="bc-modal-item">
                  <span>Invoice no.</span>
                  <strong>{summary.invoiceNumber || '-'}</strong>
                </div>
                <div className="bc-modal-item">
                  <span>Invoice date</span>
                  <strong>{summary.invoiceDate ? formatDateWithoutSeconds(summary.invoiceDate) : '-'}</strong>
                </div>
                <div className="bc-modal-item">
                  <span>Insurance company</span>
                  <strong>{summary.customerName || '-'}</strong>
                </div>
                <div
                  className={`bc-modal-item ${summary.customerVatNumber ? '' : 'bc-modal-item--debt'}`}
                >
                  <span>Insurance VAT no.</span>
                  <strong>{summary.customerVatNumber || 'Missing'}</strong>
                </div>
                <div className="bc-modal-item">
                  <span>Total before VAT</span>
                  <strong>{formatMoney(summary.totalBeforeVat)}</strong>
                </div>
                <div className="bc-modal-item">
                  <span>VAT</span>
                  <strong>{formatMoney(summary.vatTotal)}</strong>
                </div>
                <div className="bc-modal-item bc-modal-item--ok">
                  <span>Total with VAT</span>
                  <strong>{formatMoney(summary.totalWithVat)}</strong>
                </div>
                <div className="bc-modal-item">
                  <span>Payment terms</span>
                  <strong>{summary.paymentTerms || '-'}</strong>
                </div>
              </div>

              <SectionContainer
                title="Invoice lines (approved by the insurance)"
                content={
                  <MyTable
                    data={invoice.invoiceLine ?? []}
                    columns={columns}
                    loading={isFetching}
                    height={260}
                    dontTranslateData
                  />
                }
              />

              {summary.vatExemptionReason && (
                <div className="bc-settlement__muted">VAT exemption: {summary.vatExemptionReason}</div>
              )}
            </>
          )}

          {submission && (
            <SectionContainer
              title="Latest submission"
              content={
                <div className="bc-modal-grid bc-modal-grid--four">
                  <div className="bc-modal-item">
                    <span>Status</span>
                    <StatusDot status={submission.status} color={getZatcaStatusColor(submission.status)} />
                  </div>
                  <div className="bc-modal-item">
                    <span>Sent</span>
                    <strong>
                      {submission.createdDate ? formatDateWithoutSeconds(submission.createdDate) : '-'} by{' '}
                      {submission.createdBy ?? '-'}
                    </strong>
                  </div>
                  <div className="bc-modal-item">
                    <span>UUID</span>
                    <strong>{submission.uuid || '-'}</strong>
                  </div>
                  <div className="bc-modal-item">
                    <span>ICV</span>
                    <strong>{submission.icv || '-'}</strong>
                  </div>
                  {submission.errorMessage && (
                    <div className="bc-modal-item bc-modal-item--msg">
                      <strong>{submission.errorMessage}</strong>
                    </div>
                  )}
                </div>
              }
            />
          )}

          {invoice && (
            <div>
              <button type="button" className="bc-settlement__link" onClick={() => setShowJson(shown => !shown)}>
                {showJson ? 'Hide' : 'Show'} the JSON sent to the EAPI
              </button>
              {showJson && <pre className="bc-response-json">{JSON.stringify(invoice, null, 2)}</pre>}
            </div>
          )}
        </div>
      }
    />
  );
};

export default ZatcaInvoiceModal;
