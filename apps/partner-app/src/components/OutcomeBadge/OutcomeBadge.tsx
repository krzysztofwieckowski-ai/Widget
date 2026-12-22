import type { CallOutcome } from '../../types';
import type { MvpText } from '../../i18n';
import Pill, { type PillTone } from '../Pill/Pill';

const TONES: Record<CallOutcome, PillTone> = {
  COMPLETED: 'green',
  CANCELLED: 'grey',
  MISSED: 'amber',
  FAILED: 'red',
};

/** Call status pill (Completed / Cancelled / Missed / Failed). */
export default function OutcomeBadge({ m, outcome }: { m: MvpText; outcome: CallOutcome }) {
  return <Pill tone={TONES[outcome]}>{m.outcomes[outcome]}</Pill>;
}
