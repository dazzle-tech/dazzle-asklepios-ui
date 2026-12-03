import React, { useEffect } from 'react';

import { useGetEncountersByIdsQuery } from '@/services/encounters/patientEncounterService';
import { useGetBulkPatientBasicInfoMutation } from '@/services/patient/patientService';
import { useGetClaimTrackingByIdQuery } from '@/services/waseel-integration/claimService';

import ClaimPreview from './ClaimPreview';

type SettlementClaimPreviewProps = {
  claimId: number;
  onClose: () => void;
};

/** Opens the full claim preview for a statement line, loading the claim, patient and encounter it needs. */
const SettlementClaimPreview: React.FC<SettlementClaimPreviewProps> = ({ claimId, onClose }) => {
  const { data: claim } = useGetClaimTrackingByIdQuery(claimId);
  const encounterId = claim?.encounterId ?? null;
  const patientId = claim?.patientId ?? null;

  const { data: encounters } = useGetEncountersByIdsQuery(
    { ids: encounterId == null ? [] : [encounterId] },
    { skip: encounterId == null }
  );
  const [getBulkPatientBasicInfo, { data: patients }] = useGetBulkPatientBasicInfoMutation();

  useEffect(() => {
    if (patientId == null) return;
    getBulkPatientBasicInfo([String(patientId)] as any);
  }, [patientId, getBulkPatientBasicInfo]);

  if (!claim) return null;

  return (
    <ClaimPreview
      claim={claim}
      patient={patients?.[0]}
      encounter={encounters?.find((encounter: any) => encounter?.id === encounterId)}
      onClose={onClose}
    />
  );
};

export default SettlementClaimPreview;
