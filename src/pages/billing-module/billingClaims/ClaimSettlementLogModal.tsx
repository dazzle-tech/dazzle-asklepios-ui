import React from 'react';

import MyModal from '@/components/MyModal/MyModal';
import type { ClaimTrackingResponse } from '@/types/model-types-new';

import { ClaimSettlementLogTable } from './ClaimSettlementHistory';

type ClaimSettlementLogModalProps = {
  claim: ClaimTrackingResponse;
  onClose: () => void;
};

/** Statement log of one claim's invoice: every grouping, rejection and resubmission. */
const ClaimSettlementLogModal: React.FC<ClaimSettlementLogModalProps> = ({ claim, onClose }) => (
  <MyModal
    open
    setOpen={nextOpen => {
      if (!nextOpen) onClose();
    }}
    position="center"
    size="80vw"
    hideCancel
    hideActionBtn
    title={`Log - ${claim.claimReference || claim.provClaimNo || `Claim #${claim.id}`}`}
    content={<ClaimSettlementLogTable financialDocumentId={claim.financialDocumentId} height={360} />}
  />
);

export default ClaimSettlementLogModal;
