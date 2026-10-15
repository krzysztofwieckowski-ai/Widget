import type { Translation } from '../i18n';
import type { TranslatorGender } from '../types';
import Screen from '../components/Screen';
import BackButton from '../components/BackButton';

type Props = {
  t: Translation;
  gender: TranslatorGender;
  onGenderChange: (gender: TranslatorGender) => void;
  onBack: () => void;
  onNext: () => void;
};

/**
 * Second step: translator preference (no preference / female / male), just the three options.
 * Nothing is required, so "Next" is always available.
 */
export default function PreferenceScreen({ t, gender, onGenderChange, onBack, onNext }: Props) {
  const options: { value: TranslatorGender; label: string }[] = [
    { value: 'any', label: t.genderAny },
    { value: 'female', label: t.genderFemale },
    { value: 'male', label: t.genderMale },
  ];

  return (
    <Screen
      title={t.genderTitle}
      actions={
        <>
          <BackButton label={t.back} onClick={onBack} />
          <button type="button" className="button button--primary" onClick={onNext}>
            {t.next}
          </button>
        </>
      }
    >
      <fieldset className="choice-group">
        <legend className="visually-hidden">{t.genderTitle}</legend>
        <div className="choice-options">
          {options.map((option) => (
            <label key={option.value} className="choice-option">
              <input
                type="radio"
                name="translator-gender"
                value={option.value}
                checked={gender === option.value}
                onChange={() => onGenderChange(option.value)}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </Screen>
  );
}
