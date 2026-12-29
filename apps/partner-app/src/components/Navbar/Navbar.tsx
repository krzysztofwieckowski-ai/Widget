import type { ReactNode } from 'react';
import type { Language } from '../../types';
import type { MvpText } from '../../i18n';
import { AppLogo, LogoutIcon, TranslateIcon } from '../icons';

export type NavbarItem<K extends string> = {
  key: K;
  label: string;
  /** Small count badge; `badgeLabel` is what screen readers hear instead of the number. */
  badge?: { count: number; badgeLabel: string };
};

type NavbarProps<K extends string> = {
  m: MvpText;
  language: Language;
  onLanguageChange: (language: Language) => void;
  /** "Partner portal" or "Admin panel". */
  title: string;
  items: NavbarItem<K>[];
  currentKey: K | null;
  onNavigate: (key: K) => void;
  onLogout: () => void;
  /** During a call navigation and logout are hidden so the Partner cannot leave the call by accident. */
  inCall?: ReactNode;
};

/**
 * Side navigation (decision 29.12, as in the other Takamol products): logo and title at the top, the menu
 * below, the other language and Logout at the bottom. It sits on the left in English and on the right in
 * Arabic (dir="rtl"); on narrow screens it turns into a bar at the top.
 */
export default function Navbar<K extends string>({
  m,
  language,
  onLanguageChange,
  title,
  items,
  currentKey,
  onNavigate,
  onLogout,
  inCall,
}: NavbarProps<K>) {
  const otherLanguage: Language = language === 'en' ? 'ar' : 'en';

  return (
    <header className="sidebar">
      <div className="sidebar-inner">
        <div className="sidebar-brand">
          <AppLogo />
          <span className="sidebar-title">{title}</span>
        </div>

        {inCall ?? (items.length > 0 ? (
          <nav className="sidebar-nav" aria-label={title}>
            <ul>
              {items.map((item) => (
                <li key={item.key}>
                  <button
                    type="button"
                    className="sidebar-link"
                    aria-current={currentKey === item.key ? 'page' : undefined}
                    onClick={() => onNavigate(item.key)}
                  >
                    {item.label}
                    {item.badge && item.badge.count > 0 && (
                      <span className="nav-badge">
                        <span aria-hidden="true">{item.badge.count}</span>
                        <span className="visually-hidden">{item.badge.badgeLabel}</span>
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        ) : (
          <span className="sidebar-spacer" />
        ))}

        <div className="sidebar-actions">
          <button
            type="button"
            className="sidebar-action"
            lang={otherLanguage}
            aria-label={m.otherLanguageName}
            onClick={() => onLanguageChange(otherLanguage)}
          >
            <TranslateIcon />
            <span>{m.otherLanguage}</span>
          </button>
          {!inCall && (
            <button type="button" className="sidebar-action" onClick={onLogout}>
              <LogoutIcon />
              <span>{m.logout}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
