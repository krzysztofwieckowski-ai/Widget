import { useState, type FormEvent } from 'react';
import type { AvailabilityHours as Hours, Language } from '../../types';
import type { Translation } from '../../i18n';
import { WEEK_DAYS, formatDays, formatHours, weekdayName } from '../../utils/availability';
import Notice from '../Notice/Notice';

type AvailabilityHoursProps = {
  t: Translation;
  language: Language;
  companyName: string;
  availability: Hours;
  onSave: (hours: Hours) => void;
  onAnnounce: (message: string) => void;
};

/** Days and hours when the company's Partner takes calls (Riyadh time). Set by the admin per company. */
export default function AvailabilityHours({ t, language, companyName, availability, onSave, onAnnounce }: AvailabilityHoursProps) {
  const [days, setDays] = useState<number[]>(availability.days);
  const [start, setStart] = useState(availability.start);
  const [end, setEnd] = useState(availability.end);
  const [errors, setErrors] = useState<{ days?: boolean; time?: boolean }>({});
  const [saved, setSaved] = useState(false);

  function toggleDay(day: number) {
    setSaved(false);
    setDays((current) => (current.includes(day) ? current.filter((d) => d !== day) : [...current, day]));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors = { days: days.length === 0, time: !start || !end || start >= end };
    setErrors(nextErrors);
    if (nextErrors.days) {
      document.getElementById('availability-day-0')?.focus();
      return;
    }
    if (nextErrors.time) {
      document.getElementById('availability-start')?.focus();
      return;
    }
    onSave({ days: [...days].sort((a, b) => a - b), start, end });
    onAnnounce(t.availabilitySaved(companyName));
    setSaved(true);
  }

  return (
    <section className="card" aria-labelledby="availability-title">
      <h2 id="availability-title" className="card-title">
        {t.availabilityTitle}
      </h2>
      <p className="muted small-text">{t.availabilityHint}</p>
      <p className="small-text">
        {t.availabilityCurrent(formatDays(availability.days, language), formatHours(availability))}{' '}
        <span className="muted">({t.availabilityTimeZone})</span>
      </p>

      {saved && <Notice tone="success">{t.availabilitySaved(companyName)}</Notice>}

      <form className="availability-form" onSubmit={handleSubmit} noValidate>
        <fieldset className="availability-days">
          <legend className="field-label">{t.availabilityDays}</legend>
          <div className="availability-day-list">
            {WEEK_DAYS.map((day) => (
              <label key={day} className="checkbox-field">
                <input
                  id={`availability-day-${day}`}
                  type="checkbox"
                  checked={days.includes(day)}
                  aria-describedby={errors.days ? 'availability-days-error' : undefined}
                  onChange={() => toggleDay(day)}
                />
                <span>{weekdayName(day, language)}</span>
              </label>
            ))}
          </div>
          {errors.days && (
            <p id="availability-days-error" className="field-error" role="alert">
              {t.availabilityDaysRequired}
            </p>
          )}
        </fieldset>

        <div className="availability-times">
          <div className="field">
            <label htmlFor="availability-start" className="field-label">
              {t.availabilityFrom}
            </label>
            <input
              id="availability-start"
              className="input"
              type="time"
              dir="ltr"
              value={start}
              aria-invalid={errors.time === true}
              aria-describedby={errors.time ? 'availability-time-error' : undefined}
              onChange={(event) => {
                setSaved(false);
                setStart(event.target.value);
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="availability-end" className="field-label">
              {t.availabilityTo}
            </label>
            <input
              id="availability-end"
              className="input"
              type="time"
              dir="ltr"
              value={end}
              aria-invalid={errors.time === true}
              aria-describedby={errors.time ? 'availability-time-error' : undefined}
              onChange={(event) => {
                setSaved(false);
                setEnd(event.target.value);
              }}
            />
          </div>
        </div>
        {errors.time && (
          <p id="availability-time-error" className="field-error" role="alert">
            {t.availabilityEndAfterStart}
          </p>
        )}
        <p className="muted small-text">{t.availabilityTimeZone}</p>

        <div className="form-actions">
          <button type="submit" className="button button--primary">
            {t.saveAvailability}
          </button>
        </div>
      </form>
    </section>
  );
}
