import type { MvpText } from '../../i18n';
import Modal from '../Modal/Modal';

type StartReceivingModalProps = {
  m: MvpText;
  open: boolean;
  /** Working hours text when the establishment is outside its working hours now. */
  outsideHours: string | null;
  /** Shown after a connection loss of more than 30 s (MWA-722). */
  connectionLost: boolean;
  onAvailable: () => void;
  onStayOffline: () => void;
};

/**
 * "Start receiving calls?" after every login and after a connection loss (MWA-730).
 * Closing it in any other way (X, Esc, click outside) means "Stay offline".
 */
export default function StartReceivingModal({ m, open, outsideHours, connectionLost, onAvailable, onStayOffline }: StartReceivingModalProps) {
  return (
    <Modal
      open={open}
      title={m.startReceivingTitle}
      onClose={onStayOffline}
      closeLabel={m.close}
      actions={
        <>
          <button type="button" className="button button--ghost" onClick={onStayOffline}>
            {m.stayOffline}
          </button>
          <button type="button" className="button button--primary" onClick={onAvailable} autoFocus>
            {m.goAvailable}
          </button>
        </>
      }
    >
      {connectionLost && <p className="inline-warning">{m.connectionLostInfo}</p>}
      <p>{m.startReceivingText}</p>
      {outsideHours && <p className="inline-info">{m.outsideHoursInfo(outsideHours)}</p>}
    </Modal>
  );
}
