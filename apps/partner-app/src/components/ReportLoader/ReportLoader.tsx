import { useEffect, useRef, useState } from 'react';
import type { MvpText } from '../../i18n';

/**
 * Demo only: the PoC has no backend, so after the date range changes the table "loads" for a moment,
 * the way it will while the real report request is running.
 */
export function useReportLoading(durationMs = 700) {
  const [loading, setLoading] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function startLoading() {
    window.clearTimeout(timer.current);
    setLoading(true);
    timer.current = window.setTimeout(() => setLoading(false), durationMs);
  }
  return { loading, startLoading };
}

export default function ReportLoader({ m }: { m: MvpText }) {
  return (
    <div className="report-loader" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{m.loadingCalls}</span>
    </div>
  );
}
