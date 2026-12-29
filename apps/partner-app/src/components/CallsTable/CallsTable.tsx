import type { CallRecord, Language } from '../../types';
import type { MvpText } from '../../i18n';
import { formatDate, formatDateTime, formatShortDuration, formatTime } from '../../utils/format';
import OutcomeBadge from '../OutcomeBadge/OutcomeBadge';

type CallsTableProps = {
  m: MvpText;
  language: Language;
  calls: CallRecord[];
  caption: string;
  /** False on the Partner dashboard: the Partner sees only their own calls, so the column would repeat their name. */
  showPartner?: boolean;
  /** True in the establishment report: "Call date" and "Call time" columns, as in the translators report. */
  splitDateTime?: boolean;
};

/** KSA date (YYYY-MM-DD) and time (HH:mm) of a call, as in the translators report and the CSV. */
export const callDatePart = (iso: string) => formatDate(iso);
export const callTimePart = (iso: string) => formatTime(iso);

/**
 * Calls of one establishment: date and time (KSA), call ID, Partner, duration, status (MWA-723, MWA-724).
 * A Missed call has an empty Partner column; the Partner name is the one from the time of the call.
 */
export default function CallsTable({ m, language, calls, caption, showPartner = true, splitDateTime = false }: CallsTableProps) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {splitDateTime ? (
              <>
                <th scope="col">{m.callDate}</th>
                <th scope="col">{m.callTime}</th>
              </>
            ) : (
              <th scope="col">{m.dateTime}</th>
            )}
            <th scope="col">{m.callId}</th>
            {showPartner && <th scope="col">{m.partner}</th>}
            <th scope="col">{m.duration}</th>
            <th scope="col">{m.status}</th>
          </tr>
        </thead>
        <tbody>
          {calls.map((call) => {
            const partnerName = language === 'ar' && call.partnerNameAr ? call.partnerNameAr : call.partnerName;
            return (
              <tr key={call.callId}>
                {splitDateTime ? (
                  <>
                    <td>
                      <span dir="ltr">{callDatePart(call.endedAt)}</span>
                    </td>
                    <td>
                      <span dir="ltr">{callTimePart(call.endedAt)}</span>
                    </td>
                  </>
                ) : (
                  <td>
                    <span dir="ltr">{formatDateTime(call.endedAt)}</span>
                  </td>
                )}
                <td>
                  <span dir="ltr">{call.callId}</span>
                </td>
                {showPartner && <td>{partnerName ?? <span className="muted" aria-label="—">{m.dash}</span>}</td>}
                <td>
                  {call.durationSeconds > 0 ? (
                    <span className="tabular">{formatShortDuration(call.durationSeconds, m)}</span>
                  ) : (
                    <span className="muted">{m.dash}</span>
                  )}
                </td>
                <td>
                  <OutcomeBadge m={m} outcome={call.outcome} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
