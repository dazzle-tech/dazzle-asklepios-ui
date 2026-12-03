import { FollowUpVisitInfo } from '@/services/encounters/patientEncounterService';

const ruleOption = (info: FollowUpVisitInfo, ruleType: string) =>
  info.rules?.find(rule => rule.ruleType === ruleType)?.ruleOption;

/** Consultation fee of this follow up as set in the Follow Up Setup, e.g. "Free" or "50% discount". */
export const followUpFeeLabel = (info: FollowUpVisitInfo, currency?: string | null): string => {
  if (info.feeMode === 'FREE') return 'Free';
  if (info.feeMode === 'DISCOUNT' && info.feeDiscountValue != null) {
    return info.feeDiscountType === 'PERCENTAGE'
      ? `${info.feeDiscountValue}% discount`
      : `${info.feeDiscountValue}${currency ? ` ${currency}` : ''} discount`;
  }
  return 'Full fee';
};

/** One line explaining how this follow up is billed, built only from the visit's Follow Up Setup episode. */
export const followUpBillingMessage = (info: FollowUpVisitInfo, currency?: string | null): string => {
  const firstVisit = info.indexEncounterNumber ?? `#${info.indexEncounterId}`;
  if (!info.underRules) {
    return (
      `Follow-up of visit ${firstVisit}` +
      (info.indexVisitDate ? ` (${info.indexVisitDate})` : '') +
      `. The follow-up rules of ${info.firstVisitCoverage} do not apply: ` +
      `${info.outsideRulesReason ?? 'it is outside the follow-up rules'}. Billed as a regular visit.`
    );
  }
  const parts = [
    `Follow-up ${info.followUpNumber} of ${info.maxFollowUps} for visit ${firstVisit}` +
      (info.indexVisitDate ? ` (${info.indexVisitDate})` : '') +
      ` — ${info.periodDays}-day follow-up period, rules of ${info.firstVisitCoverage}.`
  ];

  if (info.feeMode === 'FREE') {
    parts.push('Consultation is free: default services are listed with a full discount.');
  } else if (info.feeMode === 'DISCOUNT') {
    parts.push(`Consultation ${followUpFeeLabel(info, currency).toLowerCase()} is applied to the default services.`);
  } else {
    parts.push('Consultation is charged in full.');
  }

  if (info.billingType === 'INSURANCE') {
    const patientShare = ruleOption(info, 'PATIENT_SHARE') ?? 'SHARED_MAX_LIMIT';
    if (patientShare === 'NO_PATIENT_SHARE') {
      parts.push('No patient share on this visit (the patient paid on the first visit).');
    } else if (patientShare === 'MAX_LIMIT_PER_VISIT') {
      parts.push('The patient share has a new max limit on this visit.');
    } else {
      parts.push('The patient share continues on the same max limit as the earlier visits.');
    }
  }
  return parts.join(' ');
};
