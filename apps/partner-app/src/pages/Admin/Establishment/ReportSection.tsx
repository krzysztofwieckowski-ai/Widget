import { useMemo, useState } from 'react';
import type { CallRecord, Company, Language } from '../../../types';
import type { MvpText } from '../../../i18n';
import { formatDateTime } from '../../../utils/format';
import { downloadCsv, paginate, toDateInput } from '../../../utils/panel';
import CallsTable from '../../../components/CallsTable/CallsTable';
import Pagination from '../../../components/Pagination/Pagination';
import { DownloadIcon } from '../../../components/icons';

const PAGE_SIZE = 10;

type ReportSectionProps = {
  m: MvpText;
  language: Language;
  company: Company;
  calls: CallRecord[];
  onAnnounce: (message: string) => void;
};

/**
 * Establishment calls report (MWA-648, BE MWA-723). PO decision (Open questions #17): the Admin downloads
 * the CSV and sends it to the establishment outside the system; the panel sends no e-mail.
 */
export default function ReportSection({ m, language, company, calls, onAnnounce }: ReportSectionProps) {
  const today = new Date();
  const monthAgo = new Date();
  monthAgo.setDate(today.getDate() - 30);
  const [start, setStart] = useState(toDateInput(monthAgo));
  const [end, setEnd] = useState(toDateInput(today));
  const [page, setPage] = useState(1);
  const invalid = Boolean(start && end && end < start);

  // KSA dates, both included; newest first; only this establishment.
  const rows = useMemo(() => {
    if (invalid || !start || !end) return [];
    return calls
      .filter((call) => call.companyId === company.id)
      .filter((call) => {
        const day = call.endedAt.slice(0, 10);
        return day >= start && day <= end;
      })
      .sort((a, b) => b.endedAt.localeCompare(a.endedAt));
  }, [calls, company.id, start, end, invalid]);

  const { pageItems, pageCount, current } = paginate(rows, page, PAGE_SIZE);

  function download() {
    downloadCsv(
      `calls-${company.laborOfficeId}-${company.sequenceNumber}_${start}_${end}.csv`,
      [m.dateTime, m.callId, m.partner, m.duration, m.status],
      rows.map((call) => [
        formatDateTime(call.endedAt, language),
        call.callId,
        (language === 'ar' && call.partnerNameAr ? call.partnerNameAr : call.partnerName) ?? '',
        call.durationSeconds,
        m.outcomes[call.outcome],
      ]),
    );
    onAnnounce(m.csvDownloaded);
  }

  return (
    <section className="panel">
      <h2 className="panel-title">{m.reports}</h2>
      <p className="muted">{m.reportIntro}</p>

      <div className="report-filters">
        <div className="form-field">
          <label className="form-label" htmlFor="report-start">
            {m.startDate}
          </label>
          <input
            id="report-start"
            className="text-input"
            type="date"
            dir="ltr"
            value={start}
            onChange={(event) => {
              setStart(event.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className={`form-field${invalid ? ' form-field--error' : ''}`}>
          <label className="form-label" htmlFor="report-end">
            {m.endDate}
          </label>
          <input
            id="report-end"
            className="text-input"
            type="date"
            dir="ltr"
            value={end}
            aria-invalid={invalid}
            aria-describedby={invalid ? 'report-end-error' : undefined}
            onChange={(event) => {
              setEnd(event.target.value);
              setPage(1);
            }}
          />
          {invalid && (
            <p id="report-end-error" className="form-error-text">
              {m.errEndBeforeStart}
            </p>
          )}
        </div>
        <button type="button" className="button button--primary" disabled={invalid || rows.length === 0} onClick={download}>
          <DownloadIcon />
          {m.downloadCsv}
        </button>
      </div>
      <p className="form-hint">{m.ksaTime}</p>

      {!invalid && rows.length === 0 ? (
        <div className="empty-panel">
          <p>{m.noCallsInPeriod}</p>
        </div>
      ) : (
        !invalid && (
          <>
            <p className="muted small">{m.total(rows.length)}</p>
            <CallsTable m={m} language={language} calls={pageItems} caption={m.reports} />
            <Pagination m={m} page={current} pageCount={pageCount} onChange={setPage} />
          </>
        )
      )}
    </section>
  );
}
