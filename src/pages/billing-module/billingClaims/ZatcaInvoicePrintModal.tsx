import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal } from 'rsuite';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPrint } from '@fortawesome/free-solid-svg-icons';
import QRCode from 'qrcode';
import JsBarcode from 'jsbarcode';

import MyButton from '@/components/MyButton/MyButton';
import { useAppSelector } from '@/hooks';
import { INVOICE_PRINT_CSS, INVOICE_PRINT_PAGE_CSS } from '@/pages/billing-module/invoices/invoicePrintStyles';
import { useGetClaimZatcaInvoiceQuery } from '@/services/waseel-integration/claimService';
import type { ClaimTrackingResponse, ZatcaClaimInvoiceResponse } from '@/types/model-types-new';
import { formatDateWithoutSeconds } from '@/utils';

import { formatMoney, formatVatCategory } from './utils';

import '@/pages/billing-module/invoices/styles.less';

type ZatcaInvoicePrintModalProps = {
  claim: ClaimTrackingResponse;
  /** Shown as read; the workspace already resolved them for the row. */
  patientName?: string | null;
  medicalRecordNumber?: string | null;
  encounterNumber?: string | null;
  onClose: () => void;
};

type FacilityPrintInfo = {
  name: string;
  address?: string;
  vatRegistrationNumber?: string;
};

type ZatcaInvoiceDocumentProps = {
  claim: ClaimTrackingResponse;
  data: ZatcaClaimInvoiceResponse;
  facility: FacilityPrintInfo;
  patientName?: string | null;
  medicalRecordNumber?: string | null;
  encounterNumber?: string | null;
  qrDataUrl?: string;
  barcodeDataUrl?: string;
};

/** Code 128 barcode of the invoice number, as an SVG data URL so it survives the print iframe. */
const invoiceBarcode = (value?: string | null): string | undefined => {
  if (!value) return undefined;
  try {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    JsBarcode(svg, value, {
      format: 'CODE128',
      height: 42,
      width: 1.3,
      margin: 0,
      fontSize: 11,
      displayValue: true
    });
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
  } catch {
    return undefined;
  }
};

/**
 * The claim tax invoice after settlement, at the prices approved by the insurance: the same invoice the
 * server builds for ZATCA. The original claim invoice is not changed by printing it.
 */
const ZatcaInvoiceDocument: React.FC<ZatcaInvoiceDocumentProps> = ({
  claim,
  data,
  facility,
  patientName,
  medicalRecordNumber,
  encounterNumber,
  qrDataUrl,
  barcodeDataUrl
}) => {
  const summary = data.summary;
  const lines = data.invoice?.invoiceLine ?? [];
  const submission = data.latestSubmission;

  return (
    <div className="invoice-print">
      <div className="invoice-print__header">
        {qrDataUrl ? (
          <div className="invoice-print__qr">
            <img src={qrDataUrl} alt="ZATCA QR code" />
          </div>
        ) : (
          <div className="invoice-print__qr invoice-print__qr--placeholder" />
        )}

        <div className="invoice-print__header-main">
          <div className="invoice-print__brand">{facility.name}</div>
          <div className="invoice-print__subtitle">Tax invoice - insurance claim (after settlement)</div>
          {(facility.address || facility.vatRegistrationNumber) && (
            <div className="invoice-print__facility-meta">
              {facility.address ? <span>{facility.address}</span> : null}
              {facility.address && facility.vatRegistrationNumber ? (
                <span className="invoice-print__facility-meta-sep"> · </span>
              ) : null}
              {facility.vatRegistrationNumber ? <span>VAT: {facility.vatRegistrationNumber}</span> : null}
            </div>
          )}
        </div>

        <div className="invoice-print__meta">
          <div className="invoice-print__meta-grid">
            <div className="invoice-print__meta-item">
              <span className="invoice-print__meta-label">Invoice No.</span>
              <span className="invoice-print__sequence">{summary?.invoiceNumber || '-'}</span>
            </div>
            <div className="invoice-print__meta-item">
              <span className="invoice-print__meta-label">Invoice date</span>
              <span>{summary?.invoiceDate ? formatDateWithoutSeconds(summary.invoiceDate) : '-'}</span>
            </div>
            <div className="invoice-print__meta-item">
              <span className="invoice-print__meta-label">Claim reference</span>
              <span>{claim.claimReference || claim.provClaimNo || `#${claim.id}`}</span>
            </div>
            <div className="invoice-print__meta-item">
              <span className="invoice-print__meta-label">Status</span>
              <span className="invoice-print__status">{claim.accountStatusLabel || '-'}</span>
            </div>
          </div>
          {barcodeDataUrl ? (
            <div style={{ marginTop: 10, textAlign: 'right' }}>
              <img src={barcodeDataUrl} alt="Invoice number barcode" style={{ height: 58, maxWidth: '100%' }} />
            </div>
          ) : null}
        </div>
      </div>

      <div className="invoice-print__section">
        <div className="invoice-print__section-title">Insurance company</div>
        <div className="invoice-print__grid">
          <div>
            <strong>{summary?.customerName || '-'}</strong>
          </div>
          <div>VAT No.: {summary?.customerVatNumber || '-'}</div>
          {summary?.paymentTerms ? <div>Payment terms: {summary.paymentTerms}</div> : null}
        </div>
      </div>

      <div className="invoice-print__section">
        <div className="invoice-print__section-title">Patient</div>
        <div className="invoice-print__grid">
          <div>
            <strong>{patientName || '-'}</strong>
          </div>
          <div>MRN: {medicalRecordNumber || '-'}</div>
          <div>Encounter: {encounterNumber || claim.encounterId || '-'}</div>
        </div>
      </div>

      <div className="invoice-print__section">
        <div className="invoice-print__section-title">Services approved by the insurance</div>
        <table className="invoice-print__table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Unit price</th>
              <th>Line total</th>
              <th>VAT category</th>
              <th>VAT %</th>
              <th>VAT</th>
            </tr>
          </thead>
          <tbody>
            {lines.length > 0 ? (
              lines.map((line, index) => (
                <tr key={`${line.itemCode}-${index}`}>
                  <td>
                    <div>{line.itemDescription || '-'}</div>
                    {line.itemCode ? <div className="invoice-print__facility-meta">{line.itemCode}</div> : null}
                  </td>
                  <td>{line.quantity ?? '-'}</td>
                  <td>{formatMoney(line.price)}</td>
                  <td>{formatMoney(line.lineTotal)}</td>
                  <td>{formatVatCategory(line.taxCategory, summary?.vatCategories)}</td>
                  <td>{line.taxPercentage != null ? `${line.taxPercentage}%` : '-'}</td>
                  <td>{formatMoney(line.taxTotal)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7}>No approved services.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="invoice-print__totals">
        <div className="invoice-print__total-row">
          <span>Total before VAT</span>
          <span>{formatMoney(summary?.totalBeforeVat)}</span>
        </div>
        <div className="invoice-print__total-row">
          <span>VAT</span>
          <span>{formatMoney(summary?.vatTotal)}</span>
        </div>
        <div className="invoice-print__total-row invoice-print__total-row--highlight invoice-print__total-row--due">
          <span>Total with VAT</span>
          <span>{formatMoney(summary?.totalWithVat)}</span>
        </div>
      </div>

      {summary?.vatExemptionReason ? (
        <div className="invoice-print__facility-meta">VAT exemption: {summary.vatExemptionReason}</div>
      ) : null}

      <div className="invoice-print__footer">
        {submission?.uuid ? `ZATCA UUID: ${submission.uuid}` : 'Not cleared by ZATCA yet.'}
      </div>
    </div>
  );
};

const ZatcaInvoicePrintModal: React.FC<ZatcaInvoicePrintModalProps> = ({
  claim,
  patientName,
  medicalRecordNumber,
  encounterNumber,
  onClose
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>();
  const selectedFacility = useAppSelector(state => state.auth?.tenant?.selectedFacility);
  const { data, isFetching } = useGetClaimZatcaInvoiceQuery(Number(claim.id), {
    skip: claim.id == null,
    refetchOnMountOrArgChange: true
  });

  const facility: FacilityPrintInfo = {
    name: selectedFacility?.name ?? selectedFacility?.facilityName ?? 'Healthcare Facility',
    address: selectedFacility?.facilityAddress ?? selectedFacility?.address ?? undefined,
    vatRegistrationNumber:
      selectedFacility?.vatRegistrationNumber ?? selectedFacility?.vatNumber ?? undefined
  };

  const qrCode = data?.latestSubmission?.qrCode;
  const barcodeDataUrl = useMemo(
    () => invoiceBarcode(data?.summary?.invoiceNumber),
    [data?.summary?.invoiceNumber]
  );

  useEffect(() => {
    if (!qrCode) {
      setQrDataUrl(undefined);
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(qrCode, { margin: 1, width: 192 })
      .then(url => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(undefined);
      });
    return () => {
      cancelled = true;
    };
  }, [qrCode]);

  const handlePrint = useCallback(() => {
    if (!printRef.current) {
      return;
    }

    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';
    document.body.appendChild(iframe);

    const printDocument = iframe.contentDocument ?? iframe.contentWindow?.document;
    if (!printDocument || !iframe.contentWindow) {
      document.body.removeChild(iframe);
      return;
    }

    printDocument.open();
    printDocument.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Tax invoice ${data?.summary?.invoiceNumber ?? ''}</title>
          <style>${INVOICE_PRINT_PAGE_CSS}</style>
        </head>
        <body>${printRef.current.innerHTML}</body>
      </html>
    `);
    printDocument.close();

    const cleanup = () => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    };
    iframe.contentWindow.onafterprint = cleanup;
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    window.setTimeout(cleanup, 2000);
  }, [data?.summary?.invoiceNumber]);

  const printable = !!data?.invoice && !!data?.summary;

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      overflow={false}
      enforceFocus={false}
      backdrop="static"
      container={document.body}
      className="invoice-print-modal"
    >
      <Modal.Header>
        <Modal.Title>Tax invoice after settlement</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <style>{INVOICE_PRINT_CSS}</style>
        {isFetching && !data ? (
          <div className="bc-settlement__muted">Loading invoice...</div>
        ) : printable && data ? (
          <div className="invoice-print-modal__paper" ref={printRef}>
            <ZatcaInvoiceDocument
              claim={claim}
              data={data}
              facility={facility}
              patientName={patientName}
              medicalRecordNumber={medicalRecordNumber}
              encounterNumber={encounterNumber}
              qrDataUrl={qrDataUrl}
              barcodeDataUrl={barcodeDataUrl}
            />
          </div>
        ) : (
          <div className="bc-settlement__message">
            {data?.blockedReason || 'The invoice is not available yet.'}
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <MyButton onClick={onClose}>Close</MyButton>
        <MyButton
          appearance="primary"
          disabled={!printable}
          prefixIcon={() => <FontAwesomeIcon icon={faPrint} />}
          onClick={handlePrint}
        >
          Print invoice
        </MyButton>
      </Modal.Footer>
    </Modal>
  );
};

export default ZatcaInvoicePrintModal;
