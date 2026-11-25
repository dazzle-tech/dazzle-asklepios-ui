import React, { useState } from 'react';

import MyModal from '@/components/MyModal/MyModal';
import { useGetClaimItemDecisionDetailQuery } from '@/services/waseel-integration/claimService';
import { formatDateWithoutSeconds, formatEnumString } from '@/utils';

import StatusDot from './StatusDot';
import { formatMoney, getWaseelStatusColor } from './utils';

type ClaimItemDecisionModalProps = {
  claimId: number;
  claimItemId: number;
  onClose: () => void;
};

type CompareRow = { label: string; invoice?: React.ReactNode; waseel?: React.ReactNode };

/**
 * Why one claim item settles the way it does: the settlement amounts, the server's step-by-step explanation,
 * the claim invoice line next to the payer's adjudication, and Waseel's item JSON.
 */
const ClaimItemDecisionModal: React.FC<ClaimItemDecisionModalProps> = ({ claimId, claimItemId, onClose }) => {
  const { data: detail, isFetching } = useGetClaimItemDecisionDetailQuery(
    { claimId, claimItemId },
    { refetchOnMountOrArgChange: true }
  );
  const [showJson, setShowJson] = useState(false);

  const invoiceLine = detail?.invoiceLine;
  const payer = detail?.payerDecision;
  const reasons = payer?.reasons ?? [];

  const compareRows: CompareRow[] = [
    {
      label: 'Amount before VAT',
      invoice: formatMoney(invoiceLine?.shareBeforeVat),
      waseel: formatMoney(payer?.submitted)
    },
    { label: 'Eligible', waseel: formatMoney(payer?.eligible) },
    { label: 'Approved (benefit)', waseel: <strong>{formatMoney(payer?.benefit)}</strong> },
    { label: 'VAT', invoice: formatMoney(invoiceLine?.vat), waseel: formatMoney(payer?.tax) },
    { label: 'VAT rate', invoice: invoiceLine ? `${invoiceLine.vatRate ?? 0}%` : '-' },
    {
      label: 'Copay / deductible / discount',
      waseel: [payer?.copay, payer?.deductible, payer?.discount].map(value => formatMoney(value)).join(' / ')
    },
    { label: 'Approved quantity', waseel: payer?.approvedQuantity ?? '-' },
    { label: 'Insurance share', invoice: <strong>{formatMoney(invoiceLine?.insuranceShare)}</strong> }
  ];

  return (
    <MyModal
      open
      setOpen={nextOpen => {
        if (!nextOpen) onClose();
      }}
      position="center"
      size="46vw"
      bodyheight="auto"
      title={`Item ${detail?.sequence ?? ''} · ${detail?.itemCode ?? ''}`}
      hideActionBtn
      handleCancelFunction={onClose}
      content={
        isFetching && !detail ? (
          <div className="bc-settlement__muted">Loading...</div>
        ) : (
          <div className="bc-decision">
            <div className="bc-decision__head">
              <span>{detail?.itemDescription || '-'}</span>
              <StatusDot
                status={detail?.waseelStatus}
                label={detail?.waseelStatusLabel}
                color={getWaseelStatusColor(detail?.waseelStatus)}
              />
            </div>

            <div className="bc-decision__summary">
              <div>
                <span>Claimed</span>
                <strong>{formatMoney(detail?.claimedAmount)}</strong>
              </div>
              <div>
                <span>VAT added</span>
                <strong>{formatMoney(detail?.approvedVat)}</strong>
              </div>
              <div className="bc-decision__summary--ok">
                <span>Approved</span>
                <strong>{formatMoney(detail?.approvedAmount)}</strong>
              </div>
              <div className="bc-decision__summary--debt">
                <span>Not approved</span>
                <strong>{formatMoney(detail?.shortfallAmount)}</strong>
              </div>
            </div>

            <div className="bc-decision__block">
              <div className="bc-decision__title">Why</div>
              <ol className="bc-decision__steps">
                {(detail?.explanation ?? []).map(step => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="bc-decision__block">
              <div className="bc-decision__title">Invoice line vs Waseel</div>
              {payer || invoiceLine ? (
                <table className="bc-decision__table">
                  <thead>
                    <tr>
                      <th />
                      <th>Our invoice line</th>
                      <th>Waseel</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compareRows.map(row => (
                      <tr key={row.label}>
                        <td>{row.label}</td>
                        <td>{row.invoice ?? ''}</td>
                        <td>{payer ? row.waseel ?? '' : row.label === 'Amount before VAT' ? 'Not adjudicated' : ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="bc-settlement__muted">No invoice line or payer decision yet.</div>
              )}
            </div>

            <div className="bc-decision__block">
              <div className="bc-decision__title">Payer reasons</div>
              {reasons.length > 0 ? (
                reasons.map(reason => (
                  <div key={`${reason.code}-${reason.description}`} className="bc-settlement__reason">
                    {[reason.code, reason.description].filter(Boolean).join(' - ')}
                  </div>
                ))
              ) : (
                <div className="bc-settlement__muted">None sent</div>
              )}
            </div>

            <div className="bc-decision__foot">
              {detail?.responseLogId != null && (
                <span>
                  Waseel response #{detail.responseLogId} · {formatEnumString(detail.responseSource) || '-'}
                  {detail.responseDate ? ` · ${formatDateWithoutSeconds(detail.responseDate)}` : ''}
                </span>
              )}
              {detail?.waseelItemJson && (
                <button type="button" className="bc-settlement__link" onClick={() => setShowJson(shown => !shown)}>
                  {showJson ? 'Hide' : 'Show'} Waseel JSON
                </button>
              )}
            </div>
            {showJson && detail?.waseelItemJson && <pre className="bc-response-json">{detail.waseelItemJson}</pre>}
          </div>
        )
      }
    />
  );
};

export default ClaimItemDecisionModal;
