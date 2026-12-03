import { COMPLIANCE_VIEW, INFO_VIEW } from '../../lib/compliance';
import type { ComplianceState, InfoState } from '../../data/demo';

/** Information availability — plain text with a coloured dot: Available (green) / Missing (red) */
export function InfoBadge({ value }: { value: InfoState }) {
  return (
    <span className="bm-status bm-status--plain" style={{ '--c': INFO_VIEW[value].color } as React.CSSProperties}>
      <i aria-hidden="true" /> {INFO_VIEW[value].label}
    </span>
  );
}

/** Compliance preparation status — same plain dot-and-text style: Ready (green) / Pending (amber) */
export function ComplianceBadge({ value }: { value: ComplianceState }) {
  return (
    <span className="bm-status bm-status--plain" style={{ '--c': COMPLIANCE_VIEW[value].color } as React.CSSProperties}>
      <i aria-hidden="true" /> {COMPLIANCE_VIEW[value].label}
    </span>
  );
}
