import { useState } from 'react';
import type { CallRecord, IncomingCall as IncomingCallData, Language, Partner, PartnerStatus, WorkingHours } from '../../types';
import type { MvpText, Translation } from '../../i18n';
import { displayName } from '../../utils/format';
import { formatWorkingHours, paginate } from '../../utils/panel';
import Pagination from '../../components/Pagination/Pagination';
import IncomingCall from '../../components/IncomingCall/IncomingCall';
import Notice from '../../components/Notice/Notice';
import CallsTable from '../../components/CallsTable/CallsTable';
import { ClockIcon, GridIcon, MailIcon, PhoneIcon, PhoneIncomingIcon, UserIcon } from '../../components/icons';

type DashboardPageProps = {
  t: Translation;
  m: MvpText;
  language: Language;
  partner: Partner;
  companyName: string;
  workingHours: WorkingHours | null;
  onStatusChange: (status: PartnerStatus) => void;
  incomingCall: IncomingCallData | null;
  onJoinCall: () => void;
  onDeclineCall: () => void;
  onSimulateCall: () => void;
  onSimulateConnectionLoss: () => void;
  onSimulateSystemLogout: () => void;
  isRinging: boolean;
  onSilenceRingtone: () => void;
  callNotRouted: boolean;
  /** Calls taken by this Partner, newest first (MWA-724; decision 23.12: only own calls). */
  history: CallRecord[];
  endedNotice: string | null;
  onDismissEndedCall: () => void;
  /** Working hours text when the establishment is outside its working hours now, else null. */
  outsideHours: string | null;
  /** The Partner was set to Offline because the connection was lost for more than 30 s. */
  connectionLost: boolean;
};

/** Recent calls are the Partner's only call history (decision 23.12): only the Partner's own calls, paginated. */
const PAGE_SIZE = 10;

/** Partner dashboard (MWA-730): incoming calls, recent calls, profile (read-only) and the availability switch. */
export default function DashboardPage({
  t,
  m,
  language,
  partner,
  companyName,
  workingHours,
  onStatusChange,
  incomingCall,
  onJoinCall,
  onDeclineCall,
  onSimulateCall,
  onSimulateConnectionLoss,
  onSimulateSystemLogout,
  isRinging,
  onSilenceRingtone,
  callNotRouted,
  history,
  endedNotice,
  onDismissEndedCall,
  outsideHours,
  connectionLost,
}: DashboardPageProps) {
  const isAvailable = partner.status === 'AVAILABLE';
  const isBusy = partner.status === 'BUSY';
  const [callsPage, setCallsPage] = useState(1);
  const { pageItems, pageCount, current } = paginate(history, callsPage, PAGE_SIZE);

  return (
    <>
      {/* No visible "Dashboard" banner (23.12); the heading stays for screen readers and focus after navigation. */}
      <h1 className="visually-hidden" tabIndex={-1} data-page-heading>
        {m.dashboard}
      </h1>

      <div className="page">
        {endedNotice && (
          <Notice onDismiss={onDismissEndedCall} dismissLabel={m.close}>
            {endedNotice}
          </Notice>
        )}

        <div className="dashboard-layout">
          <div className="dashboard-main">
            <section aria-labelledby="incoming-calls-title">
              <h2 id="incoming-calls-title" className="section-title">
                {m.incomingCalls}
              </h2>
              {incomingCall ? (
                <IncomingCall
                  t={t}
                  call={incomingCall}
                  companyName={companyName}
                  onJoin={onJoinCall}
                  onDecline={onDeclineCall}
                  isRinging={isRinging}
                  onSilence={onSilenceRingtone}
                />
              ) : isAvailable || isBusy ? (
                <div className="dashed-box">
                  <PhoneIncomingIcon />
                  <div>
                    <p className="strong">{m.noIncomingCalls}</p>
                    <p className="muted">{m.noIncomingCallsHint}</p>
                  </div>
                </div>
              ) : (
                // Offline: the "No incoming calls" box becomes a clear Offline box with the action (30.12, no modal, no extra banner).
                <div className="offline-banner">
                  <span className="offline-banner-dot" aria-hidden="true" />
                  <div className="offline-banner-text">
                    <p className="offline-banner-title">{m.offlineBannerTitle}</p>
                    <p>{connectionLost ? m.connectionLostInfo : m.offlineBannerText}</p>
                    {outsideHours && <p className="offline-banner-note">{m.outsideHoursInfo(outsideHours)}</p>}
                  </div>
                  <button type="button" className="button button--primary offline-banner-button" onClick={() => onStatusChange('AVAILABLE')}>
                    {m.goOnline}
                  </button>
                </div>
              )}

              <div className="demo-box" role="group" aria-labelledby="demo-tools-title">
                <p id="demo-tools-title" className="demo-box-title">
                  {m.demoTools} <span className="muted">· {m.demoToolsNote}</span>
                </p>
                <div className="demo-box-actions">
                  <button
                    type="button"
                    className="button button--ghost button--small"
                    disabled={incomingCall !== null}
                    onClick={onSimulateCall}
                  >
                    {m.simulateIncomingCall}
                  </button>
                  <button
                    type="button"
                    className="button button--ghost button--small"
                    disabled={!isAvailable}
                    onClick={onSimulateConnectionLoss}
                  >
                    {m.simulateConnectionLoss}
                  </button>
                  <button type="button" className="button button--ghost button--small" onClick={onSimulateSystemLogout}>
                    {m.simulateSystemLogout}
                  </button>
                </div>
                {callNotRouted && <Notice>{m.callNotRouted}</Notice>}
              </div>
            </section>

            <section aria-labelledby="recent-calls-title">
              <h2 id="recent-calls-title" className="section-title">
                {m.recentCalls}
              </h2>
              {history.length === 0 ? (
                <div className="empty-panel">
                  <p>{m.noCalls}</p>
                </div>
              ) : (
                <>
                  <CallsTable m={m} language={language} calls={pageItems} caption={m.recentCalls} showPartner={false} />
                  <Pagination m={m} page={current} pageCount={pageCount} onChange={setCallsPage} />
                </>
              )}
            </section>
          </div>

          <aside className="profile-card" aria-label={displayName(partner, language)}>
            <dl className="profile-list">
              <div>
                <UserIcon />
                <dt>{m.partner}</dt>
                <dd className="strong">{displayName(partner, language)}</dd>
              </div>
              <div>
                <GridIcon />
                <dt>{m.establishment}</dt>
                <dd className="strong">{companyName}</dd>
              </div>
              <div>
                <MailIcon />
                <dt>{m.email}</dt>
                <dd>
                  <span dir="ltr">{partner.email}</span>
                </dd>
              </div>
              <div>
                <PhoneIcon />
                <dt>{m.phone}</dt>
                <dd>
                  <span dir="ltr">{partner.phone}</span>
                </dd>
              </div>
              <div>
                <ClockIcon />
                <dt>{m.workingHours}</dt>
                <dd>{formatWorkingHours(workingHours, language, m.fullTime, m.workingHoursNotSet)}</dd>
              </div>
            </dl>
            <p className="muted small">{m.profileReadOnly}</p>

            <hr className="profile-divider" />

            <h2 className="profile-section-title">{m.availability}</h2>
            <button
              type="button"
              role="switch"
              className="toggle"
              aria-checked={isAvailable}
              aria-describedby="availability-hint"
              disabled={isBusy}
              onClick={() => onStatusChange(isAvailable ? 'OFFLINE' : 'AVAILABLE')}
            >
              <span className="toggle-track" aria-hidden="true">
                <span className="toggle-thumb" />
              </span>
              <span className="toggle-label">{m.availableForCalls}</span>
            </button>
            <p id="availability-hint" className="toggle-hint">
              {isBusy ? m.busyHint : isAvailable ? m.availableHint : m.offlineSwitchHint}
            </p>
          </aside>
        </div>
      </div>
    </>
  );
}
