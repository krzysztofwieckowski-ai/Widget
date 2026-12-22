import { useEffect, useRef, useState } from 'react';
import type {
  CallEndReason,
  CallRecord,
  Company,
  Consultant,
  EstablishmentInput,
  IncomingCall,
  Language,
  Page,
  Partner,
  PartnerStatus,
  WorkingHours,
} from './types';
import { getDirection, mvpTranslations, translations } from './i18n';
import { createIncomingCall, getRoutingResult, initialCallHistory } from './mock/calls';
import { createId, DEFAULT_WORKING_HOURS, generateCompanyKey, initialCompanies, initialConsultants } from './mock/companies';
import { authenticate, type LoginFailure } from './mock/partner';
import { displayName } from './utils/format';
import { formatWorkingHours, isWithinWorkingHours } from './utils/panel';
import { RINGTONE_MAX_MS, startRingtone, stopRingtone, unlockAudio } from './utils/ringtone';
import { requestNotificationPermission, showIncomingCallNotification } from './utils/systemNotification';
import { useTabCallIndicator } from './hooks/useTabCallIndicator';
import Navbar from './components/Navbar/Navbar';
import StartReceivingModal from './components/StartReceivingModal/StartReceivingModal';
import AdminApp from './pages/Admin/AdminApp';
import type { PartnerInput } from './pages/Admin/Establishment/PartnersSection';
import LoginPage from './pages/Login/LoginPage';
import DashboardPage from './pages/Dashboard/DashboardPage';
import CallPage, { type CallResult } from './pages/Call/CallPage';
import CallEndedPage from './pages/CallEnded/CallEndedPage';
import HistoryPage from './pages/History/HistoryPage';

const LANGUAGE_STORAGE_KEY = 'partner-app:language';

/** Login lock (MWA-641): 5 failed attempts within 1 hour lock the account for 15 minutes. */
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

function getInitialLanguage(): Language {
  try {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY) === 'ar' ? 'ar' : 'en';
  } catch {
    return 'en';
  }
}

/**
 * Two roles share this app and its in-memory data (establishments, Partners, call history):
 * - Admin ("admin" + any password): Admin panel (epic MWA-640);
 * - Partner ("partner" or a Partner's e-mail): Partner panel (epic MWA-729).
 *
 * Partner flow: login → "Start receiving calls?" → dashboard → (simulate) incoming call → join → call → history.
 * Everything is local React state; there is no backend and no router.
 */
export default function App() {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const [partner, setPartner] = useState<Partner | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [companies, setCompanies] = useState<Company[]>(initialCompanies);
  const [consultants, setConsultants] = useState<Consultant[]>(initialConsultants);
  const [page, setPage] = useState<Page>('dashboard');
  const [incomingCall, setIncomingCall] = useState<IncomingCall | null>(null);
  const [activeCall, setActiveCall] = useState<IncomingCall | null>(null);
  const [history, setHistory] = useState<CallRecord[]>(initialCallHistory);
  const [endedCall, setEndedCall] = useState<CallRecord | null>(null);
  const [endReason, setEndReason] = useState<CallEndReason | null>(null);
  const [callNotRouted, setCallNotRouted] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [isRinging, setIsRinging] = useState(false);
  const [startModal, setStartModal] = useState<{ connectionLost: boolean } | null>(null);
  const [systemLogout, setSystemLogout] = useState(false);
  const failedLogins = useRef<Record<string, { count: number; lockedUntil?: number }>>({});

  const isFirstRender = useRef(true);
  const callNotification = useRef<Notification | null>(null);
  const t = translations[language];
  const m = mvpTranslations[language];

  // Language and text direction apply to the whole document, so the entire layout mirrors in Arabic.
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = getDirection(language);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Storage is a convenience only.
    }
  }, [language]);

  useTabCallIndicator(incomingCall !== null, {
    baseTitle: isAdmin ? m.adminPanel : m.partnerPortal,
    incomingLabel: t.tabTitleIncoming,
  });

  useEffect(() => {
    if (!isRinging) return;
    startRingtone();
    const timeoutId = window.setTimeout(() => setIsRinging(false), RINGTONE_MAX_MS);
    return () => {
      window.clearTimeout(timeoutId);
      stopRingtone();
    };
  }, [isRinging]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    document.querySelector<HTMLElement>('[data-page-heading]')?.focus();
  }, [page, partner === null, isAdmin]);

  function announce(message: string) {
    setAnnouncement('');
    window.setTimeout(() => setAnnouncement(message), 50);
  }

  function navigate(nextPage: Page) {
    setPage(nextPage);
    setEndedCall(null);
    setCallNotRouted(false);
  }

  // ---------- Login ----------

  /** Returns why the login is rejected, or null when it succeeds. */
  function handleLogin(login: string, password: string): { failure: LoginFailure; minutes?: number } | null {
    const key = login.trim().toLowerCase();
    const record = failedLogins.current[key] ?? { count: 0 };
    if (record.lockedUntil && record.lockedUntil > Date.now()) {
      return { failure: 'locked', minutes: Math.ceil((record.lockedUntil - Date.now()) / 60_000) };
    }

    const result = authenticate(login, password, consultants);
    const company = result?.role === 'partner' ? companies.find((c) => c.id === result.partner.companyId) : undefined;
    // A deactivated Partner, or a Partner of a deactivated establishment, gets the same error as wrong credentials (MWA-710).
    const blocked = result?.role === 'partner' && (result.partner.deactivated || company?.active === false);

    if (!result || blocked) {
      const count = record.count + 1;
      failedLogins.current[key] =
        count >= MAX_FAILED_ATTEMPTS ? { count: 0, lockedUntil: Date.now() + LOCK_MINUTES * 60_000 } : { count };
      return count >= MAX_FAILED_ATTEMPTS ? { failure: 'locked', minutes: LOCK_MINUTES } : { failure: 'invalid' };
    }

    failedLogins.current[key] = { count: 0 };
    setSystemLogout(false);
    if (result.role === 'admin') {
      setIsAdmin(true);
      return null;
    }
    unlockAudio();
    requestNotificationPermission();
    setPartner(result.partner);
    setPage('dashboard');
    // After every login the Partner is Offline and is asked whether to start receiving calls (MWA-730).
    setStartModal({ connectionLost: false });
    return null;
  }

  function handleLogout(bySystem = false) {
    setSystemLogout(bySystem);
    stopAlerting();
    setIsAdmin(false);
    setPartner(null);
    setIncomingCall(null);
    setEndedCall(null);
    setCallNotRouted(false);
    setStartModal(null);
  }

  // ---------- Admin ----------

  function createEstablishment(input: EstablishmentInput): Company {
    const company: Company = {
      ...input,
      id: createId('company'),
      key: generateCompanyKey(),
      createdAt: new Date().toISOString(),
      active: true,
      workingHours: DEFAULT_WORKING_HOURS,
    };
    setCompanies((current) => [...current, company]);
    return company;
  }

  function updateEstablishment(id: string, input: EstablishmentInput) {
    // The Arabic mock name only matches the original name; drop it when the admin renames the establishment.
    setCompanies((current) =>
      current.map((c) => (c.id === id ? { ...c, ...input, nameAr: c.name === input.name ? c.nameAr : undefined } : c)),
    );
  }

  function setEstablishmentActive(id: string, active: boolean) {
    setCompanies((current) => current.map((c) => (c.id === id ? { ...c, active } : c)));
  }

  function saveWorkingHours(id: string, workingHours: WorkingHours) {
    setCompanies((current) => current.map((c) => (c.id === id ? { ...c, workingHours } : c)));
  }

  function addPartner(companyId: string, input: PartnerInput) {
    const partnerAccount: Consultant = {
      ...input,
      id: createId('consultant'),
      name: `${input.firstName} ${input.lastName}`,
      companyId,
      passwordSet: false,
      invitationSentAt: new Date().toISOString(),
      deactivated: false,
    };
    setConsultants((current) => [...current, partnerAccount]);
  }

  function updatePartner(id: string, input: PartnerInput) {
    setConsultants((current) =>
      current.map((c) => {
        if (c.id !== id) return c;
        const name = `${input.firstName} ${input.lastName}`;
        return { ...c, ...input, name, nameAr: name === c.name ? c.nameAr : undefined };
      }),
    );
  }

  /** New link valid for 48 h; the previous one stops working (MWA-646). */
  function resendInvitation(id: string) {
    const sentAt = new Date().toISOString();
    setConsultants((current) => current.map((c) => (c.id === id ? { ...c, invitationSentAt: sentAt } : c)));
  }

  function setPartnerDeactivated(id: string, deactivated: boolean) {
    setConsultants((current) => current.map((c) => (c.id === id ? { ...c, deactivated } : c)));
  }

  // ---------- Partner ----------

  function changeStatus(status: PartnerStatus) {
    setPartner((current) => (current ? { ...current, status } : current));
    setCallNotRouted(false);
    announce(t.statusChanged(t.statusLabels[status]));
  }

  /** Demo: the backend did not see the panel for more than 30 s, so the Partner is Offline (MWA-722). */
  function simulateConnectionLoss() {
    setPartner((current) => (current ? { ...current, status: 'OFFLINE' } : current));
    setStartModal({ connectionLost: true });
  }

  function simulateIncomingCall() {
    unlockAudio();
    if (!partner) return;
    const call = createIncomingCall(partner);
    const isRouted = getRoutingResult(call, partner) === 'routed';
    setCallNotRouted(!isRouted);
    if (!isRouted) return;
    const company = companies.find((c) => c.id === call.companyId);
    const message = t.incomingAnnouncement(company ? displayName(company, language) : '');
    setIncomingCall(call);
    setIsRinging(true);
    announce(message);
    callNotification.current = showIncomingCallNotification(t.newAccessibilityCall, message, call.callId);
  }

  function stopAlerting() {
    setIsRinging(false);
    callNotification.current?.close();
    callNotification.current = null;
  }

  function joinCall() {
    if (!incomingCall) return;
    stopAlerting();
    setActiveCall(incomingCall);
    setEndReason(null);
    setIncomingCall(null);
    setEndedCall(null);
    setCallNotRouted(false);
    setPartner((current) => (current ? { ...current, status: 'BUSY' } : current));
    setPage('call');
  }

  /** Demo has one Partner: a declined call is not taken by anyone and ends as Missed, without a Partner. */
  function declineCall() {
    if (!incomingCall) return;
    stopAlerting();
    const record: CallRecord = {
      callId: incomingCall.callId,
      endedAt: new Date().toISOString(),
      companyId: incomingCall.companyId,
      durationSeconds: 0,
      outcome: 'MISSED',
    };
    setHistory((calls) => [record, ...calls]);
    setIncomingCall(null);
    announce(m.outcomes.MISSED);
    window.requestAnimationFrame(() => document.querySelector<HTMLElement>('[data-page-heading]')?.focus());
  }

  function endCall({ started, durationSeconds, endedBy }: CallResult) {
    if (!activeCall || !partner) return;
    const record: CallRecord = {
      callId: activeCall.callId,
      endedAt: new Date().toISOString(),
      companyId: activeCall.companyId,
      consultantId: partner.id,
      partnerName: partner.name,
      partnerNameAr: partner.nameAr,
      durationSeconds,
      outcome: !started ? 'CANCELLED' : endedBy === 'CONNECTION_LOST' ? 'FAILED' : 'COMPLETED',
    };
    setHistory((calls) => [record, ...calls]);
    setActiveCall(null);
    setEndReason(endedBy ?? null);
    setEndedCall(started && !endedBy ? null : record);
    setPartner((current) => (current ? { ...current, status: 'AVAILABLE' } : current));
    setPage(started && !endedBy ? 'callEnded' : 'dashboard');
  }

  function renderPartnerPage(currentPartner: Partner) {
    const company = companies.find((c) => c.id === currentPartner.companyId);
    const companyName = company ? displayName(company, language) : '';
    // The Partner sees all calls of their establishment (MWA-724).
    const establishmentHistory = history
      .filter((call) => call.companyId === currentPartner.companyId)
      .sort((a, b) => b.endedAt.localeCompare(a.endedAt));
    const endReasonNotice = endReason
      ? { USER_LEFT: t.userLeftNotice, TRANSLATOR_LEFT: t.translatorLeftNotice, CONNECTION_LOST: t.connectionLostNotice }[endReason]
      : undefined;

    switch (page) {
      case 'call':
        return activeCall ? (
          <CallPage t={t} language={language} partner={currentPartner} companyName={companyName} call={activeCall} onEndCall={endCall} />
        ) : null;
      case 'callEnded':
        return <CallEndedPage t={t} onClose={() => navigate('dashboard')} />;
      case 'history':
        return <HistoryPage m={m} language={language} history={establishmentHistory} />;
      case 'dashboard':
        return (
          <DashboardPage
            t={t}
            m={m}
            language={language}
            partner={currentPartner}
            companyName={companyName}
            workingHours={company?.workingHours ?? DEFAULT_WORKING_HOURS}
            onStatusChange={changeStatus}
            incomingCall={incomingCall}
            onJoinCall={joinCall}
            onDeclineCall={declineCall}
            onSimulateCall={simulateIncomingCall}
            onSimulateConnectionLoss={simulateConnectionLoss}
            onSimulateSystemLogout={() => handleLogout(true)}
            isRinging={isRinging}
            onSilenceRingtone={() => setIsRinging(false)}
            callNotRouted={callNotRouted}
            history={establishmentHistory}
            endedNotice={endedCall && (endReasonNotice ?? (endedCall.outcome === 'CANCELLED' ? t.callCancelledNotice : null))}
            onDismissEndedCall={() => setEndedCall(null)}
            onNavigate={navigate}
          />
        );
    }
  }

  const partnerCompany = partner ? companies.find((c) => c.id === partner.companyId) : undefined;
  const outsideHours =
    partnerCompany && !isWithinWorkingHours(partnerCompany.workingHours)
      ? formatWorkingHours(partnerCompany.workingHours, language, m.fullTime)
      : null;

  return (
    <>
      {isAdmin ? (
        <AdminApp
          m={m}
          language={language}
          onLanguageChange={setLanguage}
          companies={companies}
          consultants={consultants}
          calls={history}
          onCreateEstablishment={createEstablishment}
          onUpdateEstablishment={updateEstablishment}
          onSetEstablishmentActive={setEstablishmentActive}
          onSaveWorkingHours={saveWorkingHours}
          onAddPartner={addPartner}
          onUpdatePartner={updatePartner}
          onResendInvitation={resendInvitation}
          onSetPartnerDeactivated={setPartnerDeactivated}
          onLogout={() => handleLogout()}
          onAnnounce={announce}
        />
      ) : partner ? (
        <div className="app">
          <Navbar<'dashboard' | 'history'>
            m={m}
            language={language}
            onLanguageChange={setLanguage}
            title={m.partnerPortal}
            items={[
              {
                key: 'dashboard',
                label: m.navDashboard,
                badge: { count: incomingCall ? 1 : 0, badgeLabel: t.incomingCallBadge },
              },
              { key: 'history', label: m.navCallHistory },
            ]}
            currentKey={page === 'dashboard' || page === 'history' ? page : null}
            onNavigate={navigate}
            onLogout={() => handleLogout()}
            inCall={
              page === 'call' ? (
                <p className="header-in-call">
                  <span className="header-in-call-dot" aria-hidden="true" />
                  {t.inCall}
                </p>
              ) : undefined
            }
          />
          <main className={`app-main${page === 'call' ? ' app-main--call' : ''}`}>{renderPartnerPage(partner)}</main>
          <StartReceivingModal
            m={m}
            open={startModal !== null}
            outsideHours={outsideHours}
            connectionLost={startModal?.connectionLost ?? false}
            onAvailable={() => {
              changeStatus('AVAILABLE');
              setStartModal(null);
            }}
            onStayOffline={() => setStartModal(null)}
          />
        </div>
      ) : (
        <LoginPage m={m} language={language} onLanguageChange={setLanguage} onLogin={handleLogin} systemLogout={systemLogout} />
      )}

      <div className="visually-hidden" role="status" aria-live="polite">
        {announcement}
      </div>
    </>
  );
}
