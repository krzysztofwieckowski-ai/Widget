import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Translation } from '../i18n';
import Screen from '../components/Screen';
import { HeadsetIcon, PlusIcon, TranslatorIcon } from '../components/icons';

type Props = {
  t: Translation;
  name: string;
  onNameChange: (name: string) => void;
  termsAccepted: boolean;
  onTermsChange: (accepted: boolean) => void;
  onNext: () => void;
};

/**
 * First screen: how the assistance works (partner + translator together in one video call)
 * and what we ask for: the user's name and the agreement to the Terms & Conditions (both required).
 * No sign-in; nothing is sent or stored anywhere in this prototype. "Next" goes on to the translator choice.
 */
export default function WelcomeScreen({ t, name, onNameChange, termsAccepted, onTermsChange, onNext }: Props) {
  const [showError, setShowError] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (name.trim() && termsAccepted) {
      onNext();
    } else {
      setShowError(true);
      // Focus the first field that needs attention.
      document.getElementById(name.trim() ? 'terms' : 'user-name')?.focus();
    }
  }

  return (
    <Screen
      className="screen--welcome"
      title={t.welcomeTitle}
      actions={
        <button type="submit" form="name-form" className="button button--primary button--full">
          {t.next}
        </button>
      }
    >
      <p className="screen-text">{t.requestDescription}</p>

      <ul className="people-list">
        <li className="person-card">
          <span className="person-icon person-icon--partner">
            <HeadsetIcon />
          </span>
          <span>
            <strong className="person-name">{t.partner}</strong>
            <span className="person-description">{t.partnerDescription}</span>
          </span>
        </li>
        <li className="people-plus" aria-hidden="true">
          <PlusIcon />
        </li>
        <li className="person-card">
          <span className="person-icon person-icon--translator">
            <TranslatorIcon />
          </span>
          <span>
            <strong className="person-name">{t.translator}</strong>
            <span className="person-description">{t.translatorDescription}</span>
          </span>
        </li>
      </ul>

      <form id="name-form" className="name-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="user-name">{t.nameLabel}</label>
          <input
            id="user-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            aria-invalid={showError && !name.trim()}
            aria-describedby={showError && !name.trim() ? 'name-error' : undefined}
          />
        </div>
        {showError && !name.trim() && (
          <p id="name-error" className="field-error" role="alert">
            {t.nameError}
          </p>
        )}

        <div className="terms-field">
          <label className="terms-label" htmlFor="terms">
            <input
              id="terms"
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => onTermsChange(e.target.checked)}
              aria-invalid={showError && !termsAccepted}
              aria-describedby={showError && !termsAccepted ? 'terms-error' : undefined}
            />
            <span>
              {t.termsPrefix}
              <a href="/terms.html" target="_blank" rel="noopener noreferrer">
                {t.termsLink}
                <span className="visually-hidden"> {t.termsNewTab}</span>
              </a>
            </span>
          </label>
          {showError && !termsAccepted && (
            <p id="terms-error" className="field-error" role="alert">
              {t.termsError}
            </p>
          )}
        </div>
      </form>
    </Screen>
  );
}
