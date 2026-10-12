import type { Translation } from '../i18n';
import Screen from '../components/Screen';
import { ClockIcon } from '../components/icons';

type Props = { t: Translation; onClose: () => void };

/**
 * Shown instead of the whole flow when support is unavailable right now (demo: ?scenario=offline).
 * No name is asked for and no call can be requested.
 */
export default function OfflineScreen({ t, onClose }: Props) {
  return (
    <Screen
      title={t.offlineTitle}
      icon={<ClockIcon />}
      iconTone="warning"
      actions={
        <button type="button" className="button button--primary button--full" onClick={onClose}>
          {t.close}
        </button>
      }
    >
      <p className="screen-text">{t.offlineDescription}</p>
      <p className="screen-note">{t.offlineNote}</p>
    </Screen>
  );
}
