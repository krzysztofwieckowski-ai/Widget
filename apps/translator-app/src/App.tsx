import { useEffect, useRef, useState } from 'react';
import { getDirection, translations } from './i18n';
import type { CallEndReason, CallRecord, CallResult, IncomingCall, Language, Screen, Tab } from './types';
import { initialHistory } from './mock/history';
import { createIncomingCall, localName, mockTranslator } from './mock/translator';
import TabBar from './components/TabBar';
import CallPage from './pages/CallPage';
import HistoryPage from './pages/HistoryPage';
import HomePage from './pages/HomePage';
import ProfilePage from './pages/ProfilePage';

/** Message shown on Home after a call: the translator left before it started, or someone left or dropped. */
type NoticeKind = 'CANCELLED' | CallEndReason;

/**
 * Translator mobile app (PoC): the "3-ways call" button puts the translator into a 3-way call with the
 * user (person with a disability) and the partner. Everything is mocked.
 */
export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [tab, setTab] = useState<Tab>('home');
  const [screen, setScreen] = useState<Screen>('tabs');
  const [available, setAvailable] = useState(true);
  const [records, setRecords] = useState<CallRecord[]>(initialHistory);
  const [activeCall, setActiveCall] = useState<IncomingCall | null>(null);
  const [notice, setNotice] = useState<NoticeKind | null>(null);
  const callCounter = useRef(0);

  const t = translations[language];

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = getDirection(language);
    document.title = t.appTitle;
  }, [language, t.appTitle]);

  const startCall = () => {
    setNotice(null);
    setActiveCall(createIncomingCall(callCounter.current++));
    setScreen('call');
  };

  // Same as the partner's app: no "call ended" screen. Back to Home with a dismissible message when the
  // call was left before it started, or when the user or the partner left or dropped (or the translator's
  // own connection dropped).
  const endCall = ({ started, durationSeconds, endedBy }: CallResult) => {
    if (activeCall) {
      setRecords((current) => [
        {
          callId: activeCall.id,
          endedAt: new Date().toISOString(),
          call: activeCall,
          durationSeconds,
          outcome: started ? 'COMPLETED' : 'CANCELLED',
        },
        ...current,
      ]);
    }
    setActiveCall(null);
    setNotice(endedBy ?? (started ? null : 'CANCELLED'));
    setTab('home');
    setScreen('tabs');
  };

  const noticeText: Record<NoticeKind, string> = {
    CANCELLED: t.callCancelledNotice,
    USER_LEFT: t.userLeftNotice,
    PARTNER_LEFT: t.partnerLeftNotice,
    CONNECTION_LOST: t.connectionLostNotice,
  };

  return (
    <div className="phone-stage">
      <div className="phone">
        <main className="phone-main">
          {screen === 'call' && activeCall && (
            <CallPage key={activeCall.id} t={t} language={language} call={activeCall} onEnd={endCall} />
          )}

          {screen === 'tabs' && tab === 'home' && (
            <HomePage
              t={t}
              name={localName(mockTranslator, language)}
              available={available}
              notice={notice ? noticeText[notice] : null}
              onDismissNotice={() => setNotice(null)}
              onStartCall={startCall}
            />
          )}
          {screen === 'tabs' && tab === 'history' && (
            <HistoryPage t={t} language={language} records={records} />
          )}
          {screen === 'tabs' && tab === 'profile' && (
            <ProfilePage
              t={t}
              language={language}
              records={records}
              available={available}
              onAvailableChange={setAvailable}
              onLanguageChange={setLanguage}
            />
          )}
        </main>

        {screen === 'tabs' && <TabBar t={t} active={tab} onChange={setTab} />}
      </div>
    </div>
  );
}
