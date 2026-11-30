import type { IconType } from 'react-icons';
import { MdBlock, MdFactCheck, MdLocalOffer, MdPayments, MdPersonOutline, MdSpeed, MdVerifiedUser } from 'react-icons/md';
import type { CoverageClassCloneSection } from '@/services/setup/coverageManagement/coverageManagementService';

export type CloneSectionOption = {
  key: CoverageClassCloneSection;
  label: string;
  description: string;
  icon: IconType;
};

/** The rule tabs of a coverage class that a clone can copy, in tab order. */
export const CLONE_SECTIONS: CloneSectionOption[] = [
  { key: 'CO_PAYMENT', label: 'Patient Co-Payment', description: 'Patient share by facility, department and encounter', icon: MdPersonOutline },
  { key: 'COVERAGE', label: 'Coverages', description: 'Coverage rules and their readings', icon: MdVerifiedUser },
  { key: 'COVERAGE_LIMIT', label: 'Coverage Limit', description: 'Limits, readings and limit exclusions', icon: MdSpeed },
  { key: 'CASH_LIMIT', label: 'Cash Limit', description: 'Cash limits and their readings', icon: MdPayments },
  { key: 'DISCOUNT', label: 'Discount', description: 'Discounts by category, subcategory or service', icon: MdLocalOffer },
  { key: 'EXCLUSION', label: 'Exclusions', description: 'Excluded services and diagnoses', icon: MdBlock },
  { key: 'PRE_APPROVAL', label: 'Pre-Approval', description: 'Pre-approval rules and their items', icon: MdFactCheck }
];

export const ALL_CLONE_SECTIONS: CoverageClassCloneSection[] = CLONE_SECTIONS.map(section => section.key);

/** Adds the tab when it is missing, removes it when it is there. */
export const toggleCloneSection = (
  sections: CoverageClassCloneSection[],
  key: CoverageClassCloneSection
): CoverageClassCloneSection[] =>
  sections.includes(key) ? sections.filter(item => item !== key) : [...sections, key];
