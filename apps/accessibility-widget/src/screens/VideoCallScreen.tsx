import { useEffect, useRef, useState } from 'react';
import type { Translation } from '../i18n';
import type { CallEndReason, TranslatorGender } from '../types';
import ParticipantTile, { type ParticipantState } from '../components/ParticipantTile';
import CallControls from '../components/CallControls';
import ConfirmDialog from '../components/ConfirmDialog';
import { AccessibilityIcon, HeadsetIcon, TranslatorIcon } from '../components/icons';

type Props = {
  t: Translation;
  /** Demo scenario: false = nobody can be found, so the lobby ends in the "unavailable" screen. */
  available: boolean;
  /** The translator the customer asked for in the widget; only changes the search message. */
  translatorGender: TranslatorGender;
  onEndCall: () => void;
  /** The customer leaves before everyone joined: no call is started. */
  onLeave: () => void;
  onUnavailable: () => void;
  /** Demo: someone else left or dropped, or this connection was lost — the call ends for everyone. */
  onCallDropped: (result: { started: boolean; reason: CallEndReason }) => void;
};

/**
 * Simulated lobby timeline (ms from opening the page). Mock only. People join one after the other, 4 seconds
 * apart: the translator after 4 s, the partner after another 4 s (the call opens at 8 s).
 */
const TRANSLATOR_FOUND_MS = 2500;
const TRANSLATOR_JOINED_MS = 4000;
const PARTNER_FOUND_MS = 6500;
const PARTNER_JOINED_MS = 8000;
/** In the "unavailable" scenario the search ends without finding anyone. */
const SEARCH_FAILED_MS = 4000;

/** How long the "call has started" banner stays over the cameras. */
const STARTED_BANNER_MS = 2500;

function formatDuration(totalSeconds: number) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

/**
 * One shared mock call with three participants, laid out like the Translator app's call screen:
 * the translator is the main (large) view, you are in the start corner and the partner in the end corner.
 *
 * Lobby → call: the translator and the partner join one after the other (searching → connecting → connected).
 * The call only starts (timer running) once all three are present.
 */
export default function VideoCallScreen({
  t,
  available,
  translatorGender,
  onEndCall,
  onLeave,
  onUnavailable,
  onCallDropped,
}: Props) {
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [translatorState, setTranslatorState] = useState<ParticipantState>('searching');
  const [partnerState, setPartnerState] = useState<ParticipantState>('searching');
  const [showStartedBanner, setShowStartedBanner] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const onUnavailableRef = useRef(onUnavailable);
  onUnavailableRef.current = onUnavailable;

  const isStarted = translatorState === 'connected' && partnerState === 'connected';

  // Simulated joining of the translator and the partner.
  useEffect(() => {
    if (!available) {
      const id = window.setTimeout(() => onUnavailableRef.current(), SEARCH_FAILED_MS);
      return () => window.clearTimeout(id);
    }
    const ids = [
      window.setTimeout(() => setTranslatorState('connecting'), TRANSLATOR_FOUND_MS),
      window.setTimeout(() => setTranslatorState('connected'), TRANSLATOR_JOINED_MS),
      window.setTimeout(() => setPartnerState('connecting'), PARTNER_FOUND_MS),
      window.setTimeout(() => setPartnerState('connected'), PARTNER_JOINED_MS),
    ];
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [available]);

  // Once everyone is in: a short banner, and the call timer starts.
  useEffect(() => {
    if (!isStarted) return;
    setShowStartedBanner(true);
    const bannerId = window.setTimeout(() => setShowStartedBanner(false), STARTED_BANNER_MS);
    const intervalId = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => {
      window.clearTimeout(bannerId);
      window.clearInterval(intervalId);
    };
  }, [isStarted]);

  const stateLabels: Record<ParticipantState, string> = {
    connected: t.stateConnected,
    searching: t.stateSearching,
    connecting: t.stateConnecting,
  };
  const partnerFound = partnerState !== 'searching';

  const searchingText =
    translatorGender === 'female'
      ? t.lobbySearchingFemale
      : translatorGender === 'male'
        ? t.lobbySearchingMale
        : t.lobbySearching;

  const lobbyStatus =
    translatorState === 'searching'
      ? searchingText
      : translatorState === 'connecting'
        ? t.lobbyTranslatorConnecting
        : partnerState === 'searching'
          ? t.lobbyPartnerSearching
          : t.lobbyPartnerConnecting;

  return (
    <section className="call" aria-labelledby="screen-title">
      <header className="call-header">
        <div className="call-header-text">
          <h2 id="screen-title" className="call-title" tabIndex={-1} data-screen-heading>
            {t.callTitle}
          </h2>
          <p className="call-subtitle">{t.callSharedNote}</p>
        </div>
        {isStarted ? (
          <time className="call-pill call-pill--live" dir="ltr">
            <span className="visually-hidden">{t.callDuration}: </span>
            {formatDuration(seconds)}
          </time>
        ) : (
          <p className="call-pill">{t.callNotStarted}</p>
        )}
      </header>

      <p className="visually-hidden" role="status">
        {isStarted ? t.callStarted : lobbyStatus}
      </p>

      <div className="call-demo" role="group" aria-label={t.demoTitle}>
        <span className="call-demo-title" aria-hidden="true">
          {t.demoTitle}
        </span>
        <div className="call-demo-buttons">
          {(
            [
              ['PARTNER_LEFT', t.demoPartnerLeaves],
              ['TRANSLATOR_LEFT', t.demoTranslatorLeaves],
              ['CONNECTION_LOST', t.demoConnectionLost],
            ] as const
          ).map(([reason, label]) => (
            <button
              key={reason}
              type="button"
              className="call-demo-button"
              onClick={() => onCallDropped({ started: isStarted, reason })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="stage">
        <ul className="tiles" aria-label={t.callParticipants}>
          <ParticipantTile
            position="main"
            variant="translator"
            name={t.translator}
            avatar={<TranslatorIcon />}
            roleLabel={t.translator}
            state={translatorState}
            stateLabel={stateLabels[translatorState]}
            cameraOffLabel={t.cameraOff}
            mutedLabel={t.micOff}
          />
          <ParticipantTile
            position="start"
            variant="self"
            name={t.you}
            avatar={<AccessibilityIcon />}
            roleLabel={t.user}
            state="connected"
            stateLabel={stateLabels.connected}
            muted={muted}
            cameraOff={cameraOff}
            cameraOffLabel={t.cameraOff}
            mutedLabel={t.micOff}
          />
          <ParticipantTile
            position="end"
            variant="partner"
            name={partnerFound ? t.partnerName : t.partner}
            avatar={<HeadsetIcon />}
            roleLabel={t.partner}
            state={partnerState}
            stateLabel={stateLabels[partnerState]}
            cameraOffLabel={t.cameraOff}
            mutedLabel={t.micOff}
          />
        </ul>

        {/* Visual only: the same text is announced by the live region above. */}
        {!isStarted && (
          <div className="call-overlay-card" aria-hidden="true">
            <span className="spinner spinner--large" />
            <p className="call-overlay-title">{t.waitingForParticipants}</p>
            <p className="call-overlay-text">{t.lobbyNote}</p>
            <p className="call-overlay-text call-overlay-text--hint">{lobbyStatus}</p>
          </div>
        )}

        {showStartedBanner && (
          <p className="call-banner" aria-hidden="true">
            {t.callStarted}
          </p>
        )}
      </div>

      <CallControls
        t={t}
        muted={muted}
        cameraOff={cameraOff}
        endLabel={isStarted ? t.endCall : t.leaveCall}
        onToggleMute={() => setMuted((m) => !m)}
        onToggleCamera={() => setCameraOff((c) => !c)}
        onEndCall={() => setConfirmOpen(true)}
      />

      <ConfirmDialog
        open={confirmOpen}
        title={isStarted ? t.endCallTitle : t.leaveCallTitle}
        description={isStarted ? t.endCallDescription : t.leaveCallDescription}
        cancelLabel={t.cancel}
        confirmLabel={isStarted ? t.endCall : t.leaveCall}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          if (isStarted) onEndCall();
          else onLeave();
        }}
      />
    </section>
  );
}
