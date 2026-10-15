import { useEffect, useState } from 'react';
import type { CallEndReason, IncomingCall, Language, Partner, TranslatorState } from '../../types';
import type { Translation } from '../../i18n';
import {
  mockTranslator,
  TRANSLATOR_FOUND_MS,
  TRANSLATOR_JOINED_MS,
  USER_FOUND_MS,
  USER_JOINED_MS,
} from '../../mock/translator';
import { displayName, formatDuration } from '../../utils/format';
import ParticipantCard from '../../components/ParticipantCard/ParticipantCard';
import CallControls from '../../components/CallControls/CallControls';
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog';
import { AccessibilityIcon, CheckCircleIcon, HeadsetIcon, TranslatorIcon } from '../../components/icons';

/**
 * `started: false` = the call ended in the lobby, before every role joined.
 * `endedBy` is set when the partner did not end it: the user or the translator left, or the partner's connection dropped.
 */
export type CallResult = { started: boolean; durationSeconds: number; endedBy?: CallEndReason };

type CallPageProps = {
  t: Translation;
  language: Language;
  partner: Partner;
  companyName: string;
  call: IncomingCall;
  onEndCall: (result: CallResult) => void;
};

const TOTAL_PARTICIPANTS = 3;

/** How long the "call has started" confirmation stays over the cameras. */
const STARTED_BANNER_MS = 2500;

/**
 * The partner's side of the shared call. Mock only: no audio, video or WebRTC.
 *
 * Lobby → call: when the partner joins, the user and then the translator join one after the other, 4 seconds
 * apart (searching → connecting → connected). The call only starts — video, timer running, "Connected" —
 * once all three roles are present, matching the widget's one-call rule.
 */
export default function CallPage({ t, language, partner, companyName, call, onEndCall }: CallPageProps) {
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [userState, setUserState] = useState<TranslatorState>('searching');
  const [translatorState, setTranslatorState] = useState<TranslatorState>('searching');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [showStartedBanner, setShowStartedBanner] = useState(false);

  const isStarted = userState === 'connected' && translatorState === 'connected';

  // Briefly confirm over the cameras that everyone joined, then get out of the way.
  useEffect(() => {
    if (!isStarted) return;
    setShowStartedBanner(true);
    const id = window.setTimeout(() => setShowStartedBanner(false), STARTED_BANNER_MS);
    return () => window.clearTimeout(id);
  }, [isStarted]);

  // Simulated joining of the user, then the translator.
  useEffect(() => {
    const ids = [
      window.setTimeout(() => setUserState('connecting'), USER_FOUND_MS),
      window.setTimeout(() => setUserState('connected'), USER_JOINED_MS),
      window.setTimeout(() => setTranslatorState('connecting'), TRANSLATOR_FOUND_MS),
      window.setTimeout(() => setTranslatorState('connected'), TRANSLATOR_JOINED_MS),
    ];
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, []);

  // The call timer only runs once the call has started.
  useEffect(() => {
    if (!isStarted) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isStarted]);

  const finish = (endedBy?: CallEndReason) => onEndCall({ started: isStarted, durationSeconds: seconds, endedBy });

  const translatorName = displayName(mockTranslator, language);
  const translatorLanguages = mockTranslator.languages.map((l) => t.callLanguages[l]).join(' / ');
  const translatorFound = translatorState !== 'searching';
  const joinedCount = 1 + (userState === 'connected' ? 1 : 0) + (translatorState === 'connected' ? 1 : 0);

  const statusText =
    userState === 'searching'
      ? t.waitingForUser
      : userState === 'connecting'
        ? t.userJoining
        : {
            searching: t.searchingTranslator,
            connecting: t.translatorFound(translatorName),
            connected: t.translatorJoined(translatorName),
          }[translatorState];

  return (
    <section className={`call${isStarted ? '' : ' call--lobby'}`} aria-labelledby="call-title">
      <div className="call-inner">
        <div className="call-header">
          <div className="call-heading">
            <div className="call-title-row">
              <h1 id="call-title" className="call-title" tabIndex={-1} data-page-heading>
                {t.callTitle}
              </h1>
              <p className="call-company">{companyName}</p>
            </div>
            <p className="call-meta">
              {isStarted ? (
                <>
                  <span className="call-status">
                    <span className="call-status-dot" aria-hidden="true" />
                    {t.callConnected}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{t.participantsCount(TOTAL_PARTICIPANTS)}</span>
                </>
              ) : (
                <>
                  <span className="call-status">
                    <span className="call-status-dot call-status-dot--waiting" aria-hidden="true" />
                    {t.waitingForParticipants}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{t.joinedCount(joinedCount, TOTAL_PARTICIPANTS)}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{t.callLanguages[call.language]}</span>
              <span aria-hidden="true">·</span>
              <span dir="ltr">{call.callId}</span>
            </p>
          </div>
          {isStarted ? (
            <p className="call-timer">
              <span className="visually-hidden">{t.callDuration}: </span>
              <time dir="ltr">{formatDuration(seconds)}</time>
            </p>
          ) : (
            <p className="call-timer call-timer--waiting">{t.callNotStarted}</p>
          )}
        </div>

        <div className="call-demo" role="group" aria-label={t.demoTitle}>
          <span className="call-demo-title" aria-hidden="true">
            {t.demoTitle}
          </span>
          <div className="call-demo-buttons">
            <button type="button" className="call-demo-button" onClick={() => finish('USER_LEFT')}>
              {t.demoUserLeaves}
            </button>
            <button type="button" className="call-demo-button" onClick={() => finish('TRANSLATOR_LEFT')}>
              {t.demoTranslatorLeaves}
            </button>
            <button type="button" className="call-demo-button" onClick={() => finish('CONNECTION_LOST')}>
              {t.demoConnectionLost}
            </button>
          </div>
        </div>

        <div className="call-stage">
          {/* Lobby status in the middle of the cameras, where the partner is looking.
              Visual only: the same text is announced by the live region below. */}
          {(!isStarted || showStartedBanner) && (
            <div className="call-overlay" aria-hidden="true">
              <div className={`call-overlay-card${isStarted ? ' call-overlay-card--started' : ''}`}>
                {isStarted ? (
                  <CheckCircleIcon className="call-overlay-icon" />
                ) : (
                  <span className="spinner" />
                )}
                <p className="call-overlay-title">{isStarted ? t.callStarted : statusText}</p>
                <p className="call-overlay-text">
                  {isStarted ? statusText : `${t.joinedCount(joinedCount, TOTAL_PARTICIPANTS)} · ${t.lobbyNote}`}
                </p>
              </div>
            </div>
          )}
          <ul className="call-tiles" aria-label={t.participants}>
            <ParticipantCard
              variant="pwd"
              name={t.pwdUser}
              avatar={<AccessibilityIcon />}
              roleLabel={t.pwdUser}
              state={userState}
              stateLabel={
                {
                  searching: t.stateWaiting,
                  connecting: t.stateConnecting,
                  connected: isStarted ? t.stateConnected : t.stateJoined,
                }[userState]
              }
              mutedLabel={t.micOff}
              cameraOffLabel={t.cameraOff}
            />
            <ParticipantCard
              variant="partner"
              name={displayName(partner, language)}
              role={`${t.partnerRole} · ${t.you}`}
              avatar={<HeadsetIcon />}
              roleLabel={t.tileRolePartner}
              state="connected"
              stateLabel={isStarted ? t.stateConnected : t.stateJoined}
              muted={muted}
              cameraOff={cameraOff}
              mutedLabel={t.micOff}
              cameraOffLabel={t.cameraOff}
            />
            <ParticipantCard
              variant="translator"
              name={translatorFound ? translatorName : t.translator}
              role={translatorFound ? `${t.translator} · ${translatorLanguages}` : undefined}
              avatar={<TranslatorIcon />}
              roleLabel={t.translator}
              state={translatorState}
              stateLabel={
                {
                  searching: t.stateSearching,
                  connecting: t.stateConnecting,
                  connected: isStarted ? t.stateConnected : t.stateJoined,
                }[translatorState]
              }
              mutedLabel={t.micOff}
              cameraOffLabel={t.cameraOff}
            />
          </ul>
        </div>

        <p className="visually-hidden" role="status">
          {isStarted ? `${statusText} ${t.callStarted}` : statusText}
        </p>

        {/* State changes of the visual-only toggles, for screen-reader users. */}
        <p className="visually-hidden" role="status">
          {muted ? t.micOff : t.micOn}. {cameraOff ? t.cameraOff : t.cameraOn}.
        </p>

        <CallControls
          t={t}
          muted={muted}
          cameraOff={cameraOff}
          endLabel={isStarted ? t.endCall : t.leaveCall}
          onToggleMute={() => setMuted((m) => !m)}
          onToggleCamera={() => setCameraOff((c) => !c)}
          onEndCall={() => setIsConfirmOpen(true)}
        />
      </div>

      <ConfirmDialog
        open={isConfirmOpen}
        title={isStarted ? t.endCallTitle : t.leaveCallTitle}
        description={isStarted ? t.endCallDescription : t.leaveCallDescription}
        cancelLabel={t.cancel}
        confirmLabel={isStarted ? t.endCall : t.leaveCall}
        onCancel={() => setIsConfirmOpen(false)}
        onConfirm={() => finish()}
      />
    </section>
  );
}
