import type { Translation } from '../i18n';
import type { TranslatorGender } from '../types';
import Screen from '../components/Screen';
import BackButton from '../components/BackButton';
import { VideoIcon } from '../components/icons';

type Props = {
  t: Translation;
  value: TranslatorGender;
  onChange: (value: TranslatorGender) => void;
  onBack: () => void;
  onStartCall: () => void;
};

/**
 * Last step before the call, and an optional one: the customer can choose a female or a male sign language
 * translator. "No preference" is selected by default, so "Start video call" works without choosing anything.
 * A native radio group: arrow keys move between the options.
 */
export default function TranslatorGenderScreen({ t, value, onChange, onBack, onStartCall }: Props) {
  const options: Array<{ value: TranslatorGender; label: string; hint?: string }> = [
    { value: 'female', label: t.genderFemale },
    { value: 'male', label: t.genderMale },
    { value: 'any', label: t.genderAny, hint: t.genderAnyHint },
  ];

  return (
    <Screen
      title={t.genderTitle}
      actions={
        <>
          <BackButton label={t.back} onClick={onBack} />
          <button type="button" className="button button--primary" onClick={onStartCall}>
            <VideoIcon />
            {t.startCall}
          </button>
        </>
      }
    >
      <p className="screen-text">{t.genderDescription}</p>
      <p className="optional-note">
        <span className="optional-badge">{t.optional}</span>
        <span>{t.genderOptionalNote}</span>
      </p>

      <fieldset className="choice-list">
        <legend className="visually-hidden">{`${t.genderLegend} (${t.optional})`}</legend>
        {options.map((option) => (
          <label key={option.value} className="choice">
            <input
              type="radio"
              name="translator-gender"
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              aria-describedby={option.hint ? `gender-hint-${option.value}` : undefined}
            />
            <span className="choice-text">
              <span className="choice-label">{option.label}</span>
              {option.hint && (
                <span id={`gender-hint-${option.value}`} className="choice-hint">
                  {option.hint}
                </span>
              )}
            </span>
          </label>
        ))}
      </fieldset>
    </Screen>
  );
}
