import { useEffect, useRef, useState } from 'react';
import type { Language, Step, TranslatorGender } from './types';
import { getDirection, translations } from './i18n';
import { isEmbedded, notifyHost } from './hostBridge';
import Launcher from './components/Launcher';
import WidgetPanel from './components/WidgetPanel';
import WelcomeScreen from './screens/WelcomeScreen';
import TranslatorGenderScreen from './screens/TranslatorGenderScreen';
import OfflineScreen from './screens/OfflineScreen';
import OutsideHoursScreen from './screens/OutsideHoursScreen';
import { goToCallPage } from './callNavigation';
import { isOutsideWorkingHours, isSupportOffline } from './demoScenario';

/**
 * Flow in the widget: closed → welcome (how it works + name + Terms & Conditions) → translator (female / male / no preference) → (call page)
 *                     ↘ offline (support unavailable right now, demo scenario): only a message and Close
 *                     ↘ outside working hours (demo scenario): the working hours and Close
 *
 * "Start video call" takes the customer to the separate call page (/call), where waiting, the call,
 * the rating and the "unavailable" demo scenario happen. The panel stays mounted while closed (just hidden),
 * so closing and reopening keeps the customer where they were. Language is separate state,
 * so switching it never resets the flow.
 */
export default function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<Step>('welcome');
  const [language, setLanguage] = useState<Language>('ar');
  const [translatorGender, setTranslatorGender] = useState<TranslatorGender>('any');
  // Kept here, so it is still filled in after going back from the translator step.
  const [userName, setUserName] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const shouldFocusLauncher = useRef(false);

  const t = translations[language];

  // Apply language and text direction to the whole widget document.
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = getDirection(language);
  }, [language]);

  // Tell the host page to resize the iframe whenever the widget opens or closes.
  useEffect(() => {
    notifyHost(isOpen);
  }, [isOpen]);

  // Focus management: move focus to the current screen heading when the panel opens
  // or the step changes; return focus to the launcher after the customer closes the panel.
  useEffect(() => {
    if (isOpen) {
      panelRef.current?.querySelector<HTMLElement>('[data-screen-heading]')?.focus();
    } else if (shouldFocusLauncher.current) {
      shouldFocusLauncher.current = false;
      launcherRef.current?.focus();
    }
  }, [isOpen, step]);

  function openWidget() {
    setIsOpen(true);
  }

  function closeWidget() {
    shouldFocusLauncher.current = true;
    setIsOpen(false);
  }

  function renderStep() {
    if (isSupportOffline) return <OfflineScreen t={t} onClose={closeWidget} />;
    // Outside the partner's working hours there is nothing to request: just say when assistance is available.
    if (isOutsideWorkingHours) return <OutsideHoursScreen t={t} language={language} onClose={closeWidget} />;
    switch (step) {
      case 'welcome':
        return (
          <WelcomeScreen
            t={t}
            name={userName}
            onNameChange={setUserName}
            termsAccepted={termsAccepted}
            onTermsChange={setTermsAccepted}
            onNext={() => setStep('translator')}
          />
        );
      case 'translator':
        return (
          <TranslatorGenderScreen
            t={t}
            value={translatorGender}
            onChange={setTranslatorGender}
            onBack={() => setStep('welcome')}
            onStartCall={() => goToCallPage(language, translatorGender)}
          />
        );
    }
  }

  return (
    <div className={`widget ${isEmbedded ? 'widget--embedded' : 'widget--standalone'}`}>
      <Launcher ref={launcherRef} onOpen={openWidget} hidden={isOpen} />
      <WidgetPanel
        ref={panelRef}
        t={t}
        language={language}
        onLanguageChange={setLanguage}
        onClose={closeWidget}
        hidden={!isOpen}
      >
        {renderStep()}
      </WidgetPanel>
    </div>
  );
}
