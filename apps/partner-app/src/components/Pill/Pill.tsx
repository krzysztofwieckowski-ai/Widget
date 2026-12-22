import type { ReactNode } from 'react';

export type PillTone = 'green' | 'red' | 'grey' | 'amber' | 'blue';

/** Status pill: coloured dot + text, so the status is never conveyed by colour alone. */
export default function Pill({ tone, children }: { tone: PillTone; children: ReactNode }) {
  return (
    <span className={`pill pill--${tone}`}>
      <span className="pill-dot" aria-hidden="true" />
      {children}
    </span>
  );
}
