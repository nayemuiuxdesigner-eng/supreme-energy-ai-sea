/**
 * Country compliance model — two separate fields per country, both recorded manually by the company's team.
 *  - Information: is the required regulatory information on file? (Available / Missing)
 *  - Compliance Status: is the internal compliance preparation done? (Ready / Pending)
 * Neither is an automated legal check or an official approval, and changing one never changes the other.
 */
import type { ComplianceState, InfoState } from '../data/demo';
import type { Tone } from '../components/ui/StatusPill';

export const INFO_STATES: InfoState[] = ['Available', 'Missing'];
export const COMPLIANCE_STATES: ComplianceState[] = ['Ready', 'Pending'];

export const INFO_VIEW: Record<InfoState, { label: string; color: string; hint: string }> = {
  Available: { label: 'Available', color: '#3ddc6f', hint: 'The required regulatory information is on file' },
  Missing: { label: 'Missing', color: '#ff4d57', hint: 'Required regulatory information is still missing' },
};

export const COMPLIANCE_VIEW: Record<ComplianceState, { label: string; color: string; tone: Tone; hint: string }> = {
  Ready: { label: 'Ready', color: '#3ddc6f', tone: 'success', hint: 'Internal compliance preparation is complete' },
  Pending: { label: 'Pending', color: '#e0b51a', tone: 'warning', hint: 'Internal compliance preparation is still in progress' },
};

/** Business rule: a country cannot be Ready while its information is Missing */
export const canBeReady = (info: InfoState) => info === 'Available';

export const COMPLIANCE_NOTE = 'Information status only — does not represent regulatory approval.';

export const COMPLIANCE_DEMO_NOTE = 'Sample market information. No government or regulatory systems are connected.';

/** Document types for market documents */
export const MARKET_DOC_TYPES = ['Regulatory Guide', 'Labeling Requirement', 'Checklist', 'Guideline', 'Certificate', 'Example', 'Correspondence', 'Other'];

export { formatDay } from './brands';
