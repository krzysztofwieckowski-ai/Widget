import type { Language } from '../types';
import type { Translation } from '../i18n';
import Screen from '../components/Screen';
import { CalendarIcon, ClockIcon } from '../components/icons';
import { formatWorkingDays, formatWorkingTime } from '../workingHours';

type Props = { t: Translation; language: Language; onClose: () => void };

/**
 * Shown instead of the welcome screen when the partner is outside its working hours.
 * No request can be made and no call is started; the screen only says when assistance is available.
 */
export default function OutsideHoursScreen({ t, language, onClose }: Props) {
  return (
    <Screen
      title={t.outsideHoursTitle}
      icon={<ClockIcon />}
      iconTone="warning"
      actions={
        <button type="button" className="button button--primary button--full" onClick={onClose}>
          {t.close}
        </button>
      }
    >
      <p className="screen-text">{t.outsideHoursDescription}</p>

      <ul className="hours-list" aria-label={t.workingHoursLabel}>
        <li className="info-row">
          <CalendarIcon />
          <span className="info-row-text">
            <strong>{formatWorkingDays(language)}</strong>
          </span>
        </li>
        <li className="info-row">
          <ClockIcon />
          <span className="info-row-text">
            <strong>{formatWorkingTime(language)}</strong>
            <span className="info-row-label">{t.timeZoneNote}</span>
          </span>
        </li>
      </ul>
    </Screen>
  );
}
