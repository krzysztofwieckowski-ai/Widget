import { useMemo, useState } from 'react';
import type { Language } from '../../../types';
import type { MvpText } from '../../../i18n';
import { translatorCalls } from '../../../mock/mowaamah';
import { downloadCsv, paginate, toDateInput } from '../../../utils/panel';
import Pagination from '../../../components/Pagination/Pagination';
import { DownloadIcon } from '../../../components/icons';

const PAGE_SIZE = 10;

type TranslatorsReportPageProps = { m: MvpText; language: Language; onAnnounce: (message: string) => void };

/** Translators report of the Mowaamah app (MWA-652, BE MWA-713; same rows and columns as the MWA-515 SQL). */
export default function TranslatorsReportPage({ m, language, onAnnounce }: TranslatorsReportPageProps) {
  const today = new Date();
  const monthAgo = new Date();
  monthAgo.setDate(today.getDate() - 30);
  const [start, setStart] = useState(toDateInput(monthAgo));
  const [end, setEnd] = useState(toDateInput(today));
  const [page, setPage] = useState(1);
  const invalid = Boolean(start && end && end < start);

  const rows = useMemo(() => {
    if (invalid || !start || !end) return [];
    return translatorCalls
      .filter((row) => row.callDate >= start && row.callDate <= end)
      .sort((a, b) => `${b.callDate} ${b.callTime}`.localeCompare(`${a.callDate} ${a.callTime}`));
  }, [start, end, invalid]);

  const { pageItems, pageCount, current } = paginate(rows, page, PAGE_SIZE);

  function download() {
    // Column names exactly as in MWA-515 / MWA-713.
    downloadCsv(
      `translators-report_${start}_${end}.csv`,
      [
        'period_start',
        'period_end',
        'volunteer_national_id',
        'volunteer_full_name',
        'volunteer_phone_number',
        'pwd_phone_number',
        'support_type',
        'video_call_id',
        'call_date',
        'call_time',
        'call_duration_seconds',
      ],
      rows.map((row) => [
        start,
        end,
        row.volunteerNationalId,
        row.volunteerFullNameAr,
        row.volunteerPhone,
        row.pwdPhone,
        row.supportType,
        row.videoCallId,
        row.callDate,
        row.callTime,
        row.durationSeconds,
      ]),
    );
    onAnnounce(m.csvDownloaded);
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title" tabIndex={-1} data-page-heading>
            {m.translatorsReport}
          </h1>
          <p className="muted">{m.translatorsReportIntro}</p>
        </div>
      </div>

      <section className="panel">
        <div className="report-filters">
          <div className="form-field">
            <label className="form-label" htmlFor="tr-start">
              {m.startDate}
            </label>
            <input
              id="tr-start"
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
            <label className="form-label" htmlFor="tr-end">
              {m.endDate}
            </label>
            <input
              id="tr-end"
              className="text-input"
              type="date"
              dir="ltr"
              value={end}
              aria-invalid={invalid}
              aria-describedby={invalid ? 'tr-end-error' : undefined}
              onChange={(event) => {
                setEnd(event.target.value);
                setPage(1);
              }}
            />
            {invalid && (
              <p id="tr-end-error" className="form-error-text">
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
              <div className="table-wrap">
                <table className="data-table data-table--dense">
                  <thead>
                    <tr>
                      <th scope="col">{m.volunteerNationalId}</th>
                      <th scope="col">{m.volunteerName}</th>
                      <th scope="col">{m.volunteerPhone}</th>
                      <th scope="col">{m.pwdPhone}</th>
                      <th scope="col">{m.supportType}</th>
                      <th scope="col">{m.callId}</th>
                      <th scope="col">{m.callDate}</th>
                      <th scope="col">{m.callTime}</th>
                      <th scope="col">{m.durationSeconds}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageItems.map((row) => (
                      <tr key={row.videoCallId}>
                        <td>
                          <span dir="ltr">{row.volunteerNationalId}</span>
                        </td>
                        <td>{language === 'ar' ? row.volunteerFullNameAr : row.volunteerFullName}</td>
                        <td>
                          <span dir="ltr">{row.volunteerPhone}</span>
                        </td>
                        <td>
                          <span dir="ltr">{row.pwdPhone}</span>
                        </td>
                        <td>{m.supportTypes[row.supportType]}</td>
                        <td>
                          <span dir="ltr">{row.videoCallId}</span>
                        </td>
                        <td>
                          <span dir="ltr">{row.callDate}</span>
                        </td>
                        <td>
                          <span dir="ltr">{row.callTime}</span>
                        </td>
                        <td className="tabular">{row.durationSeconds}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination m={m} page={current} pageCount={pageCount} onChange={setPage} />
            </>
          )
        )}
      </section>
    </div>
  );
}
