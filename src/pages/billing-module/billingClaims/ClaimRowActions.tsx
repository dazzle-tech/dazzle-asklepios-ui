import React from 'react';
import { Tooltip, Whisper } from 'rsuite';
import {
  FaClockRotateLeft,
  FaEye,
  FaFileInvoice,
  FaPaperPlane,
  FaPrint,
  FaRotate,
  FaScaleBalanced
} from 'react-icons/fa6';

import type { ClaimTrackingResponse } from '@/types/model-types-new';
import type { ClaimRowHandlers } from './types';

type ClaimRowActionsProps = ClaimRowHandlers & {
  row: ClaimTrackingResponse;
};

const ZATCA_NOT_ACTIVE = 'ZATCA e-invoicing is not active yet';

/** The action's name, and why it is locked while the server keeps it closed. */
const zatcaTip = (action: string, allowed?: boolean | null) =>
  allowed === true ? action : `${action} - ${ZATCA_NOT_ACTIVE}`;

const ClaimRowActions: React.FC<ClaimRowActionsProps> = ({
  row,
  onPreview,
  onRefreshFromWaseel,
  onShowLog,
  onSettleAccount,
  onViewZatcaInvoice,
  onSendToZatca,
  onPrintInvoice
}) => {
  const canRefresh = row.canRefreshUpload === true && !!row.uploadId;

  return (
    <div className="bc-actions" onClick={e => e.stopPropagation()}>
      <Whisper placement="top" trigger="hover" speaker={<Tooltip>Preview claim</Tooltip>}>
        <button type="button" className="bc-action" onClick={() => onPreview(row)} aria-label="Preview">
          <FaEye size={14} />
        </button>
      </Whisper>

      <Whisper placement="top" trigger="hover" speaker={<Tooltip>Refresh from Waseel</Tooltip>}>
        <button
          type="button"
          className="bc-action"
          disabled={!canRefresh}
          onClick={() => canRefresh && onRefreshFromWaseel(row)}
          aria-label="Refresh from Waseel"
        >
          <FaRotate size={13} />
        </button>
      </Whisper>

      <Whisper placement="top" trigger="hover" speaker={<Tooltip>Claim log</Tooltip>}>
        <button
          type="button"
          className="bc-action"
          disabled={row.encounterId == null && row.financialDocumentId == null}
          onClick={() => onShowLog(row)}
          aria-label="Claim log"
        >
          <FaClockRotateLeft size={13} />
        </button>
      </Whisper>

      <Whisper
        placement="top"
        trigger="hover"
        speaker={<Tooltip>{row.settledAt ? 'Account settled' : 'Settle account'}</Tooltip>}
      >
        <button
          type="button"
          className="bc-action"
          disabled={row.canOpenSettlement !== true}
          onClick={() => onSettleAccount(row)}
          aria-label="Settle account"
        >
          <FaScaleBalanced size={13} />
        </button>
      </Whisper>

      <Whisper placement="top" trigger="hover" speaker={<Tooltip>{zatcaTip('ZATCA invoice', row.canViewZatcaInvoice)}</Tooltip>}>
        <button
          type="button"
          className="bc-action"
          disabled={row.canViewZatcaInvoice !== true}
          onClick={() => onViewZatcaInvoice(row)}
          aria-label="ZATCA invoice"
        >
          <FaFileInvoice size={13} />
        </button>
      </Whisper>

      <Whisper placement="top" trigger="hover" speaker={<Tooltip>{zatcaTip('Print invoice after settlement', row.canViewZatcaInvoice)}</Tooltip>}>
        <button
          type="button"
          className="bc-action"
          disabled={row.canViewZatcaInvoice !== true}
          onClick={() => onPrintInvoice(row)}
          aria-label="Print invoice"
        >
          <FaPrint size={13} />
        </button>
      </Whisper>

      <Whisper placement="top" trigger="hover" speaker={<Tooltip>{zatcaTip('Send to ZATCA', row.canSendToZatca)}</Tooltip>}>
        <button
          type="button"
          className="bc-action"
          disabled={row.canSendToZatca !== true}
          onClick={() => onSendToZatca(row)}
          aria-label="Send to ZATCA"
        >
          <FaPaperPlane size={13} />
        </button>
      </Whisper>
    </div>
  );
};

export default ClaimRowActions;
