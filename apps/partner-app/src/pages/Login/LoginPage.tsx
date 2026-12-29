import { useState, type FormEvent } from 'react';
import type { Language } from '../../types';
import type { MvpText } from '../../i18n';
import type { LoginFailure } from '../../mock/partner';
import { AppLogo, ChevronBackIcon, EyeIcon, EyeOffIcon, TranslateIcon } from '../../components/icons';

type LoginPageProps = {
  m: MvpText;
  language: Language;
  onLanguageChange: (language: Language) => void;
  /** Returns why the login is rejected, or null when it succeeds. */
  onLogin: (login: string, password: string) => { failure: LoginFailure; minutes?: number } | null;
  /** Shown after a logout by the system (MWA-642: one general message in the MVP). */
  systemLogout: boolean;
};

type View = 'login' | 'forgot' | 'forgot-sent';

/** Login (MWA-638) and Forgot password (MWA-668). Mock: any password works. */
export default function LoginPage({ m, language, onLanguageChange, onLogin, systemLogout }: LoginPageProps) {
  const [view, setView] = useState<View>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);
  const otherLanguage: Language = language === 'en' ? 'ar' : 'en';

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const result = onLogin(email, password);
    if (!result) return;
    setError(result.failure === 'locked' ? m.loginLocked(result.minutes ?? 15) : m.loginError);
  }

  return (
    <main className="login">
      <div className="login-top">
        <button
          type="button"
          className="navbar-action"
          lang={otherLanguage}
          aria-label={m.otherLanguageName}
          onClick={() => onLanguageChange(otherLanguage)}
        >
          <TranslateIcon />
          <span>{m.otherLanguage}</span>
        </button>
      </div>

      <div className="login-card">
        <div className="login-brand">
          <AppLogo />
          <span className="navbar-title">{m.partnerPortal}</span>
        </div>

        {view === 'login' && (
          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div>
              <h1 className="login-title" tabIndex={-1} data-page-heading>
                {m.loginTitle}
              </h1>
              <p className="muted">{m.loginDescription}</p>
            </div>

            {systemLogout && !error && <p className="inline-info">{m.loggedOutBySystem}</p>}

            <div className={`form-field${error ? ' form-field--error' : ''}`}>
              <label htmlFor="email" className="form-label">
                {m.email}
              </label>
              <input
                id="email"
                className="text-input"
                type="email"
                dir="ltr"
                autoComplete="username"
                value={email}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'login-error' : undefined}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <div className={`form-field${error ? ' form-field--error' : ''}`}>
              <label htmlFor="password" className="form-label">
                {m.password}
              </label>
              <div className="input-with-button">
                <input
                  id="password"
                  className="text-input"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  autoComplete="current-password"
                  value={password}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'login-error' : undefined}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button
                  type="button"
                  className="input-button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? m.hidePassword : m.showPassword}
                  onClick={() => setShowPassword((shown) => !shown)}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            {error && (
              <p id="login-error" className="form-error-text" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="button button--primary button--full">
              {m.loginTitle}
            </button>
            <button type="button" className="text-button login-forgot" onClick={() => setView('forgot')}>
              {m.forgotPassword}
            </button>
            <div className="demo-accounts" role="group" aria-labelledby="demo-accounts-title">
              <p id="demo-accounts-title" className="demo-box-title">
                {m.demoAccounts}
              </p>
              <ul>
                {m.demoAccountList.map(([login, description]) => (
                  <li key={login}>
                    <button
                      type="button"
                      className="demo-account"
                      aria-label={m.useAccount(login)}
                      onClick={() => {
                        setEmail(login);
                        setPassword('demo');
                        setError(null);
                      }}
                    >
                      <span dir="ltr" className="demo-account-login">
                        {login}
                      </span>
                      <span className="demo-account-text">{description}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="form-hint">{m.demoLockHint}</p>
            </div>
          </form>
        )}

        {view === 'forgot' && (
          <form
            className="login-form"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              setResent(false);
              setView('forgot-sent');
            }}
          >
            <div>
              <h1 className="login-title" tabIndex={-1} data-page-heading>
                {m.forgotTitle}
              </h1>
              <p className="muted">{m.forgotDescription}</p>
            </div>
            <div className="form-field">
              <label htmlFor="forgot-email" className="form-label">
                {m.email}
              </label>
              <input
                id="forgot-email"
                className="text-input"
                type="email"
                dir="ltr"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <button type="submit" className="button button--primary button--full">
              {m.sendResetLink}
            </button>
            <button type="button" className="back-link back-link--login" onClick={() => setView('login')}>
              <ChevronBackIcon />
              {m.back}
            </button>
          </form>
        )}

        {view === 'forgot-sent' && (
          <div className="login-form">
            <h1 className="login-title" tabIndex={-1} data-page-heading>
              {m.forgotTitle}
            </h1>
            <p className="inline-info" role="status">
              {m.forgotConfirmation}
            </p>
            <p className="muted">{m.forgotSpamHint}</p>
            {resent && <p className="muted small">{m.emailResent}</p>}
            <button type="button" className="button button--ghost button--full" onClick={() => setResent(true)}>
              {m.resendEmail}
            </button>
            <button type="button" className="back-link back-link--login" onClick={() => setView('login')}>
              <ChevronBackIcon />
              {m.back}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
