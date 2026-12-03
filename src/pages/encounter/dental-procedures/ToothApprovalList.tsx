import React from 'react';
import Translate from '@/components/Translate';
import { DentalToothApproval, DentalToothApprovalStatus } from '@/types/model-types-new';
import { formatStoredToothNumber } from './toothChart';

const STATUS_LABELS: Record<DentalToothApprovalStatus, string | null> = {
  NO_APPROVAL_NEEDED: null,
  PENDING_APPROVAL: 'Pending approval',
  APPROVED: 'Approved',
  PARTIALLY_APPROVED: 'Partially approved',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled'
};

type ToothApprovalListProps = {
  approvals: DentalToothApproval[];
};

/**
 * Each tooth of a dental procedure with its insurance state (one billing line per tooth).
 * A procedure for all teeth has one state without a tooth.
 */
const ToothApprovalList: React.FC<ToothApprovalListProps> = ({ approvals }) => (
  <div className="tooth-approval-list">
    {approvals.map(({ toothNumber, status }) => {
      const label = STATUS_LABELS[status];
      return (
        <span
          key={toothNumber ?? 'all-teeth'}
          className={`tooth-approval-list__tooth tooth-approval-list__tooth--${status.toLowerCase()}`}
        >
          <strong>{toothNumber ? formatStoredToothNumber(toothNumber) : <Translate>All teeth</Translate>}</strong>
          {label && (
            <span className="tooth-approval-list__status">
              <Translate>{label}</Translate>
            </span>
          )}
        </span>
      );
    })}
  </div>
);

export default ToothApprovalList;
