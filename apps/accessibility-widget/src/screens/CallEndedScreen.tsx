import type { Translation } from '../i18n';
import Screen from '../components/Screen';
import StarRating from '../components/StarRating';
import { CheckCircleIcon, ClockIcon, InfoIcon } from '../components/icons';

type Props = {
  t: Translation;
  onClose: () => void;
  /** False = the call ended in the lobby (someone left before everyone joined): no rating. */
  started?: boolean;
  /** Explains why the call ended when the customer did not end it (someone left or the connection dropped). */
  notice?: string;
};

/** Call ended + rating. The Close button is large and sits right under the rating instead of at the bottom edge. */
export default function CallEndedScreen({ t, onClose, started = true, notice }: Props) {
  return (
    <Screen
      title={started ? t.endedTitle : t.cancelledTitle}
      icon={started ? <CheckCircleIcon /> : <ClockIcon />}
      iconTone={started ? 'default' : 'warning'}
      className="screen--centered"
    >
      {notice && (
        <div className="notice" role="status">
          <InfoIcon />
          <p className="notice-text">{notice}</p>
        </div>
      )}
      {started && <p className="screen-text">{t.endedDescription}</p>}
      {started && <StarRating t={t} />}
      <button type="button" className="button button--primary big-button" onClick={onClose}>
        {t.close}
      </button>
    </Screen>
  );
}
