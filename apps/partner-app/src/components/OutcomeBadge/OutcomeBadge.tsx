import { useId } from 'react';
import type { CallOutcome } from '../../types';
import type { MvpText } from '../../i18n';
import Pill, { type PillTone } from '../Pill/Pill';

const TONES: Record<CallOutcome, PillTone> = {
  COMPLETED: 'green',
  CANCELLED: 'grey',
  MISSED: 'amber',
  FAILED: 'red',
};

/**
 * Call status pill (Completed / Cancelled / Missed / Failed) with a tooltip that explains the status.
 * The tooltip opens when the pointer is over the badge or the badge has keyboard focus; it is linked to the badge for screen readers.
 */
export default function OutcomeBadge({ m, outcome }: { m: MvpText; outcome: CallOutcome }) {
  const tipId = useId();
  return (
    <span className="status-tip" tabIndex={0} aria-describedby={tipId}>
      <Pill tone={TONES[outcome]}>{m.outcomes[outcome]}</Pill>
      <span role="tooltip" id={tipId} className="status-tip-text">
        {m.outcomeHints[outcome]}
      </span>
    </span>
  );
}
